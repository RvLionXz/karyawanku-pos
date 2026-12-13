import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { colors, fonts } from '@/constants/theme';
import { navLinks, type SectionKey } from '@/features/landing/content';
import { Container, useIsDesktop } from './primitives';

const logoWhite = require('../../../assets/brand/logo-white.png');
const logoColor = require('../../../assets/brand/logo-color.png');

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type LandingNavProps = {
  authed: boolean;
  scrolled: boolean;
  onNavigate: (key: SectionKey) => void;
  onStart: () => void;
  onSignIn: () => void;
};

function NavLink({
  label,
  progress,
  onPress,
}: {
  label: string;
  progress: Animated.Value;
  onPress: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const baseColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['#E9E3FB', colors.muted],
  });
  const hoverColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['#FFFFFF', colors.primary],
  });
  return (
    <Pressable onPress={onPress} onHoverIn={() => setHovered(true)} onHoverOut={() => setHovered(false)}>
      <Animated.Text
        style={[styles.navLink, { color: hovered ? hoverColor : baseColor }, hovered && styles.navLinkHover]}
      >
        {label}
      </Animated.Text>
    </Pressable>
  );
}

export function LandingNav({ authed, scrolled, onNavigate, onStart, onSignIn }: LandingNavProps) {
  const desktop = useIsDesktop();
  const [progress] = useState(() => new Animated.Value(0));
  const [btnLift] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: scrolled ? 1 : 0,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [scrolled, progress]);

  const whiteOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const backdropY = progress.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] });
  const signInColor = progress.interpolate({ inputRange: [0, 1], outputRange: ['#FFFFFF', colors.ink] });
  const btnBg = progress.interpolate({ inputRange: [0, 1], outputRange: [colors.surface, colors.primary] });
  const btnFg = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.primaryDark, colors.surface],
  });
  const btnScale = btnLift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });

  const springTo = (to: number) =>
    Animated.spring(btnLift, { toValue: to, useNativeDriver: false, speed: 24, bounciness: 6 }).start();

  return (
    <View style={styles.bar}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          styles.backdrop,
          { opacity: progress, transform: [{ translateY: backdropY }] },
        ]}
      />
      <Container>
        <View style={styles.row}>
          <View style={styles.logoWrap}>
            <Animated.Image source={logoWhite} style={[styles.logo, { opacity: whiteOpacity }]} resizeMode="contain" />
            <Animated.Image source={logoColor} style={[styles.logo, styles.logoTop, { opacity: progress }]} resizeMode="contain" />
          </View>
          {desktop ? (
            <View style={styles.links}>
              {navLinks.map((link) => (
                <NavLink
                  key={link.key}
                  label={link.label}
                  progress={progress}
                  onPress={() => onNavigate(link.key)}
                />
              ))}
            </View>
          ) : null}
          <View style={styles.actions}>
            {desktop ? (
              <Pressable accessibilityRole="button" onPress={authed ? onStart : onSignIn}>
                <Animated.Text style={[styles.signIn, { color: signInColor }]}>
                  {authed ? 'Buka Aplikasi' : 'Masuk'}
                </Animated.Text>
              </Pressable>
            ) : null}
            <AnimatedPressable
              accessibilityRole="button"
              onPress={authed ? onStart : desktop ? onStart : onSignIn}
              onHoverIn={() => springTo(1)}
              onHoverOut={() => springTo(0)}
              style={[styles.cta, { backgroundColor: btnBg, transform: [{ scale: btnScale }] }]}
            >
              <Animated.Text style={[styles.ctaLabel, { color: btnFg }]}>
                {authed ? 'Buka Aplikasi' : desktop ? 'Coba Gratis' : 'Masuk'}
              </Animated.Text>
            </AnimatedPressable>
          </View>
        </View>
      </Container>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingVertical: 10,
  },
  backdrop: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    boxShadow: '0 8px 24px rgba(27, 20, 48, 0.06)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  logoWrap: { width: 148, height: 35 },
  logo: { width: 148, height: 35 },
  logoTop: { position: 'absolute', top: 0, left: 0 },
  links: { flexDirection: 'row', gap: 28, flex: 1, justifyContent: 'center' },
  navLink: { fontFamily: fonts.medium, fontSize: 14 },
  navLinkHover: { textDecorationLine: 'underline' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  signIn: { fontFamily: fonts.semiBold, fontSize: 14 },
  cta: {
    minHeight: 42,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaLabel: { fontFamily: fonts.semiBold, fontSize: 13 },
});
