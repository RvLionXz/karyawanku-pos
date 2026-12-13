import { Platform } from 'react-native';
import { Redirect } from 'expo-router';
import { LandingPage } from '@/components/landing/LandingPage';

export default function Index() {
  if (Platform.OS !== 'web') {
    return <Redirect href="/kasir" />;
  }

  return <LandingPage />;
}
