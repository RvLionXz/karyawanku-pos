import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { digitsOnly, formatRupiah, toInteger } from '@/lib/format';
import type { CartDiscount } from './use-cart';

type DiscountEditorProps = {
  discount: CartDiscount;
  onChange: (discount: CartDiscount) => void;
};

export function DiscountEditor({ discount, onChange }: DiscountEditorProps) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<'percent' | 'amount'>(discount?.type ?? 'amount');
  const [value, setValue] = useState(discount ? String(discount.value) : '');

  function apply(nextType: 'percent' | 'amount', nextValue: string) {
    const numeric = toInteger(nextValue);
    const clamped = nextType === 'percent' ? Math.min(numeric, 100) : numeric;
    onChange(clamped > 0 ? { type: nextType, value: clamped } : null);
  }

  function changeValue(text: string) {
    const digits = digitsOnly(text);
    setValue(digits);
    apply(type, digits);
  }

  function changeType(nextType: 'percent' | 'amount') {
    setType(nextType);
    apply(nextType, value);
  }

  function clear() {
    setValue('');
    setOpen(false);
    onChange(null);
  }

  const summary =
    discount && discount.value > 0
      ? discount.type === 'percent'
        ? `${discount.value}%`
        : `- ${formatRupiah(discount.value)}`
      : null;

  return (
    <View style={styles.wrapper}>
      <View style={styles.rowBetween}>
        <Text style={styles.label}>Diskon</Text>
        {summary && !open ? (
          <Pressable accessibilityRole="button" onPress={() => setOpen(true)}>
            <Text style={styles.valuePrimary}>{summary}</Text>
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" onPress={() => setOpen((current) => !current)}>
            <Text style={styles.link}>{open ? 'Tutup' : 'Tambah diskon'}</Text>
          </Pressable>
        )}
      </View>

      {open ? (
        <View style={styles.editor}>
          <View style={styles.typeRow}>
            {(['percent', 'amount'] as const).map((option) => (
              <Pressable
                key={option}
                accessibilityRole="button"
                onPress={() => changeType(option)}
                style={[styles.typeChip, type === option && styles.typeChipActive]}
              >
                <Text style={[styles.typeLabel, type === option && styles.typeLabelActive]}>
                  {option === 'percent' ? 'Persen' : 'Nominal'}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.inputRow}>
            {type === 'amount' ? <Text style={styles.affix}>Rp</Text> : null}
            <TextInput
              value={value}
              onChangeText={changeValue}
              placeholder="0"
              placeholderTextColor={colors.muted}
              keyboardType="number-pad"
              style={styles.input}
            />
            {type === 'percent' ? <Text style={styles.affix}>%</Text> : null}
          </View>
          {summary ? (
            <Pressable accessibilityRole="button" onPress={clear}>
              <Text style={styles.remove}>Hapus diskon</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export function NoteEditor({ note, onChange }: { note: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.wrapper}>
      <Pressable accessibilityRole="button" onPress={() => setOpen((current) => !current)} style={styles.rowBetween}>
        <Text style={styles.label}>Catatan</Text>
        <Text style={styles.noteValue} numberOfLines={1}>
          {open ? 'Tutup' : note || 'Tambahkan catatan…'}
        </Text>
      </Pressable>
      {open ? (
        <TextInput
          value={note}
          onChangeText={onChange}
          placeholder="Catatan pesanan"
          placeholderTextColor={colors.muted}
          multiline
          style={styles.noteInput}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.ink,
  },
  link: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
  valuePrimary: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.primary,
  },
  noteValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  editor: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
  },
  typeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  typeChip: {
    paddingHorizontal: spacing.md,
    height: 30,
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  typeChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  typeLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  typeLabelActive: {
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 42,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  affix: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.ink,
  },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: spacing.sm,
  },
  remove: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.danger,
  },
  noteInput: {
    minHeight: 60,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.ink,
    textAlignVertical: 'top',
  },
});
