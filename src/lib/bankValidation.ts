// 题库数据完整性校验（纯函数，不依赖浏览器或 Vite，便于单元测试）
// 只做结构与数量检查，不修改题库内容。

import type { Question } from '../types';

// A 类 2025 题库的固定规模（与官方题库一致）
export const EXPECTED_TOTAL = 683;
export const EXPECTED_SINGLE = 547;
export const EXPECTED_MULTIPLE = 136;

const OPTION_LETTERS = 'ABCDEFGHIJ';

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function isQuestionShape(item: unknown): item is Question {
  if (typeof item !== 'object' || item === null) return false;
  const q = item as Record<string, unknown>;
  return (
    isNonEmptyString(q.id) &&
    isNonEmptyString(q.chapter) &&
    isNonEmptyString(q.question) &&
    Array.isArray(q.options) &&
    q.options.length >= 2 &&
    q.options.length <= OPTION_LETTERS.length &&
    q.options.every((o) => typeof o === 'string') &&
    isNonEmptyString(q.answer) &&
    (q.type === 'single' || q.type === 'multiple')
  );
}

// 校验通过返回题目数组；否则抛出带中文说明的错误
export function validateQuestionBank(data: unknown): Question[] {
  if (!Array.isArray(data)) {
    throw new Error('题库格式错误：顶层不是数组');
  }

  const ids = new Set<string>();
  let single = 0;
  let multiple = 0;

  data.forEach((item: unknown, index: number) => {
    if (!isQuestionShape(item)) {
      throw new Error(`题库第 ${index + 1} 条字段缺失或类型错误`);
    }
    if (ids.has(item.id)) {
      throw new Error(`题库题号重复：${item.id}`);
    }
    ids.add(item.id);

    // 答案字母必须落在选项范围内且不重复
    const validLetters = OPTION_LETTERS.slice(0, item.options.length);
    const letters = item.answer.split('');
    const lettersValid =
      letters.every((l) => validLetters.includes(l)) && new Set(letters).size === letters.length;
    if (!lettersValid) {
      throw new Error(`题目 ${item.id} 的答案超出选项范围`);
    }

    if (item.type === 'single') {
      if (letters.length !== 1) throw new Error(`单选题 ${item.id} 的答案不是单个选项`);
      single++;
    } else {
      if (letters.length < 2) throw new Error(`多选题 ${item.id} 的答案少于两个选项`);
      multiple++;
    }
  });

  if (data.length !== EXPECTED_TOTAL || single !== EXPECTED_SINGLE || multiple !== EXPECTED_MULTIPLE) {
    throw new Error(
      `题库题数不符：共 ${data.length} 题（单选 ${single}、多选 ${multiple}），` +
        `应为 ${EXPECTED_TOTAL} 题（单选 ${EXPECTED_SINGLE}、多选 ${EXPECTED_MULTIPLE}）`
    );
  }

  return data as Question[];
}
