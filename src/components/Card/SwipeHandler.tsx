import React from 'react'
import { StyleSheet, Text, useWindowDimensions } from 'react-native'
import { GestureDetector, Gesture } from 'react-native-gesture-handler'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
  SharedValue,
} from 'react-native-reanimated'
import { useTheme } from '../../hooks/useTheme'
import { theme as themeData, ui } from '../../i18n/data'
const TC = themeData.colors
const C  = TC
const TY = themeData.typography as any
const R  = themeData.radius
const STRINGS = (ui as any).strings as Record<string, string>

interface Props {
  children: React.ReactNode
  onSwipeRight: () => void
  onSwipeLeft:  () => void
  onTap:        () => void
  disabled?:    boolean
  dragX?: SharedValue<number>
  dragY?: SharedValue<number>
}

const SwipeHandlerInner: React.FC<Props> = ({
  children,
  onSwipeRight,
  onSwipeLeft,
  onTap,
  disabled = false,
  dragX,
  dragY,
}) => {
  const theme     = useTheme()
  const C         = theme.colors
  const THRESHOLD     = theme.animation.swipe_threshold
  const DURATION      = theme.animation.swipe_duration_ms
  const ROTATION_MULT = theme.animation.swipe_rotation_mult
  const HINT_OFFSET   = theme.animation.swipe_hint_offset
  const { width: SCREEN_W } = useWindowDimensions()

  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)
  const rotation   = useSharedValue(0)
  const opacity    = useSharedValue(1)

  const tap = Gesture.Tap()
    .enabled(!disabled)
    .maxDistance(10)
    .onEnd(() => {
      'worklet'
      runOnJS(onTap)()
    })

  const pan = Gesture.Pan()
    .enabled(!disabled)
    .onUpdate(e => {
      'worklet'
      translateX.value = e.translationX
      rotation.value   = e.translationX * ROTATION_MULT
      if (dragX) dragX.value = e.translationX
      if (dragY) dragY.value = e.translationY
    })
    .onEnd(e => {
      'worklet'
      if (e.translationX > THRESHOLD) {
        translateX.value = withTiming(SCREEN_W * 1.5, { duration: DURATION })
        opacity.value    = withTiming(0,   { duration: DURATION }, () => {
          'worklet'
          runOnJS(onSwipeRight)()
        })
        if (dragX) dragX.value = withTiming(0, { duration: DURATION })

      } else if (e.translationX < -THRESHOLD) {
        translateX.value = withTiming(-SCREEN_W * 1.5, { duration: DURATION })
        opacity.value    = withTiming(0,    { duration: DURATION }, () => {
          'worklet'
          runOnJS(onSwipeLeft)()
        })
        if (dragX) dragX.value = withTiming(0, { duration: DURATION })

      } else {
        translateX.value = withSpring(0)
        rotation.value   = withSpring(0)
        if (dragX) dragX.value = withSpring(0)
        if (dragY) dragY.value = withSpring(0)
      }
    })

  const gesture = Gesture.Exclusive(tap, pan)

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { rotate: `${rotation.value}deg` },
    ],
    opacity: opacity.value,
  }))

  const acceptLabelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [HINT_OFFSET, THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }))
  const rejectLabelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-HINT_OFFSET, -THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }))

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={animStyle} pointerEvents={disabled ? 'none' : 'auto'}>
        {children}

        <Animated.View style={[styles.dirLabel, styles.acceptLabel, acceptLabelStyle]}>
          <Text style={[styles.dirText, { color: C.accept_glow }]}>{STRINGS.swipe_accept}</Text>
        </Animated.View>

        <Animated.View style={[styles.dirLabel, styles.rejectLabel, rejectLabelStyle]}>
          <Text style={[styles.dirText, { color: C.reject_glow }]}>{STRINGS.swipe_reject}</Text>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  )
}

export const SwipeHandler = React.memo(SwipeHandlerInner)

const styles = StyleSheet.create({
  dirLabel: {
    position: 'absolute',
    top: '15%',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: R.sm,
    borderWidth: 2,
  },
  acceptLabel: { left: 16,  borderColor: TC.accept_glow, backgroundColor: TC.accept_glow + '22' },
  rejectLabel: { right: 16, borderColor: TC.reject_glow, backgroundColor: TC.reject_glow + '22' },
  dirText: { fontWeight: TY.weight_black, fontSize: TY.size_md, letterSpacing: 1 },
})
