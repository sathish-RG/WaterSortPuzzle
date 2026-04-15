import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withDelay,
  Easing,
  runOnJS,
  withSpring,
} from 'react-native-reanimated';
import TubeComponent, { WATER_COLORS } from './TubeComponent';

export interface PourGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface PouringOverlayProps {
  sourceGeom: PourGeometry;
  targetGeom: PourGeometry;
  sourceColors: string[];
  transferColor: string;
  transferCount: number;
  onAnimationComplete: () => void;
}

export default function PouringOverlay({
  sourceGeom,
  targetGeom,
  sourceColors,
  transferColor,
  transferCount,
  onAnimationComplete,
}: PouringOverlayProps) {
  const translateX = useSharedValue(sourceGeom.x);
  const translateY = useSharedValue(sourceGeom.y);
  const rotateZ = useSharedValue(0);
  
  const streamHeight = useSharedValue(0);
  const streamOpacity = useSharedValue(0);

  // We determine direction of pour
  const isPouringRight = targetGeom.x > sourceGeom.x;
  // If target is directly below or same x, we can still pour nicely

  const rotationAngle = isPouringRight ? 75 : -75;
  const targetX = targetGeom.x + (isPouringRight ? -25 : 25);
  // Need to lift the tube up a bit above the target
  const targetY = targetGeom.y - 45;

  useEffect(() => {
    // 1. Move and rotate the tube over the target (much faster!)
    translateX.value = withTiming(targetX, { duration: 250, easing: Easing.inOut(Easing.quad) });
    translateY.value = withTiming(targetY, { duration: 280, easing: Easing.bezier(0.25, 1, 0.5, 1) });
    rotateZ.value = withDelay(
      80,
      withSpring(rotationAngle, { damping: 12, stiffness: 150 })
    );

    // 2. Drop the water stream
    streamOpacity.value = withDelay(250, withTiming(1, { duration: 100 }));
    streamHeight.value = withDelay(
      250,
      withTiming(targetGeom.height + 40, { duration: 200, easing: Easing.out(Easing.cubic) })
    );

    // 3. Cut off stream
    streamOpacity.value = withDelay(650, withTiming(0, { duration: 150 }));
    streamHeight.value = withDelay(650, withTiming(0, { duration: 150 }));

    // 4. Return tube to original position
    rotateZ.value = withDelay(700, withSpring(0, { damping: 14, stiffness: 120 }));
    translateX.value = withDelay(
      750,
      withTiming(sourceGeom.x, { duration: 250, easing: Easing.inOut(Easing.quad) })
    );
    translateY.value = withDelay(
      750,
      withTiming(sourceGeom.y, { duration: 250, easing: Easing.inOut(Easing.quad) }, (finished) => {
        if (finished) {
          runOnJS(onAnimationComplete)();
        }
      })
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tubeAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotateZ: `${rotateZ.value}deg` },
    ],
  }));

  const streamAnimStyle = useAnimatedStyle(() => ({
    opacity: streamOpacity.value,
    height: streamHeight.value,
    transform: [
      { translateX: targetX + (isPouringRight ? 35 : 5) },
      // The stream starts from the lip of the tilted tube
      { translateY: targetY + 30 },
    ],
  }));

  // We pass a smaller color array to the tube to fake it being emptied
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* The water stream */}
      <Animated.View
        style={[
          styles.stream,
          { backgroundColor: WATER_COLORS[transferColor] ?? transferColor },
          streamAnimStyle,
        ]}
      />

      {/* The flying source tube */}
      <Animated.View style={[styles.flyingTubeContainer, tubeAnimStyle]}>
        <TubeComponent
          colors={sourceColors}
          isSelected={false}
          isEmpty={sourceColors.length === 0}
          onPress={() => {}}
          outgoingWaterCount={transferCount} // correctly map the shrink prop
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  flyingTubeContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    // We adjust sizing precisely to match standard tube width
    width: 66,
  },
  stream: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 10,
    borderRadius: 5,
    zIndex: -1,
  },
});
