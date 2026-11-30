'use client';

import { forwardRef } from 'react';

/** Ô nhập ngày theo quy định chung dd/mm/yyyy (không phụ thuộc ngôn ngữ trình duyệt). Tự chèn dấu "/". */
export const DateInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(
  function DateInput({ invalid, className = 'input', style, onChange, ...rest }, ref) {
    return (
      <input
        ref={ref}
        type="text"
        inputMode="numeric"
        placeholder="dd/mm/yyyy"
        maxLength={10}
        autoComplete="off"
        className={className}
        aria-invalid={invalid || undefined}
        style={{ ...(invalid ? { borderColor: 'var(--danger)', borderWidth: 2 } : {}), fontVariantNumeric: 'tabular-nums', ...style }}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 8);
          const v = digits.length > 4 ? `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}` : digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
          if (e.target.value !== v) e.target.value = v;
          onChange?.(e);
        }}
        {...rest}
      />
    );
  },
);
