import { StyleSheet, Switch, Text, View } from 'react-native';
import { colors, fonts, spacing } from '@/constants/theme';

type SwitchFieldProps = {
  label: string;
  helper?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
};

export function SwitchField({ label, helper, value, onValueChange, disabled }: SwitchFieldProps) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text style={styles.label}>{label}</Text>
        {helper ? <Text style={styles.helper}>{helper}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: colors.border, true: colors.primarySoft }}
        thumbColor={value ? colors.primary : colors.surface}
        ios_backgroundColor={colors.border}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.ink,
  },
  helper: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
});
