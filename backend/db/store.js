/**
 * JSON File Database
 * Stores all data in JSON files in the db/data/ folder.
 * No external database needed — works completely offline.
 */
import fs   from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR  = path.join(__dirname, 'data');

// Make sure data dir exists
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

// Read collection
function read(name) {
  const fp = filePath(name);
  if (!fs.existsSync(fp)) return [];
  try { return JSON.parse(fs.readFileSync(fp, 'utf8')); }
  catch { return []; }
}

// Write collection
function write(name, data) {
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2));
}

// Auto-increment ID
function nextId(collection) {
  if (!collection.length) return 1;
  return Math.max(...collection.map(i => i.id || 0)) + 1;
}

// Generic CRUD
export function getAll(name) {
  return read(name);
}

export function getById(name, id) {
  return read(name).find(i => String(i.id) === String(id)) || null;
}

export function getBy(name, field, value) {
  return read(name).filter(i => String(i[field]) === String(value));
}

export function getOneBy(name, field, value) {
  return read(name).find(i => String(i[field]) === String(value)) || null;
}

export function insert(name, item) {
  const data = read(name);
  const newItem = { ...item, id: nextId(data), createdAt: new Date().toISOString() };
  data.push(newItem);
  write(name, data);
  return newItem;
}

export function update(name, id, changes) {
  const data = read(name);
  const idx  = data.findIndex(i => String(i.id) === String(id));
  if (idx === -1) return null;
  data[idx] = { ...data[idx], ...changes, updatedAt: new Date().toISOString() };
  write(name, data);
  return data[idx];
}

export function remove(name, id) {
  const data = read(name);
  const filtered = data.filter(i => String(i.id) !== String(id));
  write(name, filtered);
  return filtered.length < data.length;
}

export function filter(name, predicate) {
  return read(name).filter(predicate);
}

export default { getAll, getById, getBy, getOneBy, insert, update, remove, filter };
