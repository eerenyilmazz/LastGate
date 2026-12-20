import { HiddenTrait } from '../types/npc.types'
import { StatDelta, StatState, StatType } from '../types/stat.types'
import { TraitHandler } from './TraitHandler'
import { config, ui } from '../i18n/data'

export interface PendingTrait {
  npc_id: string
  npc_name: string
  npc_role: string
  trait: HiddenTrait
  accepted_day: number
}

interface TickModifiers {
  infectionReduction?: number
  difficulty?: string
}

const EXPIRY = config.trait_expiry_days
const NOTIF  = ui.hidden_notifications
const REVEAL = ui.trait_reveal as typeof ui.trait_reveal & { role_names: Record<string, string> }

type RevealKey = Exclude<keyof typeof ui.trait_reveal, 'role_names'>

function getRevealKey(trait: HiddenTrait, days: number): RevealKey | null {
  if (trait === 'infected' && days === 1) return 'infected_day1'
  if (trait === 'infected' && days === 2) return 'infected_day2'
  if (trait === 'infected' && days === 3) return 'infected_day3'
  if (trait === 'infected' && days === 5) return 'infected_day5'
  if (trait === 'infected' && days > 5)   return 'infected_late'
  if (trait === 'spy')                    return 'spy'
  if (trait === 'thief' && days === 2)    return 'thief_day2'
  if (trait === 'thief')                  return 'thief'
  return null
}
const DIFF_SCALE = (config as any).trait_difficulty_scale as Record<string, number>

export const HiddenSystem = {
  enqueue(pending: PendingTrait[], npc_id: string, npc_name: string, npc_role: string, trait: HiddenTrait, currentDay: number): PendingTrait[] {
    if (trait === 'none' || trait === 'liar') return pending
    return [...pending, { npc_id, npc_name, npc_role, trait, accepted_day: currentDay }]
  },

  tick(
    pending: PendingTrait[],
    state: StatState,
    currentDay: number,
    modifiers: TickModifiers = {},
  ): { deltas: StatDelta[]; notifications: string[]; remaining: PendingTrait[] } {
    const deltas: StatDelta[] = []
    const notifications: string[] = []
    const remaining: PendingTrait[] = []
    const reduction = Math.min(modifiers.infectionReduction ?? 0, config.infection_reduction_cap)
    const diffScale = DIFF_SCALE[modifiers.difficulty ?? 'normal'] ?? 1.0

    for (const item of pending) {
      const daysSince = currentDay - item.accepted_day
      let delta = TraitHandler.getEffect(item.trait, state, daysSince)

      if (delta && item.trait === 'infected' && reduction > 0) {
        const scaled: StatDelta = {}
        for (const [k, v] of Object.entries(delta)) {
          if (v !== undefined) {
            scaled[k as StatType] = v < 0 ? Math.ceil(v * (1 - reduction)) : v
          }
        }
        delta = scaled
      }

      if (delta) {
        const scaledDelta: StatDelta = {}
        for (const [k, v] of Object.entries(delta)) {
          if (v !== undefined) {
            scaledDelta[k as StatType] = v < 0
              ? Math.floor(v * diffScale)
              : Math.ceil(v * diffScale)
          }
        }
        deltas.push(scaledDelta)
        notifications.push(HiddenSystem.getNotificationText(item.trait, daysSince, item.npc_role))
      }

      if (item.trait === 'spy'       && daysSince >= EXPIRY.spy)       continue
      if (item.trait === 'thief'     && daysSince >= EXPIRY.thief)     continue
      if (item.trait === 'protector' && daysSince >= EXPIRY.protector) continue
      remaining.push(item)
    }

    return { deltas, notifications, remaining }
  },

  getRoleTR(role: string): string {
    return REVEAL.role_names[role] ?? role
  },

  getNotificationText(trait: HiddenTrait, days: number, npcRole: string): string {
    const key = getRevealKey(trait, days)
    return key ? REVEAL[key].replace('{role}', HiddenSystem.getRoleTR(npcRole)) : ''
  },
}
