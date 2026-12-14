import { StyleSheet, View } from 'react-native';
import { DateField } from '@/components/ui/DateField';
import { spacing } from '@/constants/theme';
import { clampRange, type DateRange } from '@/features/reports/period';

type DateRangeFieldsProps = {
  range: DateRange;
  onChange: (range: DateRange) => void;
};

export function DateRangeFields({ range, onChange }: DateRangeFieldsProps) {
  return (
    <View style={styles.row}>
      <View style={styles.field}>
        <DateField
          label="Dari tanggal"
          value={range.from}
          onChange={(date) => onChange(clampRange(range, 'from', date))}
        />
      </View>
      <View style={styles.field}>
        <DateField
          label="Sampai tanggal"
          value={range.to}
          onChange={(date) => onChange(clampRange(range, 'to', date))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  field: {
    flexGrow: 1,
    flexBasis: 180,
    minWidth: 160,
  },
});
