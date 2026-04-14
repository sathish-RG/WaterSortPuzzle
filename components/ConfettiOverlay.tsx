import React, { useEffect } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  Easing,
} from 'react-native-reanimated';

const { width: W, height: H } = Dimensions.get('window');
const CX = W / 2;
const CY = H / 2;

const CONFETTI_COLORS = [
  '#FF4757', '#2F86EB', '#2ED573', '#FFA502', '#A29BFE',
  '#FD9644', '#FF6B81', '#18DCFF', '#7BED9F', '#FF6348',
  '#FFD700', '#FF69B4', '#00CEC9', '#FDCB6E', '#6C5CE7',
  '#E17055', '#74B9FF', '#55EFC4', '#FAB1A0', '#DFE6E9',
];

// ─── Particle config ──────────────────────────────────────────────────────────

interface ParticleConfig {
  color: string;
  angle: number;        // radians
  distance: number;     // max travel distance in px
  size: number;
  delay: number;        // ms before it starts
  duration: number;     // ms for travel
}

const PARTICLE_COUNT = 20;

const CONFIGS: ParticleConfig[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  angle: (i / PARTICLE_COUNT) * Math.PI * 2,
  distance: 90 + (i % 4) * 35,         // 90–225px spread
  size: 9 + (i % 3) * 5,               // 9, 14, 19px dots
  delay: Math.floor(i / 4) * 40,        // staggered in groups of 4
  duration: 600 + (i % 3) * 120,        // 600–840ms travel
}));

// ─── Single particle component ────────────────────────────────────────────────

function Particle({ config, trigger }: { config: ParticleConfig; trigger: boolean }) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0);

  useEffect(() => {
    if (!trigger) return;

    const targetX = Math.cos(config.angle) * config.distance;
    const targetY = Math.sin(config.angle) * config.distance;

    // Pop into existence
    scale.value = withDelay(
      config.delay,
      withSpring(1, { damping: 6, stiffness: 280, mass: 0.5 })
    );
    opacity.value = withDelay(config.delay, withTiming(1, { duration: 80 }));

    // Fly outward
    x.value = withDelay(
      config.delay,
      withTiming(targetX, {
        duration: config.duration,
        easing: Easing.out(Easing.quad),
      })
    );
    y.value = withDelay(
      config.delay,
      withTiming(targetY, {
        duration: config.duration,
        easing: Easing.out(Easing.quad),
      })
    );

    // Fade out in the second half of the travel
    opacity.value = withDelay(
      config.delay + config.duration * 0.5,
      withTiming(0, {
        duration: config.duration * 0.5,
        easing: Easing.in(Easing.quad),
      })
    );

    // Shrink as it fades
    scale.value = withDelay(
      config.delay + config.duration * 0.55,
      withTiming(0.2, { duration: config.duration * 0.45 })
    );
  }, [trigger]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          width: config.size,
          height: config.size,
          borderRadius: config.size / 2,
          backgroundColor: config.color,
          // Shadow for each dot
          shadowColor: config.color,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.8,
          shadowRadius: 4,
          elevation: 8,
        },
        animStyle,
      ]}
    />
  );
}

// ─── Overlay ──────────────────────────────────────────────────────────────────

interface ConfettiOverlayProps {
  /** Set to true to trigger the burst */
  trigger: boolean;
}

export default function ConfettiOverlay({ trigger }: ConfettiOverlayProps) {
  return (
    <View style={styles.container} pointerEvents="none">
      {CONFIGS.map((config, i) => (
        <Particle key={i} config={config} trigger={trigger} />
      ))}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  particle: {
    position: 'absolute',
  },
});
