// 数据类型定义

export interface Question {
  id: string;        // 题号，如 "MC1-0003"
  chapter: string;   // 章节，如 "1.1.1 法规依据与管理机构"
  question: string;  // 题干原文
  options: string[]; // 选项数组，顺序即 A/B/C/D
  answer: string;    // 答案字母，如 "A" 或 "AC"
  type: 'single' | 'multiple';
}

export interface ChapterProgress {
  [chapter: string]: {
    done: string[];  // 已做题号
    wrong: string[]; // 答错题号
  };
}

export type WrongList = string[];

export interface ExamSession {
  questions: Question[];
  answers: Record<string, string[]>;
  startedAt: number;
  timeLeft: number;
}

export interface QSOEntry {
  id: string;
  datetime: string;
  callsign: string;
  band: string;
  mode: string;
  rst: string;
  notes: string;
}

export interface BandEntry {
  band: string;
  name: string;
  usage: string;
  range: string;
  notes: string;
  source: string;
}
