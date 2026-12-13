import { Image, StyleSheet, Text, View } from 'react-native';
import { FadeIn } from '@/components/ui/FadeIn';
import { colors, fonts, spacing } from '@/constants/theme';

export function AuthBrandPanel() {
  return (
    <FadeIn style={styles.panel} y={0} duration={420}>
      <View style={styles.decoTop} />
      <View style={styles.decoBottom} />

      <Image
        source={require('../../../assets/brand/logo-white.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      <View style={styles.spacerTop} />

      <View>
        <Text style={styles.headline}>Jualan lebih rapi.</Text>
        <Text style={styles.tagline}>Kasir, stok, dan laporan dalam satu aplikasi.</Text>
      </View>

      <View style={styles.spacerBottom} />

      <Text style={styles.foot}>POS sederhana untuk warung.</Text>
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: '50%',
    backgroundColor: colors.primary,
    padding: spacing.xxxl + spacing.lg,
    overflow: 'hidden',
  },
  decoTop: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: '#6440C4',
    top: 40,
    right: 40,
  },
  decoBottom: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#6440C4',
    bottom: 0,
    left: 0,
  },
  logo: {
    width: 170,
    height: 40,
  },
  spacerTop: {
    flex: 1,
  },
  spacerBottom: {
    flex: 1,
  },
  headline: {
    fontFamily: fonts.semiBold,
    fontSize: 30,
    color: colors.surface,
  },
  tagline: {
    marginTop: spacing.md,
    maxWidth: 420,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    color: colors.primarySoft,
  },
  foot: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: '#C9B8F5',
  },
});
