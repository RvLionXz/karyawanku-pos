import { Link, type Href } from 'expo-router';
import { StyleSheet } from 'react-native';
import { colors, fonts } from '@/constants/theme';

type TextLinkProps = {
  href: Href;
  children: string;
};

export function TextLink({ href, children }: TextLinkProps) {
  return (
    <Link href={href} style={styles.link}>
      {children}
    </Link>
  );
}

const styles = StyleSheet.create({
  link: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
});
