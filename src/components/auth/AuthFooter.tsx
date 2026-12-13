import type { Href } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { TextLink } from '@/components/ui/TextLink';
import { colors, fonts, spacing } from '@/constants/theme';

type AuthFooterProps = {
  linkLabel: string;
  href: Href;
  prompt?: string;
  note?: string;
};

export function AuthFooter({ linkLabel, href, prompt, note }: AuthFooterProps) {
  return (
    <View style={styles.footer}>
      <View style={styles.row}>
        {prompt ? <Text style={styles.prompt}>{prompt} </Text> : null}
        <TextLink href={href}>{linkLabel}</TextLink>
      </View>
      {note ? <Text style={styles.note}>{note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    gap: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  prompt: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  note: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
});
