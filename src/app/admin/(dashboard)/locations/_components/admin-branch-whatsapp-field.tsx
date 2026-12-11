'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { ADMIN_CATALOG_COPY } from '@/constants/admin-catalog.constant';
import { cn } from '@/utils';

interface AdminBranchWhatsappFieldProps {
  branchId: string;
  whatsappNumber: string;
  whatsappChanged: boolean;
  confirmWhatsappChange: boolean;
  whatsappError?: string;
  confirmError?: string;
  onWhatsappChange: (value: string) => void;
  onConfirmChange: (checked: boolean) => void;
  className?: string;
}

/** WhatsApp number field with conditional re-verification confirmation on change. */
export function AdminBranchWhatsappField({
  branchId,
  whatsappNumber,
  whatsappChanged,
  confirmWhatsappChange,
  whatsappError,
  confirmError,
  onWhatsappChange,
  onConfirmChange,
  className,
}: AdminBranchWhatsappFieldProps) {
  return (
    <div className={cn('admin-loc-wa-field', className)}>
      <FormField
        id={`branch-wa-${branchId}`}
        label="Nomor WhatsApp Cabang"
        required
        error={whatsappError}
      >
        {(fieldProps) => (
          <Input
            {...fieldProps}
            inputMode="tel"
            placeholder="6281703384308"
            value={whatsappNumber}
            onChange={(event) => onWhatsappChange(event.target.value)}
          />
        )}
      </FormField>

      {whatsappChanged ? (
        <div className="admin-loc-confirm-strip">
          <Checkbox
            checked={confirmWhatsappChange}
            onChange={(event) => onConfirmChange(event.target.checked)}
            label={ADMIN_CATALOG_COPY.LOCATIONS.WA_REVERIFY_LABEL}
          />
          {confirmError ? (
            <p className="admin-field-error" role="alert">
              {confirmError}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
