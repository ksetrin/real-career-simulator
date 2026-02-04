import { describe, it, expect, beforeEach } from 'vitest';
import { z } from 'zod';
import { safeParseStorage } from './storageMigration';

class LocalStorageMock {
  private store: Record<string, string> = {};

  getItem(key: string): string | null {
    return this.store[key] !== undefined ? this.store[key] : null;
  }

  setItem(key: string, value: string): void {
    this.store[key] = String(value);
  }

  removeItem(key: string): void {
    delete this.store[key];
  }

  clear(): void {
    this.store = {};
  }
}

const mockLocalStorage = new LocalStorageMock();
global.localStorage = mockLocalStorage as unknown as Storage;

describe('storageMigration safe parsing and migration', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
  });

  describe('safeParseStorage', () => {
    const SimpleSchema = z.object({
      name: z.string(),
      count: z.number().int().nonnegative(),
    });
    const fallbackVal = { name: 'default', count: 0 };

    it('should return fallback if key does not exist', () => {
      const result = safeParseStorage('nonexistent_key', SimpleSchema, fallbackVal);
      expect(result).toEqual(fallbackVal);
      expect(mockLocalStorage.getItem('nonexistent_key')).toBeNull();
    });

    it('should successfully parse and return valid storage data matching schema', () => {
      const validData = { name: 'Oracle', count: 42 };
      mockLocalStorage.setItem('test_key', JSON.stringify(validData));

      const result = safeParseStorage('test_key', SimpleSchema, fallbackVal);
      expect(result).toEqual(validData);
      expect(mockLocalStorage.getItem('test_key')).toBe(JSON.stringify(validData));
    });

    it('should catch malformed JSON, clean up the corrupted key, and return fallback', () => {
      mockLocalStorage.setItem('corrupted_key', '{ malformed_json ');

      const result = safeParseStorage('corrupted_key', SimpleSchema, fallbackVal);
      expect(result).toEqual(fallbackVal);
      // Key should be deleted to prevent infinite crash loops
      expect(mockLocalStorage.getItem('corrupted_key')).toBeNull();
    });

    it('should catch schema validation mismatches, clean up the corrupted key, and return fallback', () => {
      const mismatchedData = { name: 'Oracle', count: -5 }; // count must be non-negative
      mockLocalStorage.setItem('invalid_schema_key', JSON.stringify(mismatchedData));

      const result = safeParseStorage('invalid_schema_key', SimpleSchema, fallbackVal);
      expect(result).toEqual(fallbackVal);
      // Key should be deleted
      expect(mockLocalStorage.getItem('invalid_schema_key')).toBeNull();
    });
  });


});
