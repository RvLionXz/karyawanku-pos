import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  helper?: string;
  prefix?: string;
  error?: string | null;
  secureTextEntry?: boolean;
  editable?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoComplete?: TextInputProps['autoComplete'];
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: TextInputProps['onSubmitEditing'];
};

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  helper,
  prefix,
  error,
  secureTextEntry = false,
  editable = true,
  keyboardType,
  autoCapitalize = 'none',
  autoComplete,
  returnKeyType,
  onSubmitEditing,
}: FieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, focused && styles.inputFocused, error ? styles.inputError : null]}>
        {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          secureTextEntry={hidden}
          editable={editable}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            prefix ? styles.inputWithPrefix : null,
            secureTextEntry && styles.inputWithAction,
          ]}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setHidden((current) => !current)}
            style={styles.action}
          >
            <Text style={styles.actionLabel}>{hidden ? 'Lihat' : 'Tutup'}</Text>
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs + 2,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.ink,
  },
  inputWrap: {
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  inputFocused: {
    borderColor: colors.primary,
  },
  inputError: {
    borderColor: colors.danger,
  },
  input: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.ink,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.sm + 2,
  },
  inputWithAction: {
    paddingRight: 64,
  },
  prefix: {
    position: 'absolute',
    left: spacing.md + 2,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.ink,
  },
  inputWithPrefix: {
    paddingLeft: spacing.md + 22,
  },
  action: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  actionLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
  helper: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.danger,
  },
});
