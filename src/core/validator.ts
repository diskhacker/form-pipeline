import { FieldErrors, PipelineOptions } from '../types';
import type { ZodTypeAny } from 'zod';

export function validateNative(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): string | null {
  if (el.validity && !el.validity.valid) {
    return el.validationMessage || 'Invalid value';
  }
  return null;
}

export function validateSchema(schema: ZodTypeAny | undefined, payload: any): FieldErrors | null {
  if (!schema) return null;
  const result = schema.safeParse(payload);
  if (result.success) return null;
  // Format errors
  const errors: FieldErrors = {};
  result.error.errors.forEach((err) => {
    const path = err.path.join('.');
    if (!errors[path]) errors[path] = err.message;
  });
  return errors;
}
