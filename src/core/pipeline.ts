import { discoverControls, readConstraints } from './discover';
import { parseControl } from './parser';
import { normalizeValue } from './normalizer';
import { coerceValue } from './coercer';
import { validateNative, validateSchema } from './validator';
import { buildNestedObject } from './builder';
import { PipelineOptions, PipelineResult, FieldErrors } from '../types';
import type { ZodTypeAny } from 'zod';

export function runPipeline<T = any>(
  form: HTMLFormElement,
  options?: PipelineOptions,
  schema?: ZodTypeAny
): PipelineResult<T> {
  const controls = discoverControls(form);
  const flatValues: Record<string, any> = {};
  const errors: FieldErrors = {};
  let hasError = false;

  // 1. Extract raw, parse, normalize, coerce
  for (const el of controls) {
    const name = el.name;
    if (!name) continue;

    // Skip underscore (if enabled)
    if (options?.skipUnderscore !== false && name.startsWith('_')) continue;

    // Skip if in ignoreFields
    if (options?.ignoreFields?.includes(name)) continue;

    // Skip if skipAttributes present
    if (options?.skipAttributes?.some(attr => el.hasAttribute(attr))) continue;

    // Run shouldInclude if provided
    if (options?.shouldInclude) {
      const raw = parseControl(el);
      if (!options.shouldInclude({ fieldName: name, element: el, rawValue: raw })) {
        continue;
      }
    }

    // Parse
    let value = parseControl(el);

    // Normalize
    value = normalizeValue(value, options?.normalize);

    // Coerce
    value = coerceValue(value, name, options?.coerce);

    // Apply field-specific transforms
    if (options?.fields?.[name]?.transform) {
      value = options.fields[name].transform!(value);
    }

    // Apply global transform map
    if (options?.transform?.[name]) {
      value = options.transform[name](value);
    }

    // Store
    if (value !== undefined) {
      flatValues[name] = value;
    }

    // Native validation (per control)
    const nativeError = validateNative(el);
    if (nativeError) {
      errors[name] = nativeError;
      hasError = true;
    }
  }

  // 2. Build nested object
  let payload: any = options?.nested !== false ? buildNestedObject(flatValues) : flatValues;

  // 3. Zod validation (on built payload)
  const schemaErrors = validateSchema(schema, payload);
  if (schemaErrors) {
    Object.assign(errors, schemaErrors);
    hasError = true;
  }

  // 4. Strip empty (stripEmpty: true by default)
  if (options?.stripEmpty !== false) {
    payload = stripEmpty(payload);
  }

  return {
    success: !hasError,
    payload,
    errors: hasError ? errors : null,
    rawValues: flatValues,
  };
}

function stripEmpty(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(v => stripEmpty(v)).filter(v => v !== undefined && v !== null);
  }
  if (obj && typeof obj === 'object') {
    const result: any = {};
    for (const [key, value] of Object.entries(obj)) {
      const cleaned = stripEmpty(value);
      if (cleaned !== undefined && cleaned !== null) {
        result[key] = cleaned;
      }
    }
    return result;
  }
  return obj;
}
