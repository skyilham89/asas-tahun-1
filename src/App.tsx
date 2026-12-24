import { useEffect, useMemo, useState } from 'react'
import type { Badge, Profile } from './types'
import { TOPICS } from './data/topics'
import { READING_BADGE } from './data/reading'
import { SCIENCE_BADGE } from './data/science'
import { JAWI_BADGE } from './data/jawi'
import { getActiveName, loadProfiles, saveProfiles, setActiveName } from './lib/storage'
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

type Screen =
  | { name: 'home' }
  | { name: 'profiles' }
  | { name: 'category' }
  | { name: 'topics' }
  | { name: 'quiz'; mode: QuizMode }
  | { name: 'result'; data: FinishData }
  | { name: 'reading-levels' }
  | { name: 'reading-learn'; level: number }
  | { name: 'reading-quiz'; level: number }
  | { name: 'reading-result'; data: ReadingFinishData }
  | { name: 'science-units' }
  | { name: 'science-learn'; level: number }
  | { name: 'science-quiz'; level: number }
  | { name: 'science-result'; data: ScienceFinishData }
  | { name: 'jawi-units' }
  | { name: 'jawi-learn'; level: number }
  | { name: 'jawi-quiz'; level: number }
  | { name: 'jawi-result'; data: JawiFinishData }
  | { name: 'review' }
  | { name: 'review-result'; data: ReviewFinishData }
  | { name: 'writing-units' }
  | { name: 'writing-learn'; level: number }
  | { name: 'writing-quiz'; level: number }
  | { name: 'writing-result'; data: WritingFinishData }
  | { name: 'subject-units'; moduleId: string }
  | { name: 'subject-learn'; moduleId: string; level: number }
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
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  // Kekalkan profil di Local Storage setiap kali berubah.
  useEffect(() => {
    saveProfiles(profiles)
  }, [profiles])

  useEffect(() => {
    setActiveName(activeName)
  }, [activeName])

  const activeProfile = useMemo(
    () => profiles.find((p) => p.name === activeName) ?? null,
    [profiles, activeName],
  )

  function updateActive(mutate: (p: Profile) => Profile) {
    setProfiles((prev) => prev.map((p) => (p.name === activeName ? mutate(p) : p)))
  }

  // ---- Ulang Kaji: simpan soalan silap daripada mana-mana kuiz ----
  function handleWrong(item: ReviewItem) {
    updateActive((p) => recordAnswer(p, item, false))
  }

  // ---- Tamat Ulang Kaji Harian ----
  function handleReviewFinish(result: ReviewResult) {
    if (!activeProfile) return
    const progress = (activeProfile.progress[REVIEW_PROGRESS] ?? 0) + result.correct
    const reached = progress >= REVIEW_BADGE.requiredCorrect
    const newBadges = reached && !activeProfile.badges.includes(REVIEW_BADGE.id) ? [REVIEW_BADGE] : []

    updateActive((p) => ({
      ...p,
      stars: p.stars + result.correct,
      progress: { ...p.progress, [REVIEW_PROGRESS]: progress },
      badges: [...p.badges, ...newBadges.map((b) => b.id)],
      review: completeReviewDay(p),
    }))

    setScreen({
      name: 'review-result',
      data: { ...result, starsEarned: result.correct, newBadges, streak: completeReviewDay(activeProfile).streak },
    })
  }

  // ---- Tamat kuiz Matematik ----
  function handleFinish(result: QuizResult) {
    if (!activeProfile) return
    const starsEarned = result.correct

    const newProgress = { ...activeProfile.progress }
    for (const [topicId, count] of Object.entries(result.correctByTopic)) {
      newProgress[topicId] = (newProgress[topicId] ?? 0) + (count ?? 0)
    }

    const newBadges: Badge[] = []
    for (const topic of TOPICS) {
      const reached = (newProgress[topic.id] ?? 0) >= topic.badge.requiredCorrect
      const alreadyHas = activeProfile.badges.includes(topic.badge.id)
      if (reached && !alreadyHas) newBadges.push(topic.badge)
    }

    updateActive((p) => ({
      ...p,
      stars: p.stars + starsEarned,
      progress: newProgress,
      badges: [...p.badges, ...newBadges.map((b) => b.id)],
    }))

    setScreen({
      name: 'result',
      data: { total: result.total, correct: result.correct, starsEarned, newBadges, mode: result.mode },
    })
  }

  // ---- Tamat kuiz Membaca ----
  function handleReadingFinish(result: ReadingResult) {
    if (!activeProfile) return
    const starsEarned = result.correct

    const newProgress = { ...activeProfile.progress }
    newProgress['membaca'] = (newProgress['membaca'] ?? 0) + result.correct

    const newBadges: Badge[] = []
    const reached = newProgress['membaca'] >= READING_BADGE.requiredCorrect
    if (reached && !activeProfile.badges.includes(READING_BADGE.id)) newBadges.push(READING_BADGE)

    updateActive((p) => ({
      ...p,
      stars: p.stars + starsEarned,
      progress: newProgress,
      badges: [...p.badges, ...newBadges.map((b) => b.id)],
    }))

    setScreen({
      name: 'reading-result',
      data: { level: result.level, total: result.total, correct: result.correct, starsEarned, newBadges },
    })
  }

  // ---- Tamat kuiz Sains ----
  function handleScienceFinish(result: ScienceResult) {
    if (!activeProfile) return
    const starsEarned = result.correct

    const newProgress = { ...activeProfile.progress }
    newProgress['sains'] = (newProgress['sains'] ?? 0) + result.correct

    const newBadges: Badge[] = []
    const reached = newProgress['sains'] >= SCIENCE_BADGE.requiredCorrect
    if (reached && !activeProfile.badges.includes(SCIENCE_BADGE.id)) newBadges.push(SCIENCE_BADGE)

    updateActive((p) => ({
      ...p,
      stars: p.stars + starsEarned,
      progress: newProgress,
      badges: [...p.badges, ...newBadges.map((b) => b.id)],
    }))

    setScreen({
      name: 'science-result',
      data: { level: result.level, total: result.total, correct: result.correct, starsEarned, newBadges },
    })
  }

  // ---- Tamat kuiz Jawi ----
  function handleJawiFinish(result: JawiResult) {
    if (!activeProfile) return
    const starsEarned = result.correct

    const newProgress = { ...activeProfile.progress }
    newProgress['jawi'] = (newProgress['jawi'] ?? 0) + result.correct

    const newBadges: Badge[] = []
    const reached = newProgress['jawi'] >= JAWI_BADGE.requiredCorrect
    if (reached && !activeProfile.badges.includes(JAWI_BADGE.id)) newBadges.push(JAWI_BADGE)

    updateActive((p) => ({
      ...p,
      stars: p.stars + starsEarned,
      progress: newProgress,
      badges: [...p.badges, ...newBadges.map((b) => b.id)],
    }))

    setScreen({
      name: 'jawi-result',
      data: { level: result.level, total: result.total, correct: result.correct, starsEarned, newBadges },
    })
  }

  // ---- Tamat cabaran Menulis ----
  function handleWritingFinish(result: WritingResult) {
    if (!activeProfile) return
    const starsEarned = result.correct

    const newProgress = { ...activeProfile.progress }
    newProgress['menulis'] = (newProgress['menulis'] ?? 0) + result.correct

    const newBadges: Badge[] = []
    const reached = newProgress['menulis'] >= WRITING_BADGE.requiredCorrect
    if (reached && !activeProfile.badges.includes(WRITING_BADGE.id)) newBadges.push(WRITING_BADGE)

    updateActive((p) => ({
      ...p,
      stars: p.stars + starsEarned,
      progress: newProgress,
      badges: [...p.badges, ...newBadges.map((b) => b.id)],
    }))

    setScreen({
      name: 'writing-result',
      data: { level: result.level, total: result.total, correct: result.correct, starsEarned, newBadges },
    })
  }

  // ---- Tamat kuiz modul subjek generik (Inggeris, Islam, Moral, dll.) ----
  function handleSubjectFinish(result: SubjectResult) {
    const mod = getSubject(result.moduleId)
    if (!activeProfile || !mod) return
    const starsEarned = result.correct

    const newProgress = { ...activeProfile.progress }
    newProgress[mod.id] = (newProgress[mod.id] ?? 0) + result.correct

    const newBadges: Badge[] = []
    const reached = newProgress[mod.id] >= mod.badge.requiredCorrect
    if (reached && !activeProfile.badges.includes(mod.badge.id)) newBadges.push(mod.badge)

    updateActive((p) => ({
      ...p,
      stars: p.stars + starsEarned,
      progress: newProgress,
      badges: [...p.badges, ...newBadges.map((b) => b.id)],
    }))

    setScreen({
      name: 'subject-result',
      moduleId: mod.id,
      data: { level: result.level, total: result.total, correct: result.correct, starsEarned, newBadges },
    })
  }

  // ---- Rendering mengikut skrin ----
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
            setProfiles((prev) =>
              prev.some((x) => x.name.trim().toLowerCase() === p.name.trim().toLowerCase()) ? prev : [...prev, p],
            )
            setActive(p.name)
            setScreen({ name: 'category' })
          }}
          onDelete={(name) => {
            setProfiles((prev) => prev.filter((x) => x.name !== name))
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
      return <ReadingLearnScreen level={screen.level} onBack={() => setScreen({ name: 'reading-levels' })} />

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
      return <ScienceLearnScreen level={screen.level} onBack={() => setScreen({ name: 'science-units' })} />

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
      return <JawiLearnScreen level={screen.level} onBack={() => setScreen({ name: 'jawi-units' })} />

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
      return <WritingLearnScreen level={screen.level} onBack={() => setScreen({ name: 'writing-units' })} />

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
