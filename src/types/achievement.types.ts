import { ui } from '../i18n/data'

export type AchievementId =
  | 'survivor_10'
  | 'survivor_50'
  | 'first_win'
  | 'iron_gate'
  | 'builder'
  | 'ten_runs'
  | 'veteran'
  | 'interrogator'
  | 'healer_synergy'
  | 'fortress'
  | 'clean_gate'
  | 'three_wins'

export interface Achievement {
  id: AchievementId
  title: string
  desc: string
  icon: string
}

export interface AchievementCheckInput {
  day:        number
  difficulty: string
  runStats:   { accepted: number; rejected: number; queries: number }
  buildings:  string[]
  roleCounts: Record<string, number>
  isVictory:  boolean
}

const ACHIEVEMENT_ICONS: Record<AchievementId, string> = {
  survivor_10:    '🗓',
  survivor_50:    '🔥',
  first_win:      '🏆',
  iron_gate:      '⚔️',
  builder:        '🏗',
  ten_runs:       '🔁',
  veteran:        '🎖',
  interrogator:   '🔍',
  healer_synergy: '💊',
  fortress:       '🛡',
  clean_gate:     '✅',
  three_wins:     '🥇',
}

const ACHIEVEMENT_TEXT = ui.achievements as Record<AchievementId, { title: string; desc: string }>

export const ACHIEVEMENT_DEFS: Achievement[] = (Object.keys(ACHIEVEMENT_ICONS) as AchievementId[]).map(id => ({
  id,
  title: ACHIEVEMENT_TEXT[id].title,
  desc:  ACHIEVEMENT_TEXT[id].desc,
  icon:  ACHIEVEMENT_ICONS[id],
}))

export function evaluateAchievements(
  input: AchievementCheckInput,
  alreadyUnlocked: AchievementId[],
  totalRuns: number,
  totalWins: number,
): AchievementId[] {
  const newUnlocks: AchievementId[] = []

  const check = (id: AchievementId, condition: boolean) => {
    if (condition && !alreadyUnlocked.includes(id)) newUnlocks.push(id)
  }

  check('survivor_10',    input.day >= 10)
  check('survivor_50',    input.day >= 50)
  check('first_win',      input.isVictory)
  check('iron_gate',      input.isVictory && input.difficulty === 'hard')
  check('three_wins',     totalWins >= 3)
  check('ten_runs',       totalRuns >= 10)
  check('veteran',        totalRuns >= 25)
  check('interrogator',   input.runStats.queries >= 15)
  check('healer_synergy', (input.roleCounts['doctor'] ?? 0) >= 3)
  check('fortress',       (input.roleCounts['soldier'] ?? 0) >= 2)
  check('clean_gate',     input.runStats.accepted >= 20)
  check('builder', (() => {
    const ownedBuildings = input.buildings.filter(id => !id.startsWith('skill_'))
    return ownedBuildings.length >= 5
  })())

  return newUnlocks
}
