import type { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * Custom validator ensuring trimmed input is not purely whitespace.
 */
export function noBlankTextValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (typeof value !== 'string') {
    return null;
  }
  if (value.length > 0 && value.trim().length === 0) {
    return { blankText: true };
  }
  return null;
}

/**
 * Custom validator ensuring trimmed text meets minimum character length.
 */
export function minTrimmedLengthValidator(minLength: number) {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = typeof control.value === 'string' ? control.value.trim() : '';
    if (value.length > 0 && value.length < minLength) {
      return { minTrimmedLength: { requiredLength: minLength, actualLength: value.length } };
    }
    return null;
  };
}
