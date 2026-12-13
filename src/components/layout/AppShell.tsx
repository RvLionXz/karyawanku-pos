import { Slot } from 'expo-router';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, layout, spacing } from '@/constants/theme';
import { BottomNav } from './BottomNav';
import { Sidebar } from './Sidebar';

export function AppShell() {
  const { width } = useWindowDimensions();

  if (width >= layout.desktopBreakpoint) {
    return (
      <View style={styles.row}>
        <Sidebar />
        <View style={styles.content}>
          <Slot />
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.header}>
        <Image
          source={require('../../../assets/brand/logo-color.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>
      <View style={styles.flex}>
        <Slot />
      </View>
      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
  },
  header: {
    height: layout.mobileHeader,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logo: {
    height: 20,
    width: 83,
  },
});
