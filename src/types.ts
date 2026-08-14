import type { ZodTypeAny } from 'zod';

export type FormValue = string | number | boolean | File | File[] | string[] | null | undefined;

export type FieldErrors = Record<string, string>;

export interface PipelineOptions {
  normalize?: {
    trim?: boolean;
    emptyToUndefined?: boolean;
    emptyToNull?: boolean;
  };
  coerce?: {
    numbers?: boolean;
    booleans?: boolean;
    dates?: 'string' | 'Date';
  };
  transform?: Record<string, (value: any) => any>;
  nested?: boolean;
  // Exclusions
  skipUnderscore?: boolean;
  skipAttributes?: string[];
  skipDisabled?: boolean;
  stripEmpty?: boolean;
  ignoreFields?: string[];
  shouldInclude?: (params: { fieldName: string; element: HTMLElement; rawValue: unknown }) => boolean;
  fields?: Record<string, { skip?: boolean; transform?: (v: any) => any }>;
}

export interface PipelineResult<T = any> {
  success: boolean;
  payload: T;
  errors: FieldErrors | null;
  rawValues: Record<string, any>;
}

export type SubmitAs = 'json' | 'formdata';

export interface UseFormConfig<T = any> {
  formRef: string | React.RefObject<HTMLFormElement>;
  schema?: ZodTypeAny;
  // Either submit or url+method
  submit?: (data: T | FormData) => Promise<unknown>;
  url?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  submitAs?: SubmitAs; // default: 'json'
  options?: PipelineOptions;
  onSuccess?: (data: unknown) => void;
  onError?: (error: Error | FieldErrors) => void;
  resetOnSuccess?: boolean;
  defaultValues?: Partial<T>;
}

export interface UseFormReturn<T = any> {
  handleSubmit: (e?: React.FormEvent) => Promise<void>;
  getPayload: () => T | FormData | null;
  reset: () => void;
  setFieldError: (field: keyof T, message: string) => void;
  clearErrors: () => void;
  payload: T | null;
  errors: FieldErrors | null;
  isSubmitting: boolean;
  isSuccess: boolean;
  isError: boolean;
}
