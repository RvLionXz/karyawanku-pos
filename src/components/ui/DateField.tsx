import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatDate } from '@/lib/format';

const WEEKDAYS = ['S', 'S', 'R', 'K', 'J', 'S', 'M'];
const monthFormatter = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' });

type DateFieldProps = {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
  helper?: string;
};

export function DateField({ label, value, onChange, helper }: DateFieldProps) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => new Date(value.getFullYear(), value.getMonth(), 1));

  function openCalendar() {
    setView(new Date(value.getFullYear(), value.getMonth(), 1));
    setOpen(true);
  }

  function shiftMonth(delta: number) {
    setView((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  }

  function pick(day: number) {
    onChange(new Date(view.getFullYear(), view.getMonth(), day, value.getHours(), value.getMinutes()));
    setOpen(false);
  }

  const cells = useMemo(() => {
    const year = view.getFullYear();
    const month = view.getMonth();
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const total = new Date(year, month + 1, 0).getDate();
    const items: (number | null)[] = [];

    for (let i = 0; i < firstWeekday; i += 1) items.push(null);
    for (let day = 1; day <= total; day += 1) items.push(day);
    while (items.length % 7 !== 0) items.push(null);

    return items;
  }, [view]);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <Pressable accessibilityRole="button" onPress={openCalendar} style={styles.trigger}>
        <Text style={styles.value}>{formatDate(value)}</Text>
        <Ionicons name="calendar-outline" size={18} color={colors.muted} />
      </Pressable>
      {helper ? <Text style={styles.helper}>{helper}</Text> : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
          <View style={styles.card}>
            <View style={styles.calHeader}>
              <Text style={styles.month}>{monthFormatter.format(view)}</Text>
              <View style={styles.nav}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Bulan sebelumnya"
                  onPress={() => shiftMonth(-1)}
                  style={styles.navBtn}
                >
                  <Ionicons name="chevron-back" size={18} color={colors.ink} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Bulan berikutnya"
                  onPress={() => shiftMonth(1)}
                  style={styles.navBtn}
                >
                  <Ionicons name="chevron-forward" size={18} color={colors.ink} />
                </Pressable>
              </View>
            </View>
            <View style={styles.weekRow}>
              {WEEKDAYS.map((weekday, index) => (
                <Text key={index} style={styles.weekday}>
                  {weekday}
                </Text>
              ))}
            </View>
            <View style={styles.grid}>
              {cells.map((day, index) => {
                if (day === null) return <View key={index} style={styles.cell} />;

                const selected =
                  day === value.getDate() &&
                  view.getMonth() === value.getMonth() &&
                  view.getFullYear() === value.getFullYear();

                return (
                  <View key={index} style={styles.cell}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Pilih tanggal ${day}`}
                      onPress={() => pick(day)}
                      style={[styles.day, selected && styles.daySelected]}
                    >
                      <Text style={[styles.dayText, selected && styles.dayTextSelected]}>{day}</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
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
  trigger: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  value: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.ink,
  },
  helper: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: 'rgba(27, 20, 48, 0.45)',
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  calHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  month: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.ink,
  },
  nav: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  navBtn: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
  },
  weekday: {
    width: '14.2857%',
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: 11,
    color: colors.muted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.xs,
  },
  cell: {
    width: '14.2857%',
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daySelected: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.ink,
  },
  dayTextSelected: {
    fontFamily: fonts.semiBold,
    color: colors.surface,
  },
});
