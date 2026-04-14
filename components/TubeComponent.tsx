import React, { useEffect } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInDown,
  Easing,
} from 'react-native-reanimated';
import { TouchableOpacity } from 'react-native';

// ─── Color Palette ────────────────────────────────────────────────────────────

export const WATER_COLORS: Record<string, string> = {
  red: '#FF4757',
  blue: '#2F86EB',
  green: '#2ED573',
  yellow: '#FFA502',
  purple: '#A29BFE',
  orange: '#FD9644',
  pink: '#FF6B81',
  cyan: '#18DCFF',
  lime: '#7BED9F',
  coral: '#FF6348',
};

/** Returns a darker shade of a hex color */
function darken(hex: string, amount = 0.25): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, (num >> 16) - Math.round(255 * amount));
  const g = Math.max(0, ((num >> 8) & 0xff) - Math.round(255 * amount));
  const b = Math.max(0, (num & 0xff) - Math.round(255 * amount));
  return `rgb(${r},${g},${b})`;
}

/** Returns a lighter shade */
function lighten(hex: string, amount = 0.2): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + Math.round(255 * amount));
  const g = Math.min(255, ((num >> 8) & 0xff) + Math.round(255 * amount));
  const b = Math.min(255, (num & 0xff) + Math.round(255 * amount));
  return `rgb(${r},${g},${b})`;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TUBE_HEIGHT = 200;
const TUBE_WIDTH = 50;
const TUBE_BORDER_RADIUS = 8;
const SEGMENT_HEIGHT = TUBE_HEIGHT / 4;
const GLASS_BORDER_WIDTH = 2;

// Spring config for the "jump" when selected
const SPRING_SELECT = {
  damping: 12,
  stiffness: 220,
  mass: 0.7,
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface TubeComponentProps {
  /** Color keys or hex strings, bottom → top order */
  colors: string[];
  isSelected: boolean;
  onPress: () => void;
  isEmpty: boolean;
}

// ─── Animated color segment ───────────────────────────────────────────────────

interface SegmentProps {
  color: string;
  isBottom: boolean;
  isTopOfWater: boolean;
}

function WaterSegment({ color, isBottom, isTopOfWater }: SegmentProps) {
  const resolved = WATER_COLORS[color] ?? color;

  return (
    <Animated.View
      entering={FadeInDown.duration(280).easing(Easing.out(Easing.back(1.3)))}
      style={[
        styles.segment,
        isBottom && styles.segmentBottom,
        isTopOfWater && styles.segmentTopRounded,
      ]}
    >
      <LinearGradient
        colors={[
          lighten(resolved, 0.15),
          resolved,
          darken(resolved, 0.2),
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
    </Animated.View>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function TubeComponent({
  colors,
  isSelected,
  onPress,
  isEmpty,
}: TubeComponentProps) {
  // ── Animated Y lift ────────────────────────────────────────────────────────
  const translateY = useSharedValue(0);
  const borderOpacity = useSharedValue(0.35);
  const shadowRadius = useSharedValue(6);

  useEffect(() => {
    translateY.value = withSpring(isSelected ? -20 : 0, SPRING_SELECT);
    borderOpacity.value = withSpring(isSelected ? 0.95 : 0.35, SPRING_SELECT);
    shadowRadius.value = withSpring(isSelected ? 16 : 6, SPRING_SELECT);
  }, [isSelected]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const shellAnimStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(255, 255, 255, ${borderOpacity.value})`,
    shadowRadius: shadowRadius.value,
    shadowOpacity: isSelected ? 0.9 : 0.3,
    elevation: isSelected ? 16 : 6,
  }));

  // Segments rendered top→bottom (colors are bottom→top so we reverse)
  const segments = [...colors].reverse();
  const emptySlots = 4 - colors.length;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={styles.touchable}
    >
      <Animated.View style={containerAnimStyle}>
        {/* Outer glass shell */}
        <Animated.View
          style={[
            styles.glassShell,
            shellAnimStyle,
            {
              shadowColor: isSelected ? '#FFFFFF' : '#000000',
              shadowOffset: { width: 0, height: isSelected ? 0 : 4 },
            },
          ]}
        >
          {/* Water + empty slots */}
          <Animated.View style={styles.waterContainer}>
            {/* Empty space at top */}
            {Array.from({ length: emptySlots }).map((_, i) => (
              <Animated.View key={`empty-${i}`} style={styles.emptySegment} />
            ))}

            {/* Filled color segments: top of water is index 0 of reversed */}
            {segments.map((color, index) => {
              const isBottom = index === segments.length - 1;
              const isTopOfWater = index === 0 && emptySlots > 0;
              return (
                <WaterSegment
                  key={`seg-${index}-${color}`}
                  color={color}
                  isBottom={isBottom}
                  isTopOfWater={isTopOfWater}
                />
              );
            })}
          </Animated.View>

          {/* Glass sheens (decorative, non-animated) */}
          <Animated.View style={styles.sheenLeft} pointerEvents="none" />
          <Animated.View style={styles.sheenRight} pointerEvents="none" />
          <Animated.View style={styles.topRim} pointerEvents="none" />
          <Animated.View style={styles.glassTint} pointerEvents="none" />
        </Animated.View>

        {/* Selection dot indicator */}
        {isSelected && (
          <Animated.View
            entering={FadeInDown.duration(180)}
            style={styles.selectedDot}
          />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  touchable: {
    alignItems: 'center',
    marginHorizontal: 8,
  },

  glassShell: {
    width: TUBE_WIDTH,
    height: TUBE_HEIGHT,
    borderRadius: TUBE_BORDER_RADIUS,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderWidth: GLASS_BORDER_WIDTH,
    overflow: 'hidden',
    backgroundColor: 'rgba(200, 220, 255, 0.08)',
    position: 'relative',
  },

  waterContainer: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'flex-end',
  },

  emptySegment: {
    height: SEGMENT_HEIGHT,
    width: '100%',
  },

  segment: {
    height: SEGMENT_HEIGHT,
    width: '100%',
    overflow: 'hidden',
  },

  segmentBottom: {
    borderBottomLeftRadius: TUBE_BORDER_RADIUS - GLASS_BORDER_WIDTH,
    borderBottomRightRadius: TUBE_BORDER_RADIUS - GLASS_BORDER_WIDTH,
    overflow: 'hidden',
  },

  segmentTopRounded: {
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },

  sheenLeft: {
    position: 'absolute',
    top: 8,
    left: 6,
    width: 6,
    height: '88%',
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.30)',
  },

  sheenRight: {
    position: 'absolute',
    top: 16,
    right: 5,
    width: 3,
    height: '70%',
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },

  topRim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },

  glassTint: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(150, 200, 255, 0.05)',
    borderRadius: TUBE_BORDER_RADIUS,
  },

  selectedDot: {
    marginTop: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignSelf: 'center',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 10,
  },
});
