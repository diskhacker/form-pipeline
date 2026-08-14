import { FieldErrors } from '../types';

export function discoverControls(form: HTMLFormElement): (HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement)[] {
  const elements = form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
    'input, select, textarea'
  );
  const controls: (HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement)[] = [];
  for (const el of elements) {
    if (el.disabled) continue;
    if (el instanceof HTMLInputElement) {
      if (el.type === 'submit' || el.type === 'reset' || el.type === 'button') continue;
      if (el.dataset.skip !== undefined) continue;
    } else {
      if ((el as HTMLElement).dataset.skip !== undefined) continue;
    }
    controls.push(el);
  }
  return controls;
}

export function readConstraints(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): Record<string, any> {
  if (el instanceof HTMLInputElement) {
    return {
      type: el.type,
      required: el.required,
      min: el.min ? parseFloat(el.min) : undefined,
      max: el.max ? parseFloat(el.max) : undefined,
      minLength: el.minLength,
      maxLength: el.maxLength,
      pattern: el.pattern,
      step: el.step ? parseFloat(el.step) : undefined,
      accept: el.accept,
      multiple: el.multiple,
      checked: el.checked,
      value: el.value,
      files: el.files,
      validity: el.validity,
      validationMessage: el.validationMessage,
    };
  } else if (el instanceof HTMLSelectElement) {
    return {
      type: 'select',
      required: el.required,
      multiple: el.multiple,
      value: el.value,
      selectedOptions: el.selectedOptions,
      options: el.options,
      validity: el.validity,
      validationMessage: el.validationMessage,
    };
  } else { // textarea
    return {
      type: 'textarea',
      required: el.required,
      value: el.value,
      validity: el.validity,
      validationMessage: el.validationMessage,
    };
  }
}
