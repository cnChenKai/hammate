// localStorage 读写封装（统一 hammate.* 前缀）

import type { ChapterProgress, WrongList, QSOEntry } from '../types';

// localStorage 键名常量
const KEYS = {
  PROGRESS: 'hammate.progress',
  WRONG: 'hammate.wrong',
  EXAMS: 'hammate.exams',
  QSO: 'hammate.qso',
} as const;

// 通用读取 JSON
function getJSON<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item === null) {
      return defaultValue;
    }
    return JSON.parse(item) as T;
  } catch {
    return defaultValue;
  }
}

// 通用写入 JSON
function setJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to save ${key}:`, error);
  }
}

// 章节进度

export function getChapterProgress(): ChapterProgress {
  return getJSON<ChapterProgress>(KEYS.PROGRESS, {});
}

export function saveChapterProgress(progress: ChapterProgress): void {
  setJSON(KEYS.PROGRESS, progress);
}

export function updateChapterProgress(
  chapter: string,
  questionId: string,
  isCorrect: boolean
): void {
  const progress = getChapterProgress();

  if (!progress[chapter]) {
    progress[chapter] = { done: [], wrong: [] };
  }

  // 添加到已做题目
  if (!progress[chapter].done.includes(questionId)) {
    progress[chapter].done.push(questionId);
  }

  // 答错则添加到错题列表
  if (!isCorrect) {
    if (!progress[chapter].wrong.includes(questionId)) {
      progress[chapter].wrong.push(questionId);
    }
  } else {
    // 答对则从错题列表移除
    progress[chapter].wrong = progress[chapter].wrong.filter(id => id !== questionId);
  }

  saveChapterProgress(progress);
}

// 错题本

export function getWrongList(): WrongList {
  return getJSON<WrongList>(KEYS.WRONG, []);
}

export function saveWrongList(wrongList: WrongList): void {
  setJSON(KEYS.WRONG, wrongList);
}

export function addToWrongList(questionId: string): void {
  const wrongList = getWrongList();
  if (!wrongList.includes(questionId)) {
    wrongList.push(questionId);
    saveWrongList(wrongList);
  }
}

export function removeFromWrongList(questionId: string): void {
  const wrongList = getWrongList();
  const filtered = wrongList.filter(id => id !== questionId);
  saveWrongList(filtered);
}

export function clearWrongList(): void {
  saveWrongList([]);
}

// 考试记录（成绩）

export interface ExamRecord {
  id: string;
  date: string; // ISO 时间
  score: number;
  passed: boolean;
  duration: number; // 用时秒数
}

export function getExamRecords(): ExamRecord[] {
  return getJSON<ExamRecord[]>(KEYS.EXAMS, []);
}

export function saveExamRecord(record: ExamRecord): void {
  const records = getExamRecords();
  records.push(record);
  setJSON(KEYS.EXAMS, records);
}

// 通联日志

export function getQSOEntries(): QSOEntry[] {
  return getJSON<QSOEntry[]>(KEYS.QSO, []);
}

export function saveQSOEntries(entries: QSOEntry[]): void {
  setJSON(KEYS.QSO, entries);
}

export function addQSOEntry(entry: QSOEntry): void {
  const entries = getQSOEntries();
  entries.push(entry);
  saveQSOEntries(entries);
}

export function deleteQSOEntry(id: string): void {
  const entries = getQSOEntries();
  const filtered = entries.filter(e => e.id !== id);
  saveQSOEntries(filtered);
}
