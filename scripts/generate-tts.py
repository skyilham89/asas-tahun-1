#!/usr/bin/env python3
"""Jana klip audio MP3 untuk setiap teks sebutan (`speak:`) dalam app.

PERCUMA, tanpa kunci API — guna suara neural Microsoft Edge melalui pakej
`edge-tts`. Dijalankan SEKALI untuk menghasilkan fail audio statik yang
dibundel dengan app. Pada masa larian, app memainkan klip ini jika ada; jika
tiada (cth soalan matematik dinamik), ia jatuh balik ke TTS peranti.

Suara:
  - Bahasa Melayu  : ms-MY-YasminNeural  → src/data/ttsManifest.json
  - English        : en-GB-SoniaNeural   → src/data/ttsManifestEn.json

Guna:
  node scripts/collect-phrases.mjs      # kumpul teks daripada data app
  python3 scripts/generate-tts.py       # jana klip yang belum ada
  python3 scripts/generate-tts.py --prune   # + buang klip lama yang tidak dirujuk
Pasang:  python3 -m pip install edge-tts

Nota: edge-tts guna perkhidmatan "Read Aloud" Edge secara tidak rasmi — ia
boleh berhenti berfungsi pada masa depan. Klip yang sudah dijana tetap kekal.

Sifat idempoten: nama fail ialah hash (suara + teks), jadi larian semula hanya
menjana klip baharu, dan menukar suara tidak akan tersalah guna klip lama.
"""
import os
import re
import sys
import json
import asyncio
import hashlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
OUT_DIR = os.path.join(ROOT, "public", "tts")
MANIFEST = os.path.join(ROOT, "src", "data", "ttsManifest.json")
MANIFEST_EN = os.path.join(ROOT, "src", "data", "ttsManifestEn.json")
PHRASES_JSON = os.path.join(ROOT, "scripts", "phrases.json")
PHRASES_EN_JSON = os.path.join(ROOT, "scripts", "phrases-en.json")

VOICE_MS = "ms-MY-YasminNeural"
VOICE_EN = "en-GB-SoniaNeural"
RATE = "-5%"  # sedikit perlahan — lebih jelas untuk murid 7 tahun
CONCURRENCY = 4

# Serpihan yang digubah di TENGAH ayat (lihat speak(parts) dalam audio.ts) —
# jangan tambah noktah, nanti ayat gubahan terputus.
COMPOSE_PARTS = {"atau"}

# Padan: speak: '....'  (rentetan petik tunggal; benarkan apostrof terpelepas)
SPEAK_RE = re.compile(r"speak:\s*'((?:[^'\\]|\\.)*)'")


def load_list(path):
    with open(path, encoding="utf-8") as fh:
        return sorted({s.strip() for s in json.load(fh) if s and s.strip()})


def collect_phrases():
    # Utamakan senarai yang dijana daripada DATA SEBENAR (scripts/collect-phrases.mjs).
    if os.path.exists(PHRASES_JSON):
        return load_list(PHRASES_JSON)

    # Sandaran: imbas kod untuk `speak: '...'` jika senarai belum dijana.
    phrases = set()
    for root, _dirs, files in os.walk(SRC):
        for f in files:
            if not f.endswith((".ts", ".tsx")):
                continue
            text = open(os.path.join(root, f), encoding="utf-8").read()
            for raw in SPEAK_RE.findall(text):
                s = raw.replace("\\'", "'").replace('\\"', '"').strip()
                if s:
                    phrases.add(s)
    return sorted(phrases)


def spoken_text(phrase):
    """Teks sebenar dihantar ke enjin suara.

    Suku kata / perkataan tunggal (cth "cu", "buku", "Alif") disebut dengan
    intonasi rata dan terpotong — bunyi seperti robot. Noktah di hujung memberi
    intonasi menurun seperti hujung ayat, lebih semula jadi (dipilih selepas
    perbandingan sampel). Nombor dan serpihan gubahan tidak diubah.
    """
    if " " not in phrase and phrase.isalpha() and phrase.lower() not in COMPOSE_PARTS:
        return phrase + "."
    return phrase


def clip_name(phrase, voice, prefix=""):
    # Hash teks yang DISEBUT, supaya menukar cara sebutan menjana klip baharu.
    h = hashlib.md5(f"{voice}|{spoken_text(phrase)}".encode("utf-8")).hexdigest()[:12]
    return f"{prefix}{h}.mp3"


async def synth(phrase, voice, path, sem):
    import edge_tts

    async with sem:
        for attempt in range(3):
            try:
                tmp = path + ".part"
                await edge_tts.Communicate(spoken_text(phrase), voice, rate=RATE).save(tmp)
                if os.path.getsize(tmp) == 0:
                    raise RuntimeError("fail kosong")
                os.replace(tmp, path)
                return True
            except Exception as e:  # noqa: BLE001
                if attempt == 2:
                    print(f"  GAGAL {phrase!r}: {e}")
                    return False
                await asyncio.sleep(2.0 * (attempt + 1))  # mungkin dihadkan kadar


async def generate(phrases, voice, manifest_path, prefix):
    print(f"[{voice}] {len(phrases)} teks sebutan unik.")
    sem = asyncio.Semaphore(CONCURRENCY)
    manifest, jobs = {}, []
    for phrase in phrases:
        name = clip_name(phrase, voice, prefix)
        path = os.path.join(OUT_DIR, name)
        manifest[phrase] = name
        if not (os.path.exists(path) and os.path.getsize(path) > 0):
            jobs.append((phrase, path))

    done = 0
    results = {}

    async def run(phrase, path):
        nonlocal done
        results[phrase] = await synth(phrase, voice, path, sem)
        done += 1
        if done % 50 == 0:
            print(f"  ... {done}/{len(jobs)}")

    await asyncio.gather(*(run(p, path) for p, path in jobs))
    failed = [p for p, ok in results.items() if not ok]
    for p in failed:
        del manifest[p]

    with open(manifest_path, "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=0, sort_keys=True)

    print(f"Siap: {len(jobs) - len(failed)} baharu, {len(phrases) - len(jobs)} dilangkau, {len(failed)} gagal.")
    print(f"Manifest: {manifest_path} ({len(manifest)} catatan)")
    return set(manifest.values())


def prune(keep):
    removed = 0
    for f in os.listdir(OUT_DIR):
        if f.endswith(".mp3") and f not in keep:
            os.remove(os.path.join(OUT_DIR, f))
            removed += 1
    print(f"Dibuang {removed} klip lama yang tidak dirujuk.")


async def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    keep = await generate(collect_phrases(), VOICE_MS, MANIFEST, "")
    if os.path.exists(PHRASES_EN_JSON):
        keep |= await generate(load_list(PHRASES_EN_JSON), VOICE_EN, MANIFEST_EN, "en-")
    if "--prune" in sys.argv:
        prune(keep)
    # vite.config.ts mengabaikan public/tts daripada pemantau fail (elak muat semula
    # halaman bagi setiap klip), jadi pelayan dev tidak nampak klip baharu sendiri.
    print("Nota: mulakan semula `npm run dev` supaya pelayan dev mengenali klip baharu.")


if __name__ == "__main__":
    asyncio.run(main())
