import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  LICENSE_LIST,
  buildFixedExamSets,
  buildRandomExamQuestionIds,
  pickStrided,
} from '../src/data/chapters.ts';

const QUESTIONS_250 = JSON.parse(
  fs.readFileSync(new URL('../src/data/questions.json', import.meta.url), 'utf8'),
);
const QUESTIONS_600 = JSON.parse(
  fs.readFileSync(new URL('../src/data/questions_600.json', import.meta.url), 'utf8'),
);

test('pickStrided terminates without duplicates even when step shares a factor with pool length', () => {
  // gcd(2, 10) = 2: old implementation would infinite-loop when count > 5
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const picked = pickStrided(pool, 8, 0, 2);
  assert.equal(picked.length, 8);
  assert.equal(new Set(picked).size, 8);

  // Empty pool, zero count, and negative offsets must be handled safely
  assert.deepEqual(pickStrided([], 5, 0, 3), []);
  assert.deepEqual(pickStrided(pool, 0, 0, 3), []);
  assert.equal(pickStrided(pool, 50, -3, 4).length, 10);
});

test('buildRandomExamQuestionIds produces valid CSGT sets for all 9 license classes', () => {
  for (const cfg of LICENSE_LIST) {
    const bankQuestions = cfg.bank === 'oto600' ? QUESTIONS_600 : QUESTIONS_250;
    const byId = new Map(bankQuestions.map((q) => [q.id, q]));

    const ids = buildRandomExamQuestionIds(bankQuestions, cfg.code);
    assert.equal(ids.length, cfg.totalQuestions, `${cfg.code}: exact question count`);
    assert.equal(new Set(ids).size, cfg.totalQuestions, `${cfg.code}: no duplicate IDs`);

    const critCount = ids.filter((id) => byId.get(id)?.isCritical).length;
    assert.equal(critCount, 1, `${cfg.code}: random exam has exactly 1 critical question`);
  }
});

test('buildFixedExamSets produces complete non-duplicate sets for all 9 license classes', () => {
  for (const cfg of LICENSE_LIST) {
    const bankQuestions = cfg.bank === 'oto600' ? QUESTIONS_600 : QUESTIONS_250;
    const byId = new Map(bankQuestions.map((q) => [q.id, q]));

    const sets = buildFixedExamSets(bankQuestions, cfg.code);
    assert.equal(sets.length, cfg.fixedSetCount, `${cfg.code}: fixedSetCount matches`);

    for (let i = 0; i < sets.length; i++) {
      const ids = sets[i];
      assert.equal(ids.length, cfg.totalQuestions, `${cfg.code} set ${i + 1}: exact count`);
      assert.equal(new Set(ids).size, cfg.totalQuestions, `${cfg.code} set ${i + 1}: unique IDs`);
      assert.ok(
        ids.every((id) => byId.has(id)),
        `${cfg.code} set ${i + 1}: every ID exists in bank`,
      );
      const critCount = ids.filter((id) => byId.get(id)?.isCritical).length;
      assert.ok(critCount >= 1, `${cfg.code} set ${i + 1}: includes at least 1 critical question`);
    }
  }
});
