export function toFormData(obj: Record<string, any>, formData = new FormData(), parentKey = ''): FormData {
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = parentKey ? `${parentKey}.${key}` : key;
    if (value === null || value === undefined) continue;
    if (value instanceof File) {
      formData.append(fullKey, value);
    } else if (Array.isArray(value)) {
      for (const item of value) {
        if (item instanceof File) {
          formData.append(fullKey, item);
        } else {
          formData.append(fullKey, String(item));
        }
      }
    } else if (typeof value === 'object') {
      toFormData(value, formData, fullKey);
    } else {
      formData.append(fullKey, String(value));
    }
  }
  return formData;
}
