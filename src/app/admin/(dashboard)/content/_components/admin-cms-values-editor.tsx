'use client';

import { Plus, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { CmsDraftFormState } from '@/types/admin-cms';
import { cn } from '@/utils';

interface AdminCmsValuesEditorProps {
  form: CmsDraftFormState;
  errorMessage?: string;
  onChangeForm: (next: CmsDraftFormState) => void;
  className?: string;
}

/** Dynamic list editor for the `about.values` core brand values CMS entry. */
export function AdminCmsValuesEditor({
  form,
  errorMessage,
  onChangeForm,
  className,
}: AdminCmsValuesEditorProps) {
  return (
    <div className={cn('admin-cms-list-editor', className)}>
      <div className="admin-cms-list-head">
        <h4 className="admin-cms-list-title">Daftar Nilai Utama</h4>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() =>
            onChangeForm({
              ...form,
              valuesItems: [...form.valuesItems, ''],
            })
          }
        >
          <Plus size={15} aria-hidden="true" />
          <span>Tambah Nilai</span>
        </Button>
      </div>

      {form.valuesItems.length === 0 ? (
        <p className="admin-cms-list-empty">
          Belum ada nilai utama. Klik &ldquo;Tambah Nilai&rdquo; untuk
          menambahkan.
        </p>
      ) : (
        <div className="admin-cms-values-list">
          {form.valuesItems.map((val, idx) => (
            <div key={idx} className="admin-cms-value-row">
              <Input
                aria-label={`Nilai ke-${idx + 1}`}
                placeholder={`Nilai #${idx + 1}`}
                value={val}
                onChange={(e) => {
                  const next = [...form.valuesItems];
                  next[idx] = e.target.value;
                  onChangeForm({ ...form, valuesItems: next });
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Hapus nilai ke-${idx + 1}`}
                className="admin-cms-value-remove"
                onClick={() => {
                  const next = form.valuesItems.filter((_, i) => i !== idx);
                  onChangeForm({ ...form, valuesItems: next });
                }}
              >
                <Trash2 size={16} aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {errorMessage ? (
        <p className="ui-field-error" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
