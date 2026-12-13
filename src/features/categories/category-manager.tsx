import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FormMessage } from '@/components/ui/FormMessage';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { countByCategory } from '@/features/products/catalog';
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from '@/lib/repositories/categories';
import type { Category, Product } from '@/types/entities';

type CategoryManagerProps = {
  categories: Category[];
  products: Product[];
  onChanged: () => Promise<void> | void;
};

function friendlyError(cause: unknown): string {
  const message = cause instanceof Error ? cause.message : 'Terjadi kesalahan.';
  if (message.includes('duplicate key') || message.includes('unique')) {
    return 'Nama kategori sudah ada.';
  }
  return message;
}

export function CategoryManager({ categories, products, onChanged }: CategoryManagerProps) {
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleAdd() {
    if (!name.trim()) {
      setAddError('Nama kategori wajib diisi.');
      return;
    }

    setAdding(true);
    setAddError(null);
    try {
      await createCategory(name);
      setName('');
      await onChanged();
    } catch (cause) {
      setAddError(friendlyError(cause));
    } finally {
      setAdding(false);
    }
  }

  function startEdit(category: Category) {
    setEditingId(category.id);
    setEditName(category.name);
    setRowError(null);
  }

  async function saveEdit(category: Category) {
    if (!editName.trim()) {
      setRowError('Nama kategori wajib diisi.');
      return;
    }

    setSavingEdit(true);
    setRowError(null);
    try {
      await updateCategory(category.id, editName);
      setEditingId(null);
      await onChanged();
    } catch (cause) {
      setRowError(friendlyError(cause));
    } finally {
      setSavingEdit(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteCategory(deleteTarget.id);
      setDeleteTarget(null);
      await onChanged();
    } catch (cause) {
      setDeleteError(friendlyError(cause));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.addRow}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Nama kategori baru"
          placeholderTextColor={colors.muted}
          style={styles.input}
          returnKeyType="done"
          onSubmitEditing={() => void handleAdd()}
        />
        <Button label="Tambah" onPress={handleAdd} loading={adding} />
      </View>
      {addError ? <FormMessage tone="error">{addError}</FormMessage> : null}
      {rowError ? <FormMessage tone="error">{rowError}</FormMessage> : null}

      <View style={styles.list}>
        {categories.length === 0 ? (
          <Text style={styles.empty}>Belum ada kategori.</Text>
        ) : (
          categories.map((category) => {
            const editing = editingId === category.id;

            return (
              <View key={category.id} style={styles.row}>
                <View style={styles.rowText}>
                  {editing ? (
                    <TextInput
                      value={editName}
                      onChangeText={setEditName}
                      autoFocus
                      style={styles.editInput}
                      placeholder="Nama kategori"
                      placeholderTextColor={colors.muted}
                    />
                  ) : (
                    <>
                      <Text style={styles.name}>{category.name}</Text>
                      <Text style={styles.count}>
                        {countByCategory(products, category.id)} produk
                      </Text>
                    </>
                  )}
                </View>
                <View style={styles.rowActions}>
                  {editing ? (
                    <>
                      <Pressable
                        accessibilityRole="button"
                        disabled={savingEdit}
                        onPress={() => void saveEdit(category)}
                      >
                        <Text style={styles.linkPrimary}>Simpan</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => setEditingId(null)}
                      >
                        <Text style={styles.linkMuted}>Batal</Text>
                      </Pressable>
                    </>
                  ) : (
                    <>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => startEdit(category)}
                      >
                        <Text style={styles.linkPrimary}>Ubah</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                          setDeleteError(null);
                          setDeleteTarget(category);
                        }}
                      >
                        <Text style={styles.linkDanger}>Hapus</Text>
                      </Pressable>
                    </>
                  )}
                </View>
              </View>
            );
          })
        )}
      </View>

      <Dialog
        visible={deleteTarget !== null}
        title="Hapus kategori?"
        maxWidth={420}
        dismissable={!deleting}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        footer={
          <>
            <View style={styles.footerItem}>
              <Button
                label="Batal"
                variant="secondary"
                fullWidth
                disabled={deleting}
                onPress={() => setDeleteTarget(null)}
              />
            </View>
            <View style={styles.footerItem}>
              <Button
                label="Hapus kategori"
                variant="danger"
                fullWidth
                loading={deleting}
                onPress={() => void confirmDelete()}
              />
            </View>
          </>
        }
      >
        <Text style={styles.confirmText}>
          {deleteTarget
            ? `"${deleteTarget.name}" akan dihapus. ${countByCategory(
                products,
                deleteTarget.id,
              )} produk menjadi Tanpa kategori.`
            : ''}
        </Text>
        {deleteError ? <FormMessage tone="error">{deleteError}</FormMessage> : null}
      </Dialog>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.lg,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.ink,
  },
  list: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  count: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  editInput: {
    minHeight: 40,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingHorizontal: spacing.sm,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.ink,
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  linkPrimary: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
  linkMuted: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  linkDanger: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.danger,
  },
  empty: {
    paddingVertical: spacing.lg,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  confirmText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink,
    marginBottom: spacing.md,
  },
  footerItem: {
    flex: 1,
  },
});
