import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { colors, fonts } from '@/constants/theme';
import { formatCompactRupiah } from '@/lib/format';

export type DonutSegment = {
  value: number;
  color: string;
};

type DonutChartProps = {
  segments: readonly DonutSegment[];
  total: number;
  size?: number;
  stroke?: number;
};

export function DonutChart({ segments, total, size = 150, stroke = 22 }: DonutChartProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const lengths = segments.map((segment) =>
    segment.value > 0 && total > 0 ? (segment.value / total) * circumference : 0,
  );
  const offsets = lengths.map((_, index) =>
    lengths.slice(0, index).reduce((sum, value) => sum + value, 0),
  );

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <G transform={`rotate(-90 ${center} ${center})`}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={colors.border}
            strokeWidth={stroke}
            fill="none"
          />
          {segments.map((segment, index) => {
            const length = lengths[index];
            if (length <= 0) return null;

            return (
              <Circle
                key={index}
                cx={center}
                cy={center}
                r={radius}
                stroke={segment.color}
                strokeWidth={stroke}
                fill="none"
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-offsets[index]}
              />
            );
          })}
        </G>
      </Svg>
      <View style={[styles.center, { width: size, height: size }]}>
        <Text style={styles.centerLabel}>Total</Text>
        <Text style={styles.centerValue}>Rp {formatCompactRupiah(total)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
  centerValue: {
    marginTop: 2,
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.ink,
  },
});
