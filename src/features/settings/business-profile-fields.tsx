import { StyleSheet, View } from 'react-native';
import { Field } from '@/components/ui/Field';
import { spacing } from '@/constants/theme';
import type { BusinessFormController } from './use-business-form';

type BusinessProfileFieldsProps = {
  controller: BusinessFormController;
  stacked?: boolean;
};

export function BusinessProfileFields({ controller, stacked = false }: BusinessProfileFieldsProps) {
  const { values, errors, setField } = controller;

  const nameField = (
    <Field
      label="Nama warung *"
      value={values.name}
      onChangeText={(value) => setField('name', value)}
      placeholder="Contoh: Warung Kopi"
      helper="Tampil di struk dan laporan"
      error={errors.name}
      autoCapitalize="words"
    />
  );

  const phoneField = (
    <Field
      label="Telepon"
      value={values.phone}
      onChangeText={(value) => setField('phone', value)}
      placeholder="08xx xxxx xxxx"
      keyboardType="phone-pad"
    />
  );

  return (
    <View style={styles.wrap}>
      {stacked ? (
        <>
          {nameField}
          {phoneField}
        </>
      ) : (
        <View style={styles.row}>
          <View style={styles.col}>{nameField}</View>
          <View style={styles.col}>{phoneField}</View>
        </View>
      )}

      <Field
        label="Alamat"
        value={values.address}
        onChangeText={(value) => setField('address', value)}
        placeholder="Nama jalan, kota"
        autoCapitalize="sentences"
      />

      <Field
        label="Footer struk"
        value={values.footer}
        onChangeText={(value) => setField('footer', value)}
        placeholder="Terima kasih sudah berbelanja."
        helper="Maks. 2 baris"
        autoCapitalize="sentences"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  col: {
    flex: 1,
    minWidth: 0,
  },
});
