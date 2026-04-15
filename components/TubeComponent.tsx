import React, { useEffect } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  FadeInDown,
  FadeOut,
  Easing,
} from 'react-native-reanimated';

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

function darken(hex: string, amount = 0.25): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, (num >> 16) - Math.round(255 * amount));
  const g = Math.max(0, ((num >> 8) & 0xff) - Math.round(255 * amount));
  const b = Math.max(0, (num & 0xff) - Math.round(255 * amount));
  return `rgb(${r},${g},${b})`;
}

function lighten(hex: string, amount = 0.2): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + Math.round(255 * amount));
  const g = Math.min(255, ((num >> 8) & 0xff) + Math.round(255 * amount));
  const b = Math.min(255, (num & 0xff) + Math.round(255 * amount));
  return `rgb(${r},${g},${b})`;
}

const TUBE_HEIGHT = 200;
const TUBE_WIDTH = 50;
const TUBE_BORDER_RADIUS = 8;
const SEGMENT_HEIGHT = TUBE_HEIGHT / 4;
const GLASS_BORDER_WIDTH = 2;

const SPRING_SELECT = { damping: 12, stiffness: 220, mass: 0.7 };

export interface TubeComponentProps {
  colors: string[];
  isSelected: boolean;
  onPress: () => void;
  isEmpty?: boolean;
  isHidden?: boolean; 
  outgoingWaterCount?: number;
  incomingWater?: { color: string; count: number } | null;
}

interface SegmentProps {
  color: string;
  isBottom: boolean;
  isTopOfWater: boolean;
  animationMode: 'normal' | 'shrinking' | 'growing';
}

function WaterSegment({ color, isBottom, isTopOfWater, animationMode }: SegmentProps) {
  const resolved = WATER_COLORS[color] ?? color;
  
  const currentHeight = useSharedValue(
    animationMode === 'growing' ? 0 : SEGMENT_HEIGHT
  );
  
  useEffect(() => {
    if (animationMode === 'shrinking') {
      currentHeight.value = withDelay(
        200, 
        withTiming(0, { duration: 450, easing: Easing.inOut(Easing.quad) })
      );
    } else if (animationMode === 'growing') {
      currentHeight.value = withDelay(
        250, 
        withTiming(SEGMENT_HEIGHT, { duration: 450, easing: Easing.inOut(Easing.quad) })
      );
    }
  }, [animationMode, currentHeight]);

  const animStyle = useAnimatedStyle(() => ({
    height: currentHeight.value,
  }));

  return (
    <Animated.View
      entering={FadeInDown.duration(280).easing(Easing.out(Easing.back(1.3)))}
      exiting={FadeOut.duration(200)}
      style={[
        styles.segment,
        isBottom && styles.segmentBottom,
        isTopOfWater && styles.segmentTopRounded,
        animStyle,
      ]}
    >
      <LinearGradient
        colors={[lighten(resolved, 0.15), resolved, darken(resolved, 0.2)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
    </Animated.View>
  );
}

export default function TubeComponent({
  colors,
  isSelected,
  onPress,
  isHidden,
  outgoingWaterCount = 0,
  incomingWater = null,
}: TubeComponentProps) {
  const translateY = useSharedValue(0);
  const borderOpacity = useSharedValue(0.35);
  const shadowRadius = useSharedValue(6);
  const opacity = useSharedValue(1);

  useEffect(() => {
    translateY.value = withSpring(isSelected ? -20 : 0, SPRING_SELECT);
    borderOpacity.value = withSpring(isSelected ? 0.95 : 0.35, SPRING_SELECT);
    shadowRadius.value = withSpring(isSelected ? 16 : 6, SPRING_SELECT);
    opacity.value = withTiming(isHidden ? 0 : 1, { duration: 150 });
  }, [isSelected, isHidden, translateY, borderOpacity, shadowRadius, opacity]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const shellAnimStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(255, 255, 255, ${borderOpacity.value})`,
    shadowRadius: shadowRadius.value,
    shadowOpacity: isSelected ? 0.9 : 0.3,
    elevation: isSelected ? 16 : 6,
  }));

  // Build the unified array of segments to render
  const renderSegments = [];
  
  // 1. Existing colors
  for (let i = 0; i < colors.length; i++) {
    renderSegments.push({
      color: colors[i],
      // If this is one of the top N blocks that is pouring out, we mark it as shrinking
      mode: (colors.length - i <= outgoingWaterCount) ? 'shrinking' : 'normal'
    });
  }
  
  // 2. Incoming water
  if (incomingWater && incomingWater.count > 0) {
    for (let i = 0; i < incomingWater.count; i++) {
      renderSegments.push({
        color: incomingWater.color,
        mode: 'growing'
      });
    }
  }

  // Reverse so top elements are rendered first
  renderSegments.reverse();
  const emptySlots = 4 - renderSegments.length;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.touchable}>
      <Animated.View style={containerAnimStyle}>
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
          <Animated.View style={styles.waterContainer}>
            {/* Pad the top so liquid stays at bottom */}
            <Animated.View style={{ flex: 1 }} />

            {renderSegments.map((seg, idx) => {
              const isBottom = idx === renderSegments.length - 1;
              const isTopOfWater = idx === 0 && emptySlots > 0;
              return (
                <WaterSegment
                  key={`seg-${idx}-${seg.color}-${seg.mode}`}
                  color={seg.color}
                  isBottom={isBottom}
                  isTopOfWater={isTopOfWater}
                  animationMode={seg.mode as 'normal' | 'shrinking' | 'growing'}
                />
              );
            })}
          </Animated.View>

          <Animated.View style={styles.sheenLeft} pointerEvents="none" />
          <Animated.View style={styles.sheenRight} pointerEvents="none" />
          <Animated.View style={styles.topRim} pointerEvents="none" />
          <Animated.View style={styles.glassTint} pointerEvents="none" />
        </Animated.View>

        {isSelected && (
          <Animated.View entering={FadeInDown.duration(180)} style={styles.selectedDot} />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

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
  segment: {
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
    position: 'absolute', top: 8, left: 6, width: 6, height: '88%',
    borderRadius: 4, backgroundColor: 'rgba(255, 255, 255, 0.30)',
  },
  sheenRight: {
    position: 'absolute', top: 16, right: 5, width: 3, height: '70%',
    borderRadius: 3, backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  topRim: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderTopLeftRadius: 4, borderTopRightRadius: 4,
  },
  glassTint: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(150, 200, 255, 0.05)', borderRadius: TUBE_BORDER_RADIUS,
  },
  selectedDot: {
    marginTop: 8, width: 10, height: 10, borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.9)', alignSelf: 'center',
    shadowColor: '#FFFFFF', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1, shadowRadius: 8, elevation: 10,
  },
});
