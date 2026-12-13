import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing } from '@/constants/theme';

export function AuthBrandPanel() {
  return (
    <View style={styles.panel}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: spacing.xxxl + spacing.lg,
    overflow: 'hidden',
  },
  decoTop: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: '#6440C4',
    top: -150,
    right: -110,
  },
  decoBottom: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#6440C4',
    bottom: -140,
    left: -100,
  },
  logo: {
    width: 170,
    height: 40,
  },
  spacerTop: {
    flex: 1.1,
  },
  spacerBottom: {
    flex: 1.4,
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
