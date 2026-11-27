// 章节列表：章节名、题数、已做题数

import type { Question } from '../types';
import { getChapterProgress } from '../lib/storage';

interface ChapterListProps {
  chapters: string[]; // 章节名列表（有序）
  chapterQuestions: Map<string, Question[]>; // 章节 → 题目列表
  onSelectChapter: (chapter: string) => void;
}

export default function ChapterList({ chapters, chapterQuestions, onSelectChapter }: ChapterListProps) {
  const progress = getChapterProgress();

  return (
    <div className="p-4 space-y-2">
      <h2 className="text-xl font-bold text-gray-900 mb-4">选择章节</h2>

      {chapters.map((chapter) => {
        const questions = chapterQuestions.get(chapter) || [];
        const totalCount = questions.length;
        const doneCount = progress[chapter]?.done.length || 0;
        const wrongCount = progress[chapter]?.wrong.length || 0;

        // 计算完成百分比
        const percentage = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

        return (
          <button
            key={chapter}
            onClick={() => onSelectChapter(chapter)}
            className="w-full text-left p-4 bg-white border-2 border-gray-200 rounded-lg
                       hover:border-blue-400 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between">
              {/* 章节名 */}
              <div className="flex-1 mr-4">
                <div className="font-medium text-gray-900 mb-1">{chapter}</div>

                {/* 进度条 */}
                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                {/* 统计信息 */}
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>
                    已做 <span className="font-medium text-blue-600">{doneCount}</span> / {totalCount}
                  </span>
                  {wrongCount > 0 && (
                    <span className="text-red-600">
                      错题 <span className="font-medium">{wrongCount}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* 完成百分比 */}
              <div className="flex-shrink-0 text-right">
                <div className={`text-2xl font-bold ${
                  percentage === 100 ? 'text-green-600' : 'text-gray-400'
                }`}>
                  {percentage}%
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
