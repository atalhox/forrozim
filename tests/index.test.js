import { describe, test, expect } from '@jest/globals';
import soma from '../src/index.js';

describe('soma()', () => {
  test('soma dois números', () => {
    expect(soma(2, 3)).toBe(5);
  });
});
