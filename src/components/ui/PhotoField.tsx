import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import type { UploadImage } from '@/lib/storage';

export type ProductImage = {
  previewUri: string | null;
  upload: UploadImage | null;
  removed: boolean;
};

export function emptyProductImage(url: string | null = null): ProductImage {
  return { previewUri: url, upload: null, removed: false };
}

const MAX_BYTES = 2 * 1024 * 1024;

type PhotoFieldProps = {
  value: ProductImage;
  onChange: (next: ProductImage) => void;
};

export function PhotoField({ value, onChange }: PhotoFieldProps) {
  const [error, setError] = useState<string | null>(null);

  async function pick() {
    setError(null);

    if (Platform.OS !== 'web') {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError('Izin galeri ditolak.');
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) return;

    const asset = result.assets[0];

    if (asset.fileSize && asset.fileSize > MAX_BYTES) {
      setError('Ukuran foto maksimal 2 MB.');
      return;
    }

    const mimeType = asset.mimeType ?? null;
    if (mimeType && !/^image\/(jpeg|png)$/.test(mimeType)) {
      setError('Format harus JPG atau PNG.');
      return;
    }

    onChange({
      previewUri: asset.uri,
      upload: { uri: asset.uri, mimeType, file: asset.file ?? null },
      removed: false,
    });
  }

  return (
    <View style={styles.wrapper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value.previewUri ? 'Ganti foto' : 'Tambah foto'}
        onPress={pick}
        style={[styles.drop, value.previewUri ? styles.dropFilled : null]}
      >
        {value.previewUri ? (
          <Image source={{ uri: value.previewUri }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.empty}>
            <View style={styles.plus}>
              <Ionicons name="add" size={20} color={colors.surface} />
            </View>
            <Text style={styles.title}>Tambah foto</Text>
            <Text style={styles.hint}>Opsional · JPG / PNG, maks. 2 MB</Text>
          </View>
        )}
      </Pressable>
      {value.previewUri ? (
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={pick} style={styles.action}>
            <Ionicons name="image-outline" size={16} color={colors.primary} />
            <Text style={styles.actionLabel}>Ganti foto</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => onChange({ previewUri: null, upload: null, removed: true })}
            style={styles.action}
          >
            <Ionicons name="trash-outline" size={16} color={colors.danger} />
            <Text style={[styles.actionLabel, styles.actionDanger]}>Hapus</Text>
          </Pressable>
        </View>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
  },
  drop: {
    height: 160,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#C9B8F5',
    backgroundColor: '#F5F1FD',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  dropFilled: {
    borderStyle: 'solid',
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  empty: {
    alignItems: 'center',
    gap: 2,
  },
  plus: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.ink,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actionLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.primary,
  },
  actionDanger: {
    color: colors.danger,
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.danger,
  },
});
