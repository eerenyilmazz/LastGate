import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { useTheme } from '../../hooks/useTheme'
import { config, theme as themeData, ui } from '../../i18n/data'
const TY = themeData.typography as any
const STRINGS = (ui as any).strings as Record<string, string>

interface Props {
  day: number
  difficulty: string
}

export const DayCounter: React.FC<Props> = ({ day, difficulty }) => {
  const theme = useTheme()
  const winDay = (config as any).win_condition_days[difficulty] ?? 100

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.colors.text_secondary }]}>{STRINGS.day_label}</Text>
      <Text style={[styles.day, { color: theme.colors.text_primary }]}>{day}</Text>
      <Text style={[styles.label, { color: theme.colors.text_secondary }]}>/ {winDay}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  label:     { fontSize: TY.size_note, letterSpacing: 1 },
  day:       { fontSize: TY.size_h4, fontWeight: TY.weight_heavy, letterSpacing: -0.5 },
})
