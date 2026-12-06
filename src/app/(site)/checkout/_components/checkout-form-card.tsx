'use client';

import type { FormEventHandler } from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';

import { Card } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  CHECKOUT_COPY,
  CHECKOUT_LIMITS,
  CHECKOUT_TIME_SLOTS,
} from '@/constants/checkout.constant';
import type { CheckoutFormValues } from '@/types/checkout';
import { cn } from '@/utils';

import { CheckoutConsentFooter } from './checkout-consent-footer';

interface CheckoutFormCardProps {
  register: UseFormRegister<CheckoutFormValues>;
  errors: FieldErrors<CheckoutFormValues>;
  selectedMethod: 'delivery' | 'pickup';
  allowDelivery: boolean;
  allowPickup: boolean;
  todayIso: string;
  maxDateIso: string;
  branchCode: string | null | undefined;
  hasReviewedQuote: boolean;
  isBusy: boolean;
  disabled: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
  className?: string;
}

export function CheckoutFormCard({
  register,
  errors,
  selectedMethod,
  allowDelivery,
  allowPickup,
  todayIso,
  maxDateIso,
  branchCode,
  hasReviewedQuote,
  isBusy,
  disabled,
  onSubmit,
  className,
}: CheckoutFormCardProps) {
  return (
    <Card className={cn('checkout-form-card', className)}>
      <div className="checkout-card-header">
        <h2 className="checkout-section-title">
          {CHECKOUT_COPY.FORM_SECTION_TITLE}
        </h2>
        <p className="checkout-section-desc">
          {CHECKOUT_COPY.FORM_SECTION_DESC}
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="checkout-form">
        <div className="checkout-form-row-2">
          <FormField
            id="checkout-customer-name"
            label={CHECKOUT_COPY.FIELD_CUSTOMER_NAME_LABEL}
            error={errors.customerName?.message}
            required
          >
            {(fieldProps) => (
              <Input
                {...fieldProps}
                {...register('customerName')}
                type="text"
                autoComplete="off"
                maxLength={CHECKOUT_LIMITS.MAX_CUSTOMER_NAME_LENGTH}
                placeholder={CHECKOUT_COPY.FIELD_CUSTOMER_NAME_PLACEHOLDER}
              />
            )}
          </FormField>

          <FormField
            id="checkout-method"
            label={CHECKOUT_COPY.FIELD_METHOD_LABEL}
            error={errors.method?.message}
            required
          >
            {(fieldProps) => (
              <Select {...fieldProps} {...register('method')}>
                {allowDelivery ? (
                  <option value="delivery">
                    {CHECKOUT_COPY.METHOD_DELIVERY_LABEL}
                  </option>
                ) : null}
                {allowPickup ? (
                  <option value="pickup">
                    {CHECKOUT_COPY.METHOD_PICKUP_LABEL}
                  </option>
                ) : null}
              </Select>
            )}
          </FormField>
        </div>

        <div className="checkout-form-row-2">
          <FormField
            id="checkout-requested-date"
            label={CHECKOUT_COPY.FIELD_DATE_LABEL}
            error={errors.requestedDate?.message}
            required
          >
            {(fieldProps) => (
              <DatePicker
                {...fieldProps}
                {...register('requestedDate')}
                min={todayIso}
                max={maxDateIso}
              />
            )}
          </FormField>

          <FormField
            id="checkout-time-window"
            label={CHECKOUT_COPY.FIELD_TIME_WINDOW_LABEL}
            error={errors.requestedTimeWindow?.message}
          >
            {(fieldProps) => (
              <Select {...fieldProps} {...register('requestedTimeWindow')}>
                <option value="">
                  {CHECKOUT_COPY.FIELD_TIME_WINDOW_PLACEHOLDER}
                </option>
                {CHECKOUT_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
        </div>

        {selectedMethod === 'delivery' ? (
          <FormField
            id="checkout-address"
            label={CHECKOUT_COPY.FIELD_ADDRESS_LABEL}
            error={errors.address?.message}
            required
          >
            {(fieldProps) => (
              <Textarea
                {...fieldProps}
                {...register('address')}
                rows={3}
                className="checkout-textarea--address"
                maxLength={CHECKOUT_LIMITS.MAX_ADDRESS_LENGTH}
                placeholder={CHECKOUT_COPY.FIELD_ADDRESS_PLACEHOLDER}
              />
            )}
          </FormField>
        ) : null}

        <FormField
          id="checkout-note"
          label={CHECKOUT_COPY.FIELD_NOTE_LABEL}
          error={errors.note?.message}
        >
          {(fieldProps) => (
            <Textarea
              {...fieldProps}
              {...register('note')}
              rows={2}
              className="checkout-textarea--note"
              maxLength={CHECKOUT_LIMITS.MAX_NOTE_LENGTH}
              placeholder={CHECKOUT_COPY.FIELD_NOTE_PLACEHOLDER}
            />
          )}
        </FormField>

        <CheckoutConsentFooter
          consentRegistration={register('acknowledgedManualConfirmation')}
          consentError={errors.acknowledgedManualConfirmation?.message}
          branchCode={branchCode}
          hasReviewedQuote={hasReviewedQuote}
          isBusy={isBusy}
          disabled={disabled}
        />
      </form>
    </Card>
  );
}
