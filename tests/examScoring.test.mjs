import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateExamAnswers } from '../src/utils/examScoring.ts';

test('evaluateExamAnswers passes when score meets passScore and zero critical mistakes', () => {
  const qs = [
    { id: 1, correctIndex: 0, isCritical: true },
    { id: 2, correctIndex: 1, isCritical: false },
    { id: 3, correctIndex: 2, isCritical: false },
  ];
  const res = evaluateExamAnswers(qs, { 1: 0, 2: 1, 3: 0 }, 2);
  assert.deepEqual(res, {
    correctCount: 2,
    totalCount: 3,
    failedCritical: false,
    passed: true,
  });
});

test('evaluateExamAnswers fails immediately on wrong or unanswered critical question', () => {
  const qs = [
    { id: 1, correctIndex: 0, isCritical: true },
    { id: 2, correctIndex: 1, isCritical: false },
    { id: 3, correctIndex: 2, isCritical: false },
  ];
  const wrongCrit = evaluateExamAnswers(qs, { 1: 2, 2: 1, 3: 2 }, 2);
  assert.equal(wrongCrit.correctCount, 2);
  assert.equal(wrongCrit.failedCritical, true);
  assert.equal(wrongCrit.passed, false);

  const blankCrit = evaluateExamAnswers(qs, { 2: 1, 3: 2 }, 2);
  assert.equal(blankCrit.failedCritical, true);
  assert.equal(blankCrit.passed, false);
});
