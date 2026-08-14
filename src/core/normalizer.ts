import { PipelineOptions } from '../types';

export function normalizeValue(value: any, options: PipelineOptions['normalize']): any {
  if (typeof value === 'string') {
    let v = value;
    if (options?.trim) v = v.trim();
    if (options?.emptyToUndefined && v === '') return undefined;
    if (options?.emptyToNull && v === '') return null;
    return v;
  }
  return value;
}
