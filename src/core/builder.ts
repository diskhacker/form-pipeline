export function buildNestedObject(flat: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(flat)) {
    // skip undefined
    if (value === undefined) continue;
    set(result, key, value);
  }
  return result;
}

function set(obj: any, path: string, value: any) {
  const parts = path.split(/[.[\]]+/).filter(Boolean);
  let current = obj;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (i === parts.length - 1) {
      current[part] = value;
    } else {
      if (!(part in current) || typeof current[part] !== 'object') {
        current[part] = {};
      }
      current = current[part];
    }
  }
}
