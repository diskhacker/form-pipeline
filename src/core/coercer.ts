import { PipelineOptions } from '../types';

export function coerceValue(value: any, fieldName: string, options: PipelineOptions['coerce']): any {
  if (value === undefined || value === null) return value;
  // Only coerce strings
  if (typeof value !== 'string') return value;
  if (options?.numbers) {
    const num = Number(value);
    if (!isNaN(num) && value.trim() !== '') {
      return num;
    }
  }
  if (options?.booleans) {
    if (value === 'true') return true;
    if (value === 'false') return false;
  }
  // Dates: keep as string ISO by default, or convert to Date
  if (options?.dates === 'Date') {
    const d = new Date(value);
    if (!isNaN(d.getTime())) return d;
  }
  return value;
}
