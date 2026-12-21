import { Theme } from '../types/theme.types'
import { theme as themeData } from '../i18n/data'

export const useTheme = (): Theme => themeData as Theme
