import { describe, expect, it } from 'vitest';
import { normalizeSupabaseUrl } from '@/lib/env';

describe('normalizeSupabaseUrl', () => {
  it('bỏ đuôi /rest/v1/ và dấu / thừa', () => {
    expect(normalizeSupabaseUrl('https://abc.supabase.co/rest/v1/')).toBe('https://abc.supabase.co');
    expect(normalizeSupabaseUrl(' https://abc.supabase.co/ ')).toBe('https://abc.supabase.co');
    expect(normalizeSupabaseUrl('https://abc.supabase.co')).toBe('https://abc.supabase.co');
  });
});
