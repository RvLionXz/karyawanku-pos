import { useMemo, useState } from 'react';
import { PAYMENT_METHODS } from '@/constants/payments';
import { updateBusiness } from '@/lib/repositories/businesses';
import type { Business, PaymentMethod } from '@/types/entities';

export type BusinessFormValues = {
  name: string;
  phone: string;
  address: string;
  footer: string;
  methods: PaymentMethod[];
};

export type BusinessFormErrors = {
  name?: string;
};

function toValues(business: Business): BusinessFormValues {
  const enabled = business.enabled_payment_methods ?? [];
  const methods = PAYMENT_METHODS.map((option) => option.id).filter((id) =>
    enabled.includes(id),
  );

  return {
    name: business.name,
    phone: business.phone ?? '',
    address: business.address ?? '',
    footer: business.receipt_footer ?? '',
    methods: methods.length > 0 ? methods : ['cash'],
  };
}

export function useBusinessForm(business: Business) {
  const [values, setValues] = useState<BusinessFormValues>(() => toValues(business));
  const [initial, setInitial] = useState<BusinessFormValues>(() => toValues(business));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const dirty = useMemo(
    () => JSON.stringify(values) !== JSON.stringify(initial),
    [values, initial],
  );

  const errors = useMemo<BusinessFormErrors>(() => {
    const next: BusinessFormErrors = {};
    if (!values.name.trim()) next.name = 'Nama warung wajib diisi.';
    return next;
  }, [values.name]);

  function setField<K extends keyof BusinessFormValues>(key: K, value: BusinessFormValues[K]) {
    setSaved(false);
    setValues((current) => ({ ...current, [key]: value }));
  }

  function toggleMethod(method: PaymentMethod) {
    setSaved(false);
    setValues((current) => {
      const active = current.methods.includes(method);
      if (active && current.methods.length === 1) return current;

      const next = new Set(current.methods);
      if (active) next.delete(method);
      else next.add(method);

      return {
        ...current,
        methods: PAYMENT_METHODS.map((option) => option.id).filter((id) => next.has(id)),
      };
    });
  }

  async function save() {
    if (errors.name) return;

    setSaving(true);
    setError(null);
    try {
      const updated = await updateBusiness({
        name: values.name.trim(),
        phone: values.phone.trim() || null,
        address: values.address.trim() || null,
        receipt_footer: values.footer.trim() || null,
        enabled_payment_methods: values.methods,
      });
      const next = toValues(updated);
      setValues(next);
      setInitial(next);
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal menyimpan perubahan.');
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setValues(initial);
    setError(null);
    setSaved(false);
  }

  return { values, errors, dirty, saving, error, saved, setField, toggleMethod, save, reset };
}

export type BusinessFormController = ReturnType<typeof useBusinessForm>;
