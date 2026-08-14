import { FormValue } from '../types';

export function parseControl(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): FormValue {
  // Check for select
  if (el instanceof HTMLSelectElement) {
    if (el.multiple) {
      return Array.from(el.selectedOptions).map(opt => opt.value);
    } else {
      return el.value;
    }
  }
  // Textarea
  if (el instanceof HTMLTextAreaElement) {
    return el.value;
  }
  // Input
  const type = el.type;
  if (type === 'checkbox') {
    return el.checked;
  }
  if (type === 'radio') {
    if (el.checked) return el.value;
    else return undefined;
  }
  if (type === 'file') {
    const files = el.files;
    if (!files || files.length === 0) return undefined;
    if (el.multiple) {
      return Array.from(files);
    } else {
      return files[0];
    }
  }
  return el.value;
}
