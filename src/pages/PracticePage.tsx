// 刷题页面：章节选择 → 逐题练习 → 进度保存

import { useMemo, useState } from 'react';
import type { Question } from '../types';
import { indexByChapter, getAllChapters } from '../lib/quiz';
import { useQuestionBank } from '../lib/useQuestionBank';
import { updateChapterProgress, addToWrongList, getWrongList, removeFromWrongList, clearWrongList } from '../lib/storage';
import ChapterList from '../components/ChapterList';
import QuestionCard from '../components/QuestionCard';
import BankStatus from '../components/BankStatus';

const EMPTY_QUESTIONS: Question[] = [];

type ViewMode = 'chapters' | 'practice' | 'wrongBook';

export default function PracticePage() {
  const [viewMode, setViewMode] = useState<ViewMode>('chapters');
  const [selectedChapter, setSelectedChapter] = useState<string>('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [wrongQuestions, setWrongQuestions] = useState<Question[]>([]);
  const [selectedWrongQuestionId, setSelectedWrongQuestionId] = useState<string | null>(null);

  // 题库数据（异步加载；未就绪时为空数组）
  const bank = useQuestionBank();
  const allQuestions = bank.status === 'ready' ? bank.questions : EMPTY_QUESTIONS;
  const chapterMap = useMemo(() => indexByChapter(allQuestions), [allQuestions]);
  const chapters = useMemo(() => getAllChapters(allQuestions), [allQuestions]);

  // 当前章节的题目列表
  const currentChapterQuestions = selectedChapter ? chapterMap.get(selectedChapter) || [] : [];
  const currentQuestion = currentChapterQuestions[currentQuestionIndex];

  // 切换章节
  const handleSelectChapter = (chapter: string) => {
    setSelectedChapter(chapter);
    setCurrentQuestionIndex(0);
    setViewMode('practice');
  };

  // 返回章节列表
  const handleBackToChapters = () => {
    setViewMode('chapters');
    setSelectedChapter('');
    setCurrentQuestionIndex(0);
    setSelectedWrongQuestionId(null);
  };

  // 打开错题本
  const handleOpenWrongBook = () => {
    const wrongIds = getWrongList();
    const wrongQs = allQuestions.filter(q => wrongIds.includes(q.id));
    setWrongQuestions(wrongQs);
    setViewMode('wrongBook');
    setSelectedWrongQuestionId(null);
  };

  // 选择错题进行重做
  const handleSelectWrongQuestion = (questionId: string) => {
    setSelectedWrongQuestionId(questionId);
  };

  // 返回错题列表
  const handleBackToWrongList = () => {
    setSelectedWrongQuestionId(null);
    // 刷新错题列表
    const wrongIds = getWrongList();
    const wrongQs = allQuestions.filter(q => wrongIds.includes(q.id));
    setWrongQuestions(wrongQs);
  };

  // 清空错题本
  const handleClearWrongBook = () => {
    if (window.confirm('确定要清空全部错题吗？此操作不可撤销。')) {
      clearWrongList();
      setWrongQuestions([]);
      setSelectedWrongQuestionId(null);
    }
  };

  // 答题回调
  const handleAnswer = (_selectedOptions: string[], isCorrect: boolean) => {
    if (!currentQuestion) return;

    // 更新章节进度
    updateChapterProgress(selectedChapter, currentQuestion.id, isCorrect);

    // 答错则添加到错题本
    if (!isCorrect) {
      addToWrongList(currentQuestion.id);
    }
  };

  // 错题重做回调
  const handleWrongAnswer = (_selectedOptions: string[], isCorrect: boolean) => {
    const currentWrongQuestion = allQuestions.find(q => q.id === selectedWrongQuestionId);
    if (!currentWrongQuestion) return;

    // 答对则从错题本移除
    if (isCorrect) {
      removeFromWrongList(currentWrongQuestion.id);
      // 立即刷新错题列表
      const wrongIds = getWrongList();
      const wrongQs = allQuestions.filter(q => wrongIds.includes(q.id));
      setWrongQuestions(wrongQs);
    }
    // 答错则保留在错题本（无需操作）
  };


  // 获取当前错题对象（用于重做）
  const currentWrongQuestion = selectedWrongQuestionId
    ? allQuestions.find(q => q.id === selectedWrongQuestionId)
    : null;

  // 题库未就绪：显示加载中或失败重试，不进入刷题界面
  if (bank.status !== 'ready') {
    return (
      <div className="min-h-full bg-gray-50">
        <BankStatus
          status={bank.status}
          message={bank.status === 'error' ? bank.message : undefined}
          onRetry={bank.retry}
        />
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gray-50">
      {/* 头部导航 */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="p-4 flex items-center justify-between">
          {(viewMode === 'practice' || viewMode === 'wrongBook') && (
            <button
              onClick={selectedWrongQuestionId ? handleBackToWrongList : handleBackToChapters}
              className="flex items-center text-blue-600 hover:text-blue-800"
            >
              <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              返回
            </button>
          )}

          <h1 className="text-lg font-bold text-gray-900 flex-1 text-center">
            {viewMode === 'chapters' && '选择章节'}
            {viewMode === 'practice' && selectedChapter}
            {viewMode === 'wrongBook' && !selectedWrongQuestionId && '错题本'}
            {viewMode === 'wrongBook' && selectedWrongQuestionId && '错题重做'}
          </h1>

          {(viewMode === 'practice' || viewMode === 'wrongBook') && <div className="w-12" />} {/* 占位保持居中 */}
        </div>

        {/* 进度指示器（章节刷题模式） */}
        {viewMode === 'practice' && currentChapterQuestions.length > 0 && (
          <div className="px-4 pb-3">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>第 {currentQuestionIndex + 1} 题</span>
              <span>{currentQuestionIndex + 1} / {currentChapterQuestions.length}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div
                className="bg-blue-500 h-1.5 rounded-full transition-all"
                style={{ width: `${((currentQuestionIndex + 1) / currentChapterQuestions.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 内容区 */}
      <div>
        {/* 章节列表 + 错题本入口 */}
        {viewMode === 'chapters' && (
          <>
            <ChapterList
              chapters={chapters}
              chapterQuestions={chapterMap}
              onSelectChapter={handleSelectChapter}
            />

            {/* 错题本入口 */}
            <div className="p-4">
              <button
                onClick={handleOpenWrongBook}
                className="w-full p-4 bg-red-50 border-2 border-red-200 rounded-lg
                           hover:bg-red-100 hover:border-red-300 transition-colors
                           flex items-center justify-between"
              >
                <div className="flex items-center">
                  <svg className="w-6 h-6 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div className="text-left">
                    <div className="font-bold text-red-900">错题本</div>
                    <div className="text-sm text-red-700">集中复习答错的题目</div>
                  </div>
                </div>
                <div className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                  {getWrongList().length} 题
                </div>
              </button>
            </div>
          </>
        )}

        {/* 章节刷题 */}
        {viewMode === 'practice' && currentQuestion && (
          <QuestionCard
            key={currentQuestion.id} // 强制重新渲染每道题
            question={currentQuestion}
            onAnswer={handleAnswer}
            onNext={() => {
              if (currentQuestionIndex < currentChapterQuestions.length - 1) {
                setCurrentQuestionIndex(prev => prev + 1);
              } else {
                alert(`本章节已全部完成！共 ${currentChapterQuestions.length} 题`);
                handleBackToChapters();
              }
            }}
          />
        )}

        {/* 错题本列表视图 */}
        {viewMode === 'wrongBook' && !selectedWrongQuestionId && (
          <div className="p-4">
            {wrongQuestions.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="text-lg font-medium">暂无错题</div>
                <div className="text-sm mt-1">继续刷题，答错的题目会自动添加到这里</div>
              </div>
            ) : (
              <>
                {/* 错题统计 */}
                <div className="mb-4 p-4 bg-white rounded-lg border">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-lg font-bold text-gray-900">错题总数：{wrongQuestions.length} 题</div>
                    <button
                      onClick={handleClearWrongBook}
                      className="text-sm text-red-600 hover:text-red-800 font-medium"
                    >
                      清空全部
                    </button>
                  </div>
                  <div className="text-sm text-gray-600">
                    点击题目可重新作答，答对后自动移出错题本
                  </div>
                </div>

                {/* 错题列表 */}
                <div className="space-y-2">
                  {wrongQuestions.map((q) => (
                    <button
                      key={q.id}
                      onClick={() => handleSelectWrongQuestion(q.id)}
                      className="w-full text-left p-4 bg-white rounded-lg border-2 border-gray-200
                                 hover:border-blue-400 hover:bg-blue-50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="text-sm font-medium text-gray-500">{q.id}</span>
                        <span className={`text-xs px-2 py-1 rounded ${
                          q.type === 'single' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                        }`}>
                          {q.type === 'single' ? '单选题' : '多选题'}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 mb-1">章节：{q.chapter}</div>
                      <div className="text-gray-900 line-clamp-2">{q.question}</div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* 错题重做 */}
        {viewMode === 'wrongBook' && selectedWrongQuestionId && currentWrongQuestion && (
          <QuestionCard
            key={currentWrongQuestion.id}
            question={currentWrongQuestion}
            onAnswer={handleWrongAnswer}
            onNext={handleBackToWrongList}
          />
        )}
      </div>
    </div>
  );
}
