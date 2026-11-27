// 题库加载、章节索引、抽题、判分、图解映射

import type { Question } from '../types';
import questionBankData from '../../data/question-bank-a-2025.json';

// 图解映射：题号 → 图片路径
export const QUESTION_IMAGES: Record<string, string> = {
  'MC1-0665': `${import.meta.env.BASE_URL}images/LK0944.jpg`,
};

// 加载题库（静态导入）
export function loadQuestionBank(): Question[] {
  return questionBankData as Question[];
}

// 按章节分组索引
export function indexByChapter(questions: Question[]): Map<string, Question[]> {
  const index = new Map<string, Question[]>();

  for (const q of questions) {
    if (!index.has(q.chapter)) {
      index.set(q.chapter, []);
    }
    index.get(q.chapter)!.push(q);
  }

  return index;
}

// 获取所有章节（保持原始顺序）
export function getAllChapters(questions: Question[]): string[] {
  const seen = new Set<string>();
  const chapters: string[] = [];

  for (const q of questions) {
    if (!seen.has(q.chapter)) {
      seen.add(q.chapter);
      chapters.push(q.chapter);
    }
  }

  return chapters;
}

// Fisher-Yates 洗牌算法
function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// 模拟考试抽题：32 道单选 + 8 道多选，打乱顺序，无重复
export function selectExamQuestions(questions: Question[]): Question[] {
  const singles = questions.filter(q => q.type === 'single');
  const multiples = questions.filter(q => q.type === 'multiple');

  if (singles.length < 32) {
    throw new Error(`单选题数不足：需要 32 道，实际 ${singles.length} 道`);
  }
  if (multiples.length < 8) {
    throw new Error(`多选题数不足：需要 8 道，实际 ${multiples.length} 道`);
  }

  // 洗牌后取前 N 道
  const selectedSingles = shuffle(singles).slice(0, 32);
  const selectedMultiples = shuffle(multiples).slice(0, 8);

  // 合并后再洗牌
  const allSelected = [...selectedSingles, ...selectedMultiples];
  return shuffle(allSelected);
}

// 判分：单选答案相等即对；多选必须选全且不多选
export function gradeAnswer(
  question: Question,
  userAnswer: string[] // 用户所选字母数组，如 ['A'] 或 ['A', 'C']
): boolean {
  const correctAnswer = question.answer; // 如 "A" 或 "AC"

  // 创建副本排序，避免改变调用者传入的数组
  const sortedUserAnswer = [...userAnswer].sort();

  // 将正确答案也拆成字符数组并排序以便比较
  const sortedCorrectAnswer = correctAnswer.split('').sort();

  // 比较长度和逐项内容
  if (sortedUserAnswer.length !== sortedCorrectAnswer.length) {
    return false;
  }

  for (let i = 0; i < sortedUserAnswer.length; i++) {
    if (sortedUserAnswer[i] !== sortedCorrectAnswer[i]) {
      return false;
    }
  }

  return true;
}

// 计算考试总分（40 题满分 40 分）
export function calculateExamScore(
  questions: Question[],
  answers: Record<string, string[]> // 题号 → 用户答案
): number {
  let score = 0;

  for (const q of questions) {
    const userAnswer = answers[q.id] || [];
    if (gradeAnswer(q, userAnswer)) {
      score++;
    }
  }

  return score;
}

// 判断考试是否通过（≥ 30 分）
export function isExamPassed(score: number): boolean {
  return score >= 30;
}
