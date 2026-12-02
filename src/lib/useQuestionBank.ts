// 题库加载 Hook：提供加载中 / 失败 / 就绪三种状态与重试

import { useCallback, useEffect, useState } from 'react';
import type { Question } from '../types';
import { getLoadedQuestionBank, loadQuestionBank } from './quiz';

export type QuestionBankState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; questions: Question[] };

export function useQuestionBank(): QuestionBankState & { retry: () => void } {
  const [state, setState] = useState<QuestionBankState>(() => {
    const cached = getLoadedQuestionBank();
    return cached ? { status: 'ready', questions: cached } : { status: 'loading' };
  });
  // 每次重试递增，触发重新加载
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (getLoadedQuestionBank()) return;

    let cancelled = false;
    loadQuestionBank().then(
      (questions) => {
        if (!cancelled) setState({ status: 'ready', questions });
      },
      (error: unknown) => {
        if (!cancelled) {
          const message = error instanceof Error ? error.message : '题库加载失败，请重试';
          setState({ status: 'error', message });
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry };
}
