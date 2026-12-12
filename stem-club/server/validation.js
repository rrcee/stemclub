import { defaults, schemas } from '../src/editor/collections.js';
const object = v => v && typeof v === 'object' && !Array.isArray(v);
const text = (v, max = 16000) => typeof v === 'string' && v.length <= max;
const photo = v => v === null || v === '' || (text(v, 1000) && (/^\/api\/editor\?photo=[a-f0-9-]{36}\.jpg$/.test(v) || /^https:\/\/[a-z0-9.-]+\.public\.blob\.vercel-storage\.com\/stem-editor\/photos\/[a-f0-9-]{36}\.jpg$/i.test(v)));
const validSlot = key => /^[a-zA-Z0-9:_./-]{1,180}$/.test(key) && !['__proto__','constructor','prototype'].includes(key);
function mapValues(map, predicate, max = 2000) {
  return object(map) && Object.keys(map).length <= max && Object.entries(map).every(([k,v]) => validSlot(k) && predicate(v));
}
export function validateDraft(draft) {
  if (!object(draft) || !mapValues(draft.text, text) || !mapValues(draft.images, photo) || !object(draft.collections)) return false;
  for (const [name, rows] of Object.entries(draft.collections)) {
    if (!Object.hasOwn(schemas, name) || !Array.isArray(rows) || rows.length > 150) return false;
    const schema = schemas[name];
    const ids = new Set();
    for (const row of rows) {
      if (!object(row) || !/^[a-zA-Z0-9-]{1,100}$/.test(String(row.id)) || ids.has(String(row.id))) return false;
      ids.add(String(row.id));
      const original = defaults[name].find(item => String(item.id) === String(row.id));
      for (const key of Object.keys(row)) {
        if (!Object.hasOwn(schema.fields, key) && !['id','icon','color'].includes(key)) return false;
      }
      if (row.icon !== undefined && !text(row.icon, 60)) return false;
      if (row.color !== undefined && !/^#[0-9a-f]{3,8}$/i.test(row.color)) return false;
      for (const [field, type] of Object.entries(schema.fields)) {
        const v = row[field];
        if (type === 'image') { if (v !== undefined && !photo(v)) return false; }
        else if (type === 'photos') { if (!Array.isArray(v) || v.length > 12 || !v.every(p => p && photo(p))) return false; }
        else if (type === 'lines') { if (!Array.isArray(v) || v.length > 100 || !v.every(s => text(s, 4000))) return false; }
        else if (v === null && field === 'date' && original?.date === null) continue;
        else if (type === 'date' && v !== '' && (!text(v,10) || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v)))) return false;
        else if (!text(v, type === 'long' ? 16000 : 500)) return false;
      }
    }
  }
  return true;
}
