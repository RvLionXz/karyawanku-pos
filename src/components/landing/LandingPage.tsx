import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import type { SectionKey } from '@/features/landing/content';
import { Hero } from './Hero';
import { Features } from './Features';
import { Highlights } from './Highlights';
import { About } from './About';
import { Pricing } from './Pricing';
import { Faq } from './Faq';
import { Closing } from './Closing';
import { LandingNav } from './LandingNav';

const NAV_OFFSET = 84;

export function LandingPage() {
  const router = useRouter();
  const { session } = useAuth();
  const authed = Boolean(session);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [offsets, setOffsets] = useState<Partial<Record<SectionKey, number>>>({});
  const [scrolled, setScrolled] = useState(false);
  const hashHandled = useRef(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || hashHandled.current || typeof window === 'undefined') return;
    const key = window.location.hash.replace('#', '') as SectionKey;
    const y = offsets[key];
    if (y == null) return;
    hashHandled.current = true;
    scrollRef.current?.scrollTo({ y: Math.max(y - NAV_OFFSET, 0), animated: false });
  }, [offsets]);

  const register = (key: SectionKey) => (event: LayoutChangeEvent) => {
    const y = event.nativeEvent.layout.y;
    setOffsets((prev) => (prev[key] === y ? prev : { ...prev, [key]: y }));
  };

  const go = (key: SectionKey) => {
    const y = offsets[key];
    if (y != null) {
      scrollRef.current?.scrollTo({ y: Math.max(y - NAV_OFFSET, 0), animated: true });
    }
  };

  const start = () => router.push(authed ? '/kasir' : '/daftar');

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        onScroll={(event) => {
          const next = event.nativeEvent.contentOffset.y > 8;
          setScrolled((prev) => (prev === next ? prev : next));
        }}
        scrollEventThrottle={16}
      >
        <View>
          <Hero onNavigate={go} onStart={start} />
          <View nativeID="fitur" onLayout={register('fitur')}>
            <Features />
          </View>
          <View nativeID="solusi" onLayout={register('solusi')}>
            <Highlights />
          </View>
          <View nativeID="about" onLayout={register('about')}>
            <About />
          </View>
          <View nativeID="harga" onLayout={register('harga')}>
            <Pricing onStart={start} />
          </View>
          <View nativeID="faq" onLayout={register('faq')}>
            <Faq />
          </View>
          <Closing onStart={start} onNavigate={go} />
        </View>
      </ScrollView>

      <View style={styles.nav}>
        <LandingNav
          authed={authed}
          scrolled={scrolled}
          onNavigate={go}
          onStart={start}
          onSignIn={() => router.push('/masuk')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
  nav: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 50 },
});
