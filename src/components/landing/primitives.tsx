import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Rect, Stop } from 'react-native-svg';
import { colors, fonts, layout } from '@/constants/theme';

export const landing = {
  purple: '#7A4BE0',
  star: '#F59E0B',
  dark: '#0E0A1C',
  inkSoft: '#4A4560',
  heroStops: ['#331676', '#5830B8', '#7A4BE0'] as const,
  bandStops: ['#402090', '#5A2FB6'] as const,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function useIsDesktop() {
  const { width } = useWindowDimensions();
  return width >= layout.desktopBreakpoint;
}

export function Gradient({ id, stops }: { id: string; stops: readonly string[] }) {
  const last = Math.max(stops.length - 1, 1);
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
      <Defs>
        <SvgLinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          {stops.map((stop, index) => (
            <Stop key={index} offset={index / last} stopColor={stop} />
          ))}
        </SvgLinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export function AspectImage({ source, ratio }: { source: ImageSourcePropType; ratio: number }) {
  const [width, setWidth] = useState(0);
  return (
    <View style={styles.aspectBox} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 ? (
        <Image source={source} style={{ width, height: width / ratio }} resizeMode="cover" />
      ) : null}
    </View>
  );
}

export function Container({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const desktop = useIsDesktop();
  return (
    <View style={[styles.container, { paddingHorizontal: desktop ? 40 : 24 }, style]}>{children}</View>
  );
}

type RevealVariant = 'up' | 'down' | 'left' | 'right' | 'scale' | 'fade';

export function Reveal({
  children,
  variant = 'up',
  delay = 0,
  distance = 30,
  style,
}: {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [progress] = useState(() => new Animated.Value(0));
  const nodeRef = useRef<ComponentRef<typeof View>>(null);

  useEffect(() => {
    const node = nodeRef.current as unknown as HTMLElement | null;
    if (Platform.OS !== 'web' || typeof IntersectionObserver === 'undefined' || !node) {
      progress.setValue(1);
      return;
    }

    let played = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !played) {
            played = true;
            Animated.timing(progress, {
              toValue: 1,
              duration: 720,
              delay,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: false,
            }).start();
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [progress, delay]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [variant === 'up' ? distance : variant === 'down' ? -distance : 0, 0],
  });
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [variant === 'left' ? -distance : variant === 'right' ? distance : 0, 0],
  });
  const scale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [variant === 'scale' ? 0.9 : 1, 1],
  });

  return (
    <Animated.View
      ref={nodeRef}
      style={[style, { opacity: progress, transform: [{ translateY }, { translateX }, { scale }] }]}
    >
      {children}
    </Animated.View>
  );
}

export function HoverCard({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const [lift] = useState(() => new Animated.Value(0));
  const [hovered, setHovered] = useState(false);

  const springTo = (to: number) =>
    Animated.spring(lift, {
      toValue: to,
      useNativeDriver: false,
      speed: 18,
      bounciness: 6,
    }).start();

  const translateY = lift.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const scale = lift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.015] });

  return (
    <AnimatedPressable
      onHoverIn={() => {
        setHovered(true);
        springTo(1);
      }}
      onHoverOut={() => {
        setHovered(false);
        springTo(0);
      }}
      style={[
        style,
        { transform: [{ translateY }, { scale }] },
        hovered ? styles.hoverShadow : null,
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}

type CtaVariant = 'light' | 'ghostLight' | 'primary' | 'soft';

const ctaPalette: Record<CtaVariant, { bg: string; fg: string; border?: string }> = {
  light: { bg: colors.surface, fg: colors.primaryDark },
  ghostLight: { bg: 'transparent', fg: colors.surface, border: '#FFFFFF66' },
  primary: { bg: colors.primary, fg: colors.surface },
  soft: { bg: colors.primarySoft, fg: colors.primary },
};

export function Cta({
  label,
  onPress,
  variant = 'primary',
  compact = false,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: CtaVariant;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const palette = ctaPalette[variant];
  const [lift] = useState(() => new Animated.Value(0));
  const [hovered, setHovered] = useState(false);

  const springTo = (to: number) =>
    Animated.spring(lift, {
      toValue: to,
      useNativeDriver: false,
      speed: 24,
      bounciness: 6,
    }).start();

  const translateY = lift.interpolate({ inputRange: [0, 1], outputRange: [0, -2] });
  const scale = lift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] });

  return (
    <AnimatedPressable
      accessibilityRole="button"
      onPress={onPress}
      onHoverIn={() => {
        setHovered(true);
        springTo(1);
      }}
      onHoverOut={() => {
        setHovered(false);
        springTo(0);
      }}
      style={[
        styles.cta,
        compact ? styles.ctaCompact : styles.ctaRegular,
        { backgroundColor: palette.bg, transform: [{ translateY }, { scale }] },
        palette.border ? { borderWidth: 1.5, borderColor: palette.border } : null,
        hovered && variant !== 'ghostLight' ? styles.ctaShadow : null,
        style,
      ]}
    >
      <Text style={[styles.ctaLabel, { color: palette.fg }, compact && styles.ctaLabelCompact]}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

export function CenteredHeading({
  eyebrow,
  title,
  subtitle,
  light = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  light?: boolean;
}) {
  const desktop = useIsDesktop();
  return (
    <View style={styles.headingWrap}>
      <Text style={[styles.eyebrow, { color: light ? '#C9BCEF' : colors.primary }]}>{eyebrow}</Text>
      <Text
        style={[
          styles.headingTitle,
          { fontSize: desktop ? 34 : 26, color: light ? colors.surface : colors.ink },
        ]}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text style={[styles.headingSub, { color: light ? '#D9D0F3' : colors.muted }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  aspectBox: {
    width: '100%',
    overflow: 'hidden',
  },
  container: {
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    alignSelf: 'center',
  },
  hoverShadow: {
    boxShadow: '0 20px 46px rgba(27, 20, 48, 0.14)',
  },
  cta: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  ctaRegular: {
    minHeight: 52,
    paddingHorizontal: 26,
  },
  ctaCompact: {
    minHeight: 42,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  ctaShadow: {
    boxShadow: '0 12px 26px rgba(88, 48, 184, 0.28)',
  },
  ctaLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
  },
  ctaLabelCompact: {
    fontSize: 13,
  },
  headingWrap: {
    alignItems: 'center',
    marginBottom: 32,
  },
  eyebrow: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    letterSpacing: 1,
    marginBottom: 10,
    textAlign: 'center',
  },
  headingTitle: {
    fontFamily: fonts.semiBold,
    lineHeight: 40,
    textAlign: 'center',
  },
  headingSub: {
    marginTop: 12,
    maxWidth: 620,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
});
