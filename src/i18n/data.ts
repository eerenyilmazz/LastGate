// Single entry point for game data. Turkish JSON in src/data is the source of
// truth; on non-Turkish devices the English overlays in ./en replace its strings.
import uiBase from '../data/ui.json'
import configBase from '../data/config.json'
import themeBase from '../data/theme.json'
import eventsBase from '../data/events.json'
import scenariosBase from '../data/scenarios.json'
import followupsBase from '../data/followups.json'
import disastersBase from '../data/disasters.json'
import modifiersBase from '../data/modifiers.json'

import uiEn from './en/ui.json'
import configEn from './en/config.json'
import themeEn from './en/theme.json'
import eventsEn from './en/events.json'
import scenariosEn from './en/scenarios.json'
import followupsEn from './en/followups.json'
import disastersEn from './en/disasters.json'
import modifiersEn from './en/modifiers.json'

import { applyText } from './applyText'
import { LANG } from './locale'

function localize<T>(base: T, en: unknown): T {
  return LANG === 'en' ? applyText(base, en) : base
}

export const ui        = localize(uiBase, uiEn)
export const config    = localize(configBase, configEn)
export const theme     = localize(themeBase, themeEn)
export const events    = localize(eventsBase, eventsEn)
export const scenarios = localize(scenariosBase, scenariosEn)
export const followups = localize(followupsBase, followupsEn)
export const disasters = localize(disastersBase, disastersEn)
export const modifiers = localize(modifiersBase, modifiersEn)
