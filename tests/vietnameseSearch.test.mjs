import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { matchesVietnameseQuery, normalizeVietnamese } from '../src/utils/vietnamese.ts';

test('normalizeVietnamese strips Vietnamese diacritics and maps đ/Đ to d', () => {
  assert.equal(normalizeVietnamese('Đường sắt giao nhau'), 'duong sat giao nhau');
  assert.equal(normalizeVietnamese('Cấm đỗ xe ngày chẵn'), 'cam do xe ngay chan');
  assert.equal(normalizeVietnamese('  P.102   Cấm đi ngược chiều  '), 'p.102 cam di nguoc chieu');
});

test('matchesVietnameseQuery matches multi-token diacritic-free searches against real signs.json', () => {
  const signs = JSON.parse(readFileSync(new URL('../src/data/signs.json', import.meta.url), 'utf8'));
  const hitCam = signs.filter((s) =>
    matchesVietnameseQuery(`${s.code} ${s.name} ${s.description}`, 'cam di nguoc chieu'),
  );
  assert.ok(hitCam.length >= 1, 'Expected at least 1 match for "cam di nguoc chieu"');

  const hitDuongSat = signs.filter((s) =>
    matchesVietnameseQuery(`${s.code} ${s.name} ${s.description}`, 'duong sat'),
  );
  assert.ok(hitDuongSat.length >= 1, 'Expected at least 1 match for "duong sat"');

  const hitNone = signs.filter((s) =>
    matchesVietnameseQuery(`${s.code} ${s.name} ${s.description}`, 'khong-ton-tai-xyz'),
  );
  assert.equal(hitNone.length, 0);
});
