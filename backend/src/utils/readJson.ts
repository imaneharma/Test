import fs from "fs";
import path from "path";

// In-memory cache: avoid re-reading files on every request
const cache = new Map<string, unknown>();

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(__dirname, "../data");

/**
 * Reads a JSON file from the data directory with in-memory caching.
 * @param filename - Just the filename, e.g. "GetAllEdEsCpy.json"
 */
export function readJson<T = unknown>(filename: string): T {
  const filePath = path.join(DATA_DIR, filename);

  if (cache.has(filePath)) {
    return cache.get(filePath) as T;
  }

  if (!fs.existsSync(filePath)) {
    throw new Error(`Data file not found: ${filePath}`);
  }

  const raw = fs.readFileSync(filePath, "utf-8");
  const parsed = JSON.parse(raw) as T;
  cache.set(filePath, parsed);

  return parsed;
}
