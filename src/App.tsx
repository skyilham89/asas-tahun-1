import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Badge, Profile } from './types'
import { TOPICS } from './data/topics'
import { READING_BADGE } from './data/reading'
import { SCIENCE_BADGE } from './data/science'
import { JAWI_BADGE } from './data/jawi'
import { changeProfiles, getActiveName, loadProfiles, onProfilesChanged, setActiveName } from './lib/storage'
import { stopSpeaking } from './lib/audio'
import { focusHeading, useFocusRescue } from './lib/a11y'
import { restoreScreen, useScreenHistory } from './lib/screenHistory'
import { isActivity, nextAfterResult, sameActivity, type Activity } from './lib/activity'
import { HomeScreen } from './screens/HomeScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { CategoryScreen } from './screens/CategoryScreen'
import { TopicScreen, type QuizMode } from './screens/TopicScreen'
import { QuizScreen, type QuizResult } from './screens/QuizScreen'
import { ReadingLevelScreen, type ReadingMode } from './screens/ReadingLevelScreen'
import { ReadingLearnScreen } from './screens/ReadingLearnScreen'
import { ReadingQuizScreen, type ReadingResult } from './screens/ReadingQuizScreen'
import { ScienceUnitScreen, type ScienceMode } from './screens/ScienceUnitScreen'
import { ScienceLearnScreen } from './screens/ScienceLearnScreen'
import { ScienceQuizScreen, type ScienceResult } from './screens/ScienceQuizScreen'
import { JawiUnitScreen, type JawiMode } from './screens/JawiUnitScreen'
import { JawiLearnScreen } from './screens/JawiLearnScreen'
import { JawiQuizScreen, type JawiResult } from './screens/JawiQuizScreen'
import { WRITING_BADGE } from './data/writing'
import { WritingUnitScreen, type WritingMode } from './screens/WritingUnitScreen'
import { WritingLearnScreen } from './screens/WritingLearnScreen'
import { WritingQuizScreen, type WritingResult } from './screens/WritingQuizScreen'
import { completeReviewDay, recordAnswer, REVIEW_BADGE, REVIEW_PROGRESS, type ReviewItem } from './lib/review'
import { ReviewQuizScreen, type ReviewResult } from './screens/ReviewQuizScreen'
import { ResultScreen } from './screens/ResultScreen'
import { getSubject } from './data/subjects'
import { SubjectUnitScreen, type SubjectMode } from './screens/SubjectUnitScreen'
import { SubjectLearnScreen } from './screens/SubjectLearnScreen'
import { SubjectQuizScreen, type SubjectResult } from './screens/SubjectQuizScreen'

export type Screen =
  | { name: 'home' }
  | { name: 'profiles' }
  | { name: 'category' }
  | { name: 'topics' }
  | { name: 'quiz'; mode: QuizMode }
  | { name: 'result'; data: FinishData }
  | { name: 'reading-levels' }
  | { name: 'reading-learn'; level: number; card?: number }
  | { name: 'reading-quiz'; level: number }
  | { name: 'reading-result'; data: ReadingFinishData }
  | { name: 'science-units' }
  | { name: 'science-learn'; level: number; card?: number }
  | { name: 'science-quiz'; level: number }
  | { name: 'science-result'; data: ScienceFinishData }
  | { name: 'jawi-units' }
  | { name: 'jawi-learn'; level: number; card?: number }
  | { name: 'jawi-quiz'; level: number }
  | { name: 'jawi-result'; data: JawiFinishData }
  | { name: 'review' }
  | { name: 'review-result'; data: ReviewFinishData }
  | { name: 'writing-units' }
  | { name: 'writing-learn'; level: number; card?: number }
  | { name: 'writing-quiz'; level: number }
  | { name: 'writing-result'; data: WritingFinishData }
  | { name: 'subject-units'; moduleId: string }
  | { name: 'subject-learn'; moduleId: string; level: number; card?: number }
  | { name: 'subject-quiz'; moduleId: string; level: number }
  | { name: 'subject-result'; moduleId: string; data: JawiFinishData }

interface FinishData {
  total: number
  correct: number
  starsEarned: number
  newBadges: Badge[]
  mode: QuizMode
}

interface ReadingFinishData {
  level: number
  total: number
  correct: number
  starsEarned: number
  newBadges: Badge[]
}

interface ScienceFinishData {
  level: number
  total: number
  correct: number
  starsEarned: number
  newBadges: Badge[]
}

interface ReviewFinishData {
  total: number
  correct: number
  starsEarned: number
  newBadges: Badge[]
  streak: number
}

interface WritingFinishData {
  level: number
  total: number
  correct: number
  starsEarned: number
  newBadges: Badge[]
}

interface JawiFinishData {
  level: number
  total: number
  correct: number
  starsEarned: number
  newBadges: Badge[]
}

export default function App() {
  const [profiles, setProfiles] = useState<Profile[]>(() => loadProfiles())
  const [activeName, setActive] = useState<string | null>(() => getActiveName())
  const [screen, setScreen] = useState<Screen>(() => {
    const player = loadProfiles().find((p) => p.name === getActiveName())
    const restored = restoreScreen(!!player)
    // Muat semula di tengah pelajaran: kembali ke kad yang sama.
    return player?.last && sameActivity(player.last, restored) ? player.last : restored
  })

  useScreenHistory(screen, setScreen)

  // Setiap skrin baharu bermula di atas dan senyap.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    return stopSpeaking
  }, [screen])

  // Skrin baharu: namakan tab dan pindahkan fokus ke tajuk supaya pembaca skrin
  // mengumumkannya. Muatan pertama dibiarkan bermula dari atas seperti biasa.
  useFocusRescue()
  const focusedScreen = useRef(screen)
  useEffect(() => {
    // Menu menyapa pemain dengan nama; jangan letakkan nama murid pada tab & sejarah pelayar.
    const title =
      screen.name === 'category' ? 'Menu' : screen.name === 'topics' ? 'Matematik' : document.querySelector('main h1')?.textContent?.trim()
    document.title = !title || screen.name === 'home' ? 'Asas Tahun 1 🎉' : `${title} | Asas Tahun 1`
    if (focusedScreen.current === screen) return
    focusedScreen.current = screen
    focusHeading()
  }, [screen])

  useEffect(() => onProfilesChanged(() => setProfiles(loadProfiles())), [])

  useEffect(() => {
    setActiveName(activeName)
  }, [activeName])

  const activeProfile = useMemo(
    () => profiles.find((p) => p.name === activeName) ?? null,
    [profiles, activeName],
  )

  function updateActive(mutate: (p: Profile) => Profile) {
    setProfiles(changeProfiles((latest) => latest.map((p) => (p.name === activeName ? mutate(p) : p))))
  }

  // "Sambung belajar": ingat aktiviti semasa, atau unit seterusnya selepas kuiz lulus.
  useEffect(() => {
    const last = isActivity(screen) ? screen : nextAfterResult(screen)
    if (last) updateActive((p) => ({ ...p, last }))
  }, [screen])

  function rememberCard(card: number) {
    updateActive((p) => (p.last && sameActivity(p.last, screen) ? { ...p, last: { ...p.last, card } as Activity } : p))
  }

  /**
   * Tambah bintang & kemajuan selepas satu kuiz, buka lencana yang layak dan
   * pulangkan lencana baharu. `gains` = kunci kemajuan → jumlah betul.
   */
  function award(
    gains: Record<string, number>,
    badges: { key: string; badge: Badge }[],
    extra: (p: Profile) => Partial<Profile> = () => ({}),
  ): Badge[] {
    let earned: Badge[] = []
    updateActive((p) => {
      const progress = { ...p.progress }
      let stars = p.stars
      for (const [key, count] of Object.entries(gains)) {
        progress[key] = (progress[key] ?? 0) + count
        stars += count
      }
      earned = badges
        .filter(({ key, badge }) => (progress[key] ?? 0) >= badge.requiredCorrect && !p.badges.includes(badge.id))
        .map(({ badge }) => badge)
      return { ...p, stars, progress, badges: [...p.badges, ...earned.map((b) => b.id)], ...extra(p) }
    })
    return earned
  }

  // ---- Ulang Kaji: simpan soalan silap daripada mana-mana kuiz ----
  function handleWrong(item: ReviewItem) {
    updateActive((p) => recordAnswer(p, item, false))
  }

  // ---- Tamat Ulang Kaji Harian ----
  function handleReviewFinish(result: ReviewResult) {
    if (!activeProfile) return
    let streak = 1
    const newBadges = award({ [REVIEW_PROGRESS]: result.correct }, [{ key: REVIEW_PROGRESS, badge: REVIEW_BADGE }], (p) => {
      const review = completeReviewDay(p)
      streak = review.streak
      return { review }
    })
    setScreen({ name: 'review-result', data: { ...result, starsEarned: result.correct, newBadges, streak } })
  }

  // ---- Tamat kuiz Matematik ----
  function handleFinish(result: QuizResult) {
    if (!activeProfile) return
    const newBadges = award(
      result.correctByTopic as Record<string, number>,
      TOPICS.map((t) => ({ key: t.id, badge: t.badge })),
    )
    setScreen({
      name: 'result',
      data: { total: result.total, correct: result.correct, starsEarned: result.correct, newBadges, mode: result.mode },
    })
  }

  // ---- Tamat kuiz Membaca ----
  function handleReadingFinish(result: ReadingResult) {
    if (!activeProfile) return
    const newBadges = award({ membaca: result.correct }, [{ key: 'membaca', badge: READING_BADGE }])
    setScreen({ name: 'reading-result', data: { ...result, starsEarned: result.correct, newBadges } })
  }

  // ---- Tamat kuiz Sains ----
  function handleScienceFinish(result: ScienceResult) {
    if (!activeProfile) return
    const newBadges = award({ sains: result.correct }, [{ key: 'sains', badge: SCIENCE_BADGE }])
    setScreen({ name: 'science-result', data: { ...result, starsEarned: result.correct, newBadges } })
  }

  // ---- Tamat kuiz Jawi ----
  function handleJawiFinish(result: JawiResult) {
    if (!activeProfile) return
    const newBadges = award({ jawi: result.correct }, [{ key: 'jawi', badge: JAWI_BADGE }])
    setScreen({ name: 'jawi-result', data: { ...result, starsEarned: result.correct, newBadges } })
  }

  // ---- Tamat cabaran Menulis ----
  function handleWritingFinish(result: WritingResult) {
    if (!activeProfile) return
    const newBadges = award({ menulis: result.correct }, [{ key: 'menulis', badge: WRITING_BADGE }])
    setScreen({ name: 'writing-result', data: { ...result, starsEarned: result.correct, newBadges } })
  }

  // ---- Tamat kuiz modul subjek generik (Inggeris, Islam, Moral, dll.) ----
  function handleSubjectFinish(result: SubjectResult) {
    const mod = getSubject(result.moduleId)
    if (!activeProfile || !mod) return
    const newBadges = award({ [mod.id]: result.correct }, [{ key: mod.id, badge: mod.badge }])
    setScreen({
      name: 'subject-result',
      moduleId: mod.id,
      data: { level: result.level, total: result.total, correct: result.correct, starsEarned: result.correct, newBadges },
    })
  }

  return (
    <>
      <main className="h-full">{renderScreen()}</main>
      <div id="pengumuman" role="status" aria-live="assertive" className="sr-only" />
    </>
  )

  // ---- Rendering mengikut skrin ----
  function renderScreen() {
  switch (screen.name) {
    case 'home':
      return <HomeScreen onStart={() => setScreen({ name: 'profiles' })} />

    case 'profiles':
      return (
        <ProfileScreen
          profiles={profiles}
          onPick={(name) => {
            setActive(name)
            setScreen({ name: 'category' })
          }}
          onCreate={(p) => {
            // Jangan sekali-kali tulis ganti profil sedia ada (elak bintang & lencana hilang).
            setProfiles(
              changeProfiles((prev) =>
                prev.some((x) => x.name.trim().toLowerCase() === p.name.trim().toLowerCase()) ? prev : [...prev, p],
              ),
            )
            setActive(p.name)
            setScreen({ name: 'category' })
          }}
          onDelete={(name) => {
            setProfiles(changeProfiles((prev) => prev.filter((x) => x.name !== name)))
            if (activeName === name) setActive(null)
          }}
          onBack={() => setScreen({ name: 'home' })}
        />
      )

    case 'category':
      if (!activeProfile) {
        setScreen({ name: 'profiles' })
        return null
      }
      return (
        <CategoryScreen
          profile={activeProfile}
          onContinue={setScreen}
          onReview={() => setScreen({ name: 'review' })}
          onPick={(c) =>
            setScreen(
              c.startsWith('subjek:')
                ? { name: 'subject-units', moduleId: c.slice('subjek:'.length) }
                : c === 'matematik'
                ? { name: 'topics' }
                : c === 'membaca'
                  ? { name: 'reading-levels' }
                  : c === 'sains'
                    ? { name: 'science-units' }
                    : c === 'menulis'
                      ? { name: 'writing-units' }
                      : { name: 'jawi-units' },
            )
          }
          onBack={() => setScreen({ name: 'profiles' })}
        />
      )

    case 'review':
      if (!activeProfile) {
        setScreen({ name: 'profiles' })
        return null
      }
      return (
        <ReviewQuizScreen
          profile={activeProfile}
          onAnswer={(item, right) => updateActive((p) => recordAnswer(p, item, right))}
          onFinish={handleReviewFinish}
          onQuit={() => setScreen({ name: 'category' })}
        />
      )

    case 'review-result': {
      const { data } = screen
      return (
        <ResultScreen
          total={data.total}
          correct={data.correct}
          starsEarned={data.starsEarned}
          newBadges={data.newBadges}
          note={data.streak > 1 ? `🔥 ${data.streak} hari berturut-turut!` : '🔥 Datang lagi esok!'}
          onReplay={() => setScreen({ name: 'review' })}
          onPickTopic={() => setScreen({ name: 'category' })}
          pickLabel="🏠 Menu Utama"
        />
      )
    }

    case 'topics':
      if (!activeProfile) {
        setScreen({ name: 'profiles' })
        return null
      }
      return (
        <TopicScreen
          profile={activeProfile}
          onStart={(mode) => setScreen({ name: 'quiz', mode })}
          onBack={() => setScreen({ name: 'category' })}
        />
      )

    case 'quiz':
      return (
        <QuizScreen
          mode={screen.mode}
          onFinish={handleFinish}
          onWrong={handleWrong}
          onQuit={() => setScreen({ name: 'topics' })}
        />
      )

    case 'result': {
      const lastMode = screen.data.mode
      return (
        <ResultScreen
          total={screen.data.total}
          correct={screen.data.correct}
          starsEarned={screen.data.starsEarned}
          newBadges={screen.data.newBadges}
          onReplay={() => setScreen({ name: 'quiz', mode: lastMode })}
          onPickTopic={() => setScreen({ name: 'topics' })}
        />
      )
    }

    case 'reading-levels':
      if (!activeProfile) {
        setScreen({ name: 'profiles' })
        return null
      }
      return (
        <ReadingLevelScreen
          profile={activeProfile}
          onStart={(level, mode: ReadingMode) =>
            setScreen(mode === 'belajar' ? { name: 'reading-learn', level } : { name: 'reading-quiz', level })
          }
          onBack={() => setScreen({ name: 'category' })}
        />
      )

    case 'reading-learn':
      return <ReadingLearnScreen level={screen.level} card={screen.card} onCard={rememberCard} onQuiz={() => setScreen({ name: 'reading-quiz', level: screen.level })} onBack={() => setScreen({ name: 'reading-levels' })} />

    case 'reading-quiz':
      return (
        <ReadingQuizScreen
          level={screen.level}
          onFinish={handleReadingFinish}
          onWrong={handleWrong}
          onQuit={() => setScreen({ name: 'reading-levels' })}
        />
      )

    case 'reading-result': {
      const lvl = screen.data.level
      return (
        <ResultScreen
          total={screen.data.total}
          correct={screen.data.correct}
          starsEarned={screen.data.starsEarned}
          newBadges={screen.data.newBadges}
          onReplay={() => setScreen({ name: 'reading-quiz', level: lvl })}
          onPickTopic={() => setScreen({ name: 'reading-levels' })}
          pickLabel="📖 Pilih Peringkat Lain"
        />
      )
    }

    case 'science-units':
      if (!activeProfile) {
        setScreen({ name: 'profiles' })
        return null
      }
      return (
        <ScienceUnitScreen
          profile={activeProfile}
          onStart={(level, mode: ScienceMode) =>
            setScreen(mode === 'belajar' ? { name: 'science-learn', level } : { name: 'science-quiz', level })
          }
          onBack={() => setScreen({ name: 'category' })}
        />
      )

    case 'science-learn':
      return <ScienceLearnScreen level={screen.level} card={screen.card} onCard={rememberCard} onQuiz={() => setScreen({ name: 'science-quiz', level: screen.level })} onBack={() => setScreen({ name: 'science-units' })} />

    case 'science-quiz':
      return (
        <ScienceQuizScreen
          level={screen.level}
          onFinish={handleScienceFinish}
          onWrong={handleWrong}
          onQuit={() => setScreen({ name: 'science-units' })}
        />
      )

    case 'science-result': {
      const lvl = screen.data.level
      return (
        <ResultScreen
          total={screen.data.total}
          correct={screen.data.correct}
          starsEarned={screen.data.starsEarned}
          newBadges={screen.data.newBadges}
          onReplay={() => setScreen({ name: 'science-quiz', level: lvl })}
          onPickTopic={() => setScreen({ name: 'science-units' })}
          pickLabel="🔬 Pilih Unit Lain"
        />
      )
    }

    case 'jawi-units':
      if (!activeProfile) {
        setScreen({ name: 'profiles' })
        return null
      }
      return (
        <JawiUnitScreen
          profile={activeProfile}
          onStart={(level, mode: JawiMode) =>
            setScreen(mode === 'belajar' ? { name: 'jawi-learn', level } : { name: 'jawi-quiz', level })
          }
          onBack={() => setScreen({ name: 'category' })}
        />
      )

    case 'jawi-learn':
      return <JawiLearnScreen level={screen.level} card={screen.card} onCard={rememberCard} onQuiz={() => setScreen({ name: 'jawi-quiz', level: screen.level })} onBack={() => setScreen({ name: 'jawi-units' })} />

    case 'jawi-quiz':
      return (
        <JawiQuizScreen
          level={screen.level}
          onFinish={handleJawiFinish}
          onWrong={handleWrong}
          onQuit={() => setScreen({ name: 'jawi-units' })}
        />
      )

    case 'jawi-result': {
      const lvl = screen.data.level
      return (
        <ResultScreen
          total={screen.data.total}
          correct={screen.data.correct}
          starsEarned={screen.data.starsEarned}
          newBadges={screen.data.newBadges}
          onReplay={() => setScreen({ name: 'jawi-quiz', level: lvl })}
          onPickTopic={() => setScreen({ name: 'jawi-units' })}
          pickLabel="✍️ Pilih Unit Lain"
        />
      )
    }

    case 'writing-units':
      if (!activeProfile) {
        setScreen({ name: 'profiles' })
        return null
      }
      return (
        <WritingUnitScreen
          profile={activeProfile}
          onStart={(level, mode: WritingMode) =>
            setScreen(mode === 'latihan' ? { name: 'writing-learn', level } : { name: 'writing-quiz', level })
          }
          onBack={() => setScreen({ name: 'category' })}
        />
      )

    case 'writing-learn':
      return <WritingLearnScreen level={screen.level} card={screen.card} onCard={rememberCard} onQuiz={() => setScreen({ name: 'writing-quiz', level: screen.level })} onBack={() => setScreen({ name: 'writing-units' })} />

    case 'writing-quiz':
      return (
        <WritingQuizScreen
          level={screen.level}
          onFinish={handleWritingFinish}
          onWrong={handleWrong}
          onQuit={() => setScreen({ name: 'writing-units' })}
        />
      )

    case 'writing-result': {
      const lvl = screen.data.level
      return (
        <ResultScreen
          total={screen.data.total}
          correct={screen.data.correct}
          starsEarned={screen.data.starsEarned}
          newBadges={screen.data.newBadges}
          onReplay={() => setScreen({ name: 'writing-quiz', level: lvl })}
          onPickTopic={() => setScreen({ name: 'writing-units' })}
          pickLabel="✏️ Pilih Unit Lain"
        />
      )
    }

    case 'subject-units': {
      const mod = getSubject(screen.moduleId)
      if (!activeProfile || !mod) {
        setScreen({ name: 'category' })
        return null
      }
      return (
        <SubjectUnitScreen
          mod={mod}
          profile={activeProfile}
          onStart={(level, mode: SubjectMode) =>
            setScreen(
              mode === 'belajar'
                ? { name: 'subject-learn', moduleId: mod.id, level }
                : { name: 'subject-quiz', moduleId: mod.id, level },
            )
          }
          onBack={() => setScreen({ name: 'category' })}
        />
      )
    }

    case 'subject-learn': {
      const mod = getSubject(screen.moduleId)
      if (!mod) return null
      return (
        <SubjectLearnScreen
          mod={mod}
          level={screen.level}
          card={screen.card}
          onCard={rememberCard}
          onQuiz={() => setScreen({ name: 'subject-quiz', moduleId: mod.id, level: screen.level })}
          onBack={() => setScreen({ name: 'subject-units', moduleId: mod.id })}
        />
      )
    }

    case 'subject-quiz': {
      const mod = getSubject(screen.moduleId)
      if (!mod) return null
      return (
        <SubjectQuizScreen
          mod={mod}
          level={screen.level}
          onFinish={handleSubjectFinish}
          onWrong={handleWrong}
          onQuit={() => setScreen({ name: 'subject-units', moduleId: mod.id })}
        />
      )
    }

    case 'subject-result': {
      const { moduleId, data } = screen
      return (
        <ResultScreen
          total={data.total}
          correct={data.correct}
          starsEarned={data.starsEarned}
          newBadges={data.newBadges}
          onReplay={() => setScreen({ name: 'subject-quiz', moduleId, level: data.level })}
          onPickTopic={() => setScreen({ name: 'subject-units', moduleId })}
          pickLabel="📚 Pilih Unit Lain"
        />
      )
    }
  }
  }
}
