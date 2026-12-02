// 模拟考试页面：40 题、40 分钟倒计时、判分与回顾

import { useState, useEffect, useRef } from 'react';
import type { Question } from '../types';
import { selectExamQuestions, calculateExamScore, isExamPassed } from '../lib/quiz';
import { useQuestionBank } from '../lib/useQuestionBank';
import BankStatus from '../components/BankStatus';
import { saveExamRecord } from '../lib/storage';
import { QUESTION_IMAGES } from '../lib/quiz';
import { createCountdown } from '../lib/countdown';

type ExamState = 'idle' | 'inProgress' | 'review';

interface ExamResult {
  score: number;
  passed: boolean;
  duration: number; // 用时秒数
}

const EXAM_DURATION = 40 * 60; // 40 分钟 = 2400 秒

export default function ExamPage() {
  // 题库（异步加载）
  const bank = useQuestionBank();

  // 考试状态
  const [state, setState] = useState<ExamState>('idle');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION);
  const [examResult, setExamResult] = useState<ExamResult | null>(null);

  // Refs 保存最新状态（供超时回调使用）
  const questionsRef = useRef<Question[]>([]);
  const answersRef = useRef<Record<string, string[]>>({});
  const startTimeRef = useRef<number>(0);
  const submittedRef = useRef<boolean>(false);

  // 计时器清理函数引用
  const cleanupTimerRef = useRef<(() => void) | null>(null);

  // 清理计时器
  const clearTimer = () => {
    if (cleanupTimerRef.current) {
      cleanupTimerRef.current();
      cleanupTimerRef.current = null;
    }
  };

  // 组件卸载时清理计时器
  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, []);

  // 统一的交卷逻辑（幂等，读取最新 ref）
  const finishExam = () => {
    // 防止重复提交
    if (submittedRef.current) {
      return;
    }
    submittedRef.current = true;

    // 清理计时器
    clearTimer();

    // 读取最新状态
    const currentQuestions = questionsRef.current;
    const currentAnswers = answersRef.current;
    const currentStartTime = startTimeRef.current;

    // 计算结果
    const duration = Math.floor((Date.now() - currentStartTime) / 1000);
    const score = calculateExamScore(currentQuestions, currentAnswers);
    const passed = isExamPassed(score);

    const result = { score, passed, duration };

    // 保存考试记录
    saveExamRecord({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      score,
      passed,
      duration,
    });

    // 更新 UI 状态
    setExamResult(result);
    setState('review');
    setTimeLeft(0);
  };

  // 开始考试
  const startExam = () => {
    // 题库未就绪时不允许开考
    if (bank.status !== 'ready') return;
    const examQuestions = selectExamQuestions(bank.questions);
    const now = Date.now();

    // 同步更新 refs
    questionsRef.current = examQuestions;
    answersRef.current = {};
    startTimeRef.current = now;
    submittedRef.current = false;

    // 更新 UI 状态
    setQuestions(examQuestions);
    setCurrentIndex(0);
    setAnswers({});
    setTimeLeft(EXAM_DURATION);
    setExamResult(null);
    setState('inProgress');

    // 启动倒计时
    clearTimer();
    cleanupTimerRef.current = createCountdown(
      EXAM_DURATION,
      {
        onTick: (remaining) => setTimeLeft(remaining),
        onExpire: () => finishExam(),
      }
    );
  };

  // 手动交卷
  const submitExam = () => {
    finishExam();
  };

  // 重新开始
  const restart = () => {
    clearTimer();
    submittedRef.current = false;
    questionsRef.current = [];
    answersRef.current = {};
    startTimeRef.current = 0;
    setState('idle');
    setQuestions([]);
    setCurrentIndex(0);
    setAnswers({});
    setTimeLeft(EXAM_DURATION);
    setExamResult(null);
  };

  // 选择答案（不提交单题，只记录答案）
  const handleSelectAnswer = (questionId: string, selectedOptions: string[]) => {
    // 同步更新 ref
    const newAnswers = {
      ...answersRef.current,
      [questionId]: selectedOptions,
    };
    answersRef.current = newAnswers;

    // 更新 UI 状态
    setAnswers(newAnswers);
  };

  // 上一题
  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // 下一题
  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  // 格式化时间（MM:SS）
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 格式化用时（X 分 Y 秒）
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} 分 ${secs} 秒`;
  };

  // 渲染：待开始
  if (state === 'idle') {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">模拟考试</h1>
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 space-y-4">
          <h2 className="text-xl font-semibold text-blue-900">考试说明</h2>
          <ul className="text-gray-700 space-y-2 list-disc list-inside">
            <li>题目数量：40 题（32 单选 + 8 多选）</li>
            <li>考试时间：40 分钟</li>
            <li>及格标准：答对 ≥ 30 题</li>
            <li>判分规则：单选答对得 1 分；多选必须选全且不多选才得 1 分</li>
            <li>时间到自动交卷</li>
          </ul>
          {bank.status === 'error' ? (
            <BankStatus status="error" message={bank.message} onRetry={bank.retry} />
          ) : (
            <button
              onClick={startExam}
              disabled={bank.status !== 'ready'}
              className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg font-medium
                         hover:bg-blue-700 transition-colors
                         disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {bank.status === 'ready' ? '开始考试' : '题库加载中…'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // 渲染：考试中
  if (state === 'inProgress') {
    const currentQuestion = questions[currentIndex];
    const userAnswer = answers[currentQuestion.id] || [];

    return (
      <div className="flex flex-col h-screen">
        {/* 顶部状态栏 */}
        <div className="bg-gray-900 text-white p-4 flex items-center justify-between">
          <div className="text-sm">
            <span className="font-medium">题目：</span>
            {currentIndex + 1} / {questions.length}
          </div>
          <div className={`text-lg font-bold ${timeLeft < 300 ? 'text-red-400' : ''}`}>
            剩余时间：{formatTime(timeLeft)}
          </div>
        </div>

        {/* 题目内容 */}
        <div className="flex-1 overflow-y-auto p-4">
          <ExamQuestionCard
            question={currentQuestion}
            selectedOptions={userAnswer}
            onSelectOptions={(options) => handleSelectAnswer(currentQuestion.id, options)}
          />
        </div>

        {/* 底部导航栏 */}
        <div className="bg-white border-t-2 border-gray-200 p-4">
          <div className="flex gap-2">
            <button
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="flex-1 py-3 px-4 bg-gray-200 text-gray-900 rounded-lg font-medium
                         hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400
                         disabled:cursor-not-allowed transition-colors"
            >
              上一题
            </button>
            {currentIndex < questions.length - 1 ? (
              <button
                onClick={handleNext}
                className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg font-medium
                           hover:bg-blue-700 transition-colors"
              >
                下一题
              </button>
            ) : (
              <button
                onClick={submitExam}
                className="flex-1 py-3 px-4 bg-green-600 text-white rounded-lg font-medium
                           hover:bg-green-700 transition-colors"
              >
                交卷
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 渲染：回顾模式
  if (state === 'review' && examResult) {
    const currentQuestion = questions[currentIndex];
    const userAnswer = answers[currentQuestion.id] || [];
    const correctAnswer = currentQuestion.answer.split('');
    const isCorrect = [...userAnswer].sort().join('') === correctAnswer.sort().join('');

    return (
      <div className="flex flex-col h-screen">
        {/* 顶部成绩栏 */}
        <div className={`p-6 ${examResult.passed ? 'bg-green-50' : 'bg-red-50'}`}>
          <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">
              {examResult.passed ? '✓ 考试通过' : '✗ 未通过考试'}
            </h1>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold text-gray-900">{examResult.score}</div>
                <div className="text-sm text-gray-600">得分</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-gray-900">{questions.length}</div>
                <div className="text-sm text-gray-600">总题数</div>
              </div>
              <div>
                <div className="text-lg font-bold text-gray-900">{formatDuration(examResult.duration)}</div>
                <div className="text-sm text-gray-600">用时</div>
              </div>
            </div>
          </div>
        </div>

        {/* 题目回顾内容 */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-2xl mx-auto">
            <div className="mb-4 text-sm text-gray-600">
              题目 {currentIndex + 1} / {questions.length}
            </div>
            <ExamReviewQuestionCard
              question={currentQuestion}
              userAnswer={userAnswer}
              isCorrect={isCorrect}
            />
          </div>
        </div>

        {/* 底部导航栏 */}
        <div className="bg-white border-t-2 border-gray-200 p-4">
          <div className="max-w-2xl mx-auto space-y-2">
            <div className="flex gap-2">
              <button
                onClick={handlePrevious}
                disabled={currentIndex === 0}
                className="flex-1 py-3 px-4 bg-gray-200 text-gray-900 rounded-lg font-medium
                           hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400
                           disabled:cursor-not-allowed transition-colors"
              >
                上一题
              </button>
              <button
                onClick={handleNext}
                disabled={currentIndex === questions.length - 1}
                className="flex-1 py-3 px-4 bg-gray-200 text-gray-900 rounded-lg font-medium
                           hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400
                           disabled:cursor-not-allowed transition-colors"
              >
                下一题
              </button>
            </div>
            <button
              onClick={restart}
              className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg font-medium
                         hover:bg-blue-700 transition-colors"
            >
              重新考试
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

// 考试答题卡片（不显示正确答案）
interface ExamQuestionCardProps {
  question: Question;
  selectedOptions: string[];
  onSelectOptions: (options: string[]) => void;
}

function ExamQuestionCard({ question, selectedOptions, onSelectOptions }: ExamQuestionCardProps) {
  const isSingleChoice = question.type === 'single';
  const imagePath = QUESTION_IMAGES[question.id];

  const handleOptionClick = (optionLetter: string) => {
    if (isSingleChoice) {
      onSelectOptions([optionLetter]);
    } else {
      onSelectOptions(
        selectedOptions.includes(optionLetter)
          ? selectedOptions.filter(o => o !== optionLetter)
          : [...selectedOptions, optionLetter]
      );
    }
  };

  const getOptionLetter = (index: number): string => {
    return String.fromCharCode(65 + index);
  };

  const getOptionClassName = (letter: string): string => {
    const baseClass = 'w-full text-left p-4 rounded-lg border-2 transition-colors';
    if (selectedOptions.includes(letter)) {
      return `${baseClass} bg-blue-50 border-blue-500 text-blue-900`;
    }
    return `${baseClass} border-gray-300 hover:border-blue-400 hover:bg-blue-50`;
  };

  return (
    <div className="space-y-4">
      {/* 题号与类型 */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">{question.id}</span>
        <span className={`text-xs px-2 py-1 rounded ${
          isSingleChoice ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
        }`}>
          {isSingleChoice ? '单选题' : '多选题'}
        </span>
      </div>

      {/* 题干 */}
      <div className="text-lg font-medium text-gray-900 leading-relaxed">
        {question.question}
      </div>

      {/* 图解（如果有） */}
      {imagePath && (
        <div className="my-4">
          <img
            src={imagePath}
            alt={`题目 ${question.id} 图解`}
            className="w-full max-w-md mx-auto rounded-lg shadow-md"
          />
        </div>
      )}

      {/* 多选题提示 */}
      {!isSingleChoice && (
        <div className="text-sm text-purple-600 bg-purple-50 p-2 rounded">
          多选题需选全才得分
        </div>
      )}

      {/* 选项列表 */}
      <div className="space-y-2">
        {question.options.map((option, index) => {
          const letter = getOptionLetter(index);
          return (
            <button
              key={letter}
              onClick={() => handleOptionClick(letter)}
              className={getOptionClassName(letter)}
            >
              <div className="flex items-start">
                <span className="font-bold mr-2">{letter}.</span>
                <span className="flex-1">{option}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 答题状态提示 */}
      <div className="text-sm text-gray-500">
        {selectedOptions.length > 0 ? (
          <span>已选：{selectedOptions.sort().join(', ')}</span>
        ) : (
          <span>请选择答案</span>
        )}
      </div>
    </div>
  );
}

// 考试回顾卡片（显示正确答案与对错）
interface ExamReviewQuestionCardProps {
  question: Question;
  userAnswer: string[];
  isCorrect: boolean;
}

function ExamReviewQuestionCard({ question, userAnswer, isCorrect }: ExamReviewQuestionCardProps) {
  const imagePath = QUESTION_IMAGES[question.id];
  const correctAnswer = question.answer.split('');

  const getOptionLetter = (index: number): string => {
    return String.fromCharCode(65 + index);
  };

  const isCorrectOption = (letter: string): boolean => {
    return correctAnswer.includes(letter);
  };

  const isUserSelectedOption = (letter: string): boolean => {
    return userAnswer.includes(letter);
  };

  const getOptionClassName = (letter: string): string => {
    const baseClass = 'w-full text-left p-4 rounded-lg border-2';

    if (isCorrectOption(letter)) {
      return `${baseClass} bg-green-50 border-green-500 text-green-900`;
    }
    if (isUserSelectedOption(letter) && !isCorrectOption(letter)) {
      return `${baseClass} bg-red-50 border-red-500 text-red-900`;
    }
    return `${baseClass} border-gray-200 text-gray-500`;
  };

  return (
    <div className="space-y-4">
      {/* 题号与类型 */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">{question.id}</span>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded ${
            question.type === 'single' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
          }`}>
            {question.type === 'single' ? '单选题' : '多选题'}
          </span>
          <span className={`text-xs px-2 py-1 rounded font-medium ${
            isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {isCorrect ? '✓ 正确' : '✗ 错误'}
          </span>
        </div>
      </div>

      {/* 题干 */}
      <div className="text-lg font-medium text-gray-900 leading-relaxed">
        {question.question}
      </div>

      {/* 图解（如果有） */}
      {imagePath && (
        <div className="my-4">
          <img
            src={imagePath}
            alt={`题目 ${question.id} 图解`}
            className="w-full max-w-md mx-auto rounded-lg shadow-md"
          />
        </div>
      )}

      {/* 选项列表 */}
      <div className="space-y-2">
        {question.options.map((option, index) => {
          const letter = getOptionLetter(index);
          return (
            <div key={letter} className={getOptionClassName(letter)}>
              <div className="flex items-start">
                <span className="font-bold mr-2">{letter}.</span>
                <span className="flex-1">{option}</span>
                {isCorrectOption(letter) && (
                  <span className="ml-2 text-green-600 font-bold">✓</span>
                )}
                {isUserSelectedOption(letter) && !isCorrectOption(letter) && (
                  <span className="ml-2 text-red-600 font-bold">✗</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 答案对比 */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2">
        <div className="text-sm">
          <span className="font-medium text-gray-700">正确答案：</span>
          <span className="text-green-700 font-bold">{correctAnswer.join(', ')}</span>
        </div>
        <div className="text-sm">
          <span className="font-medium text-gray-700">你的答案：</span>
          <span className={userAnswer.length > 0 ? (isCorrect ? 'text-green-700' : 'text-red-700') : 'text-gray-500'}>
            {userAnswer.length > 0 ? userAnswer.sort().join(', ') : '未作答'}
          </span>
        </div>
      </div>
    </div>
  );
}
