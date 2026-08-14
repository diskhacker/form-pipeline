import { useRef, useState, useCallback, useReducer } from 'react';
import { runPipeline } from '../core/pipeline';
import { toFormData } from '../core/toFormData';
import { UseFormConfig, UseFormReturn, FieldErrors, SubmitAs } from '../types';

type State<T> = {
  payload: T | null;
  errors: FieldErrors | null;
  isSubmitting: boolean;
  isSuccess: boolean;
  isError: boolean;
};

function initialState<T>(): State<T> {
  return {
    payload: null,
    errors: null,
    isSubmitting: false,
    isSuccess: false,
    isError: false,
  };
}

export function useForm<T = any>(config: UseFormConfig<T>): UseFormReturn<T> {
  const {
    formRef,
    schema,
    submit,
    url,
    method = 'POST',
    submitAs = 'json',
    options = {},
    onSuccess,
    onError,
    resetOnSuccess = false,
  } = config;

  const formElement = useRef<HTMLFormElement | null>(null);
  const [state, setState] = useState<State<T>>(initialState);

  const getFormElement = useCallback((): HTMLFormElement | null => {
    if (typeof formRef === 'string') {
      return document.querySelector(formRef) as HTMLFormElement;
    } else if (formRef && 'current' in formRef) {
      return formRef.current;
    }
    return null;
  }, [formRef]);

  const getPayload = useCallback((): T | FormData | null => {
    const form = getFormElement();
    if (!form) return null;
    const result = runPipeline(form, options, schema);
    if (!result.success) {
      setState(prev => ({ ...prev, errors: result.errors }));
      return null;
    }
    setState(prev => ({ ...prev, payload: result.payload, errors: null }));
    if (submitAs === 'formdata') {
      return toFormData(result.payload) as any;
    }
    return result.payload;
  }, [getFormElement, options, schema, submitAs]);

  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const form = getFormElement();
    if (!form) {
      if (onError) onError(new Error('Form not found'));
      return;
    }

    setState(prev => ({ ...prev, isSubmitting: true, isSuccess: false, isError: false }));

    const result = runPipeline(form, options, schema);
    if (!result.success) {
      setState(prev => ({ ...prev, isSubmitting: false, isError: true, errors: result.errors }));
      if (onError) onError(result.errors || new Error('Validation failed'));
      return;
    }

    let payloadToSend: any = result.payload;
    if (submitAs === 'formdata') {
      payloadToSend = toFormData(result.payload);
    }

    // If we have a submit function, use it
    if (submit) {
      try {
        const data = await submit(payloadToSend);
        setState(prev => ({ ...prev, isSubmitting: false, isSuccess: true, payload: result.payload }));
        if (onSuccess) onSuccess(data);
        if (resetOnSuccess) {
          // Reset form native fields? We'll just clear errors.
          setState(prev => ({ ...prev, errors: null }));
        }
      } catch (err) {
        setState(prev => ({ ...prev, isSubmitting: false, isError: true }));
        if (onError) onError(err as Error);
      }
    } else if (url) {
      // Auto fetch
      try {
        const fetchOptions: RequestInit = { method, body: payloadToSend };
        if (submitAs === 'json' && !(payloadToSend instanceof FormData)) {
          fetchOptions.headers = { 'Content-Type': 'application/json' };
          fetchOptions.body = JSON.stringify(payloadToSend);
        } else {
          fetchOptions.body = payloadToSend;
        }
        const res = await fetch(url, fetchOptions);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setState(prev => ({ ...prev, isSubmitting: false, isSuccess: true, payload: result.payload }));
        if (onSuccess) onSuccess(data);
        if (resetOnSuccess) {
          setState(prev => ({ ...prev, errors: null }));
        }
      } catch (err) {
        setState(prev => ({ ...prev, isSubmitting: false, isError: true }));
        if (onError) onError(err as Error);
      }
    } else {
      // No submit function and no URL – just return payload
      setState(prev => ({ ...prev, isSubmitting: false, payload: result.payload }));
    }
  }, [getFormElement, options, schema, submit, url, method, submitAs, onSuccess, onError, resetOnSuccess]);

  const reset = useCallback(() => {
    setState(initialState);
    // Optionally clear form fields? We'll not touch DOM to keep it uncontrolled.
  }, []);

  const setFieldError = useCallback((field: keyof T, message: string) => {
    setState(prev => ({ ...prev, errors: { ...(prev.errors || {}), [field as string]: message } }));
  }, []);

  const clearErrors = useCallback(() => {
    setState(prev => ({ ...prev, errors: null }));
  }, []);

  return {
    handleSubmit,
    getPayload,
    reset,
    setFieldError,
    clearErrors,
    payload: state.payload,
    errors: state.errors,
    isSubmitting: state.isSubmitting,
    isSuccess: state.isSuccess,
    isError: state.isError,
  };
}
