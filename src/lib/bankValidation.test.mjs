// 题库完整性测试：原始 JSON 字节哈希不变、结构校验通过、异常数据被拒绝

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const modulePath = process.env.BANK_VALIDATION_MODULE;
if (!modulePath) {
  throw new Error('BANK_VALIDATION_MODULE environment variable not set');
}

const { validateQuestionBank } = await import(pathToFileURL(modulePath).href);

// 官方 A 类 2025 题库原文的 SHA-256；题库只读，任何字节变化都应让测试失败
const BANK_SHA256 = 'b095c371f29c8456f7a49ebd770a5d90827990658d401cab9bd92a032a93b147';
const bankBytes = readFileSync(new URL('../../data/question-bank-a-2025.json', import.meta.url));
const bank = JSON.parse(bankBytes.toString('utf8'));

describe('question bank integrity', () => {
  it('data/question-bank-a-2025.json bytes are unchanged', () => {
    assert.equal(createHash('sha256').update(bankBytes).digest('hex'), BANK_SHA256);
  });

  it('accepts the real bank: 683 questions, 547 single + 136 multiple', () => {
    const questions = validateQuestionBank(bank);
    assert.equal(questions.length, 683);
    assert.equal(questions.filter((q) => q.type === 'single').length, 547);
    assert.equal(questions.filter((q) => q.type === 'multiple').length, 136);
  });

  it('rejects non-array, truncated, duplicated and malformed data', () => {
    assert.throws(() => validateQuestionBank({}), /顶层不是数组/);
    assert.throws(() => validateQuestionBank(bank.slice(0, 682)), /题数不符/);
    assert.throws(() => validateQuestionBank([...bank.slice(0, 682), bank[0]]), /题号重复/);

    const missingField = structuredClone(bank);
    delete missingField[5].options;
    assert.throws(() => validateQuestionBank(missingField), /第 6 条/);

    const badAnswer = structuredClone(bank);
    badAnswer[0].answer = 'E';
    assert.throws(() => validateQuestionBank(badAnswer), /答案超出选项范围/);
  });
});
