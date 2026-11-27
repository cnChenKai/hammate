// 题目展示：题干、选项（单选/多选）、图解、答后反馈

import { useState } from 'react';
import type { Question } from '../types';
import { QUESTION_IMAGES } from '../lib/quiz';

interface QuestionCardProps {
  question: Question;
  onAnswer: (selectedOptions: string[], isCorrect: boolean) => void;
  onNext?: () => void; // 下一题回调
  showResult?: boolean; // 是否立即显示结果
}

export default function QuestionCard({ question, onAnswer, onNext, showResult = true }: QuestionCardProps) {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const isSingleChoice = question.type === 'single';
  const imagePath = QUESTION_IMAGES[question.id];

  // 处理选项点击
  const handleOptionClick = (optionLetter: string) => {
    if (submitted) return; // 已提交则不可修改

    if (isSingleChoice) {
      // 单选：直接替换
      setSelectedOptions([optionLetter]);
    } else {
      // 多选：切换选中状态
      setSelectedOptions(prev =>
        prev.includes(optionLetter)
          ? prev.filter(o => o !== optionLetter)
          : [...prev, optionLetter]
      );
    }
  };

  // 提交答案
  const handleSubmit = () => {
    if (selectedOptions.length === 0) {
      alert('请选择答案后再提交');
      return;
    }

    setSubmitted(true);

    // 判分：用户答案排序后与正确答案比较
    const sortedUserAnswer = [...selectedOptions].sort().join('');
    const sortedCorrectAnswer = question.answer.split('').sort().join('');
    const isCorrect = sortedUserAnswer === sortedCorrectAnswer;

    onAnswer(selectedOptions, isCorrect);
  };

  // 下一题
  const handleNext = () => {
    if (onNext) {
      onNext();
    }
  };

  // 选项字母映射（A=0, B=1, ...）
  const getOptionLetter = (index: number): string => {
    return String.fromCharCode(65 + index); // 65 = 'A'
  };

  // 检查选项是否被选中
  const isOptionSelected = (letter: string): boolean => {
    return selectedOptions.includes(letter);
  };

  // 检查选项是否是正确答案
  const isCorrectOption = (letter: string): boolean => {
    return question.answer.includes(letter);
  };

  // 渲染选项的样式类
  const getOptionClassName = (letter: string): string => {
    const baseClass = 'w-full text-left p-4 rounded-lg border-2 transition-colors';

    if (submitted && showResult) {
      // 已提交：显示对错
      if (isCorrectOption(letter)) {
        return `${baseClass} bg-green-50 border-green-500 text-green-900`;
      }
      if (isOptionSelected(letter) && !isCorrectOption(letter)) {
        return `${baseClass} bg-red-50 border-red-500 text-red-900`;
      }
      return `${baseClass} border-gray-200 text-gray-500`;
    }

    // 未提交：显示选中状态
    if (isOptionSelected(letter)) {
      return `${baseClass} bg-blue-50 border-blue-500 text-blue-900`;
    }
    return `${baseClass} border-gray-300 hover:border-blue-400 hover:bg-blue-50`;
  };

  // 计算是否答对
  const isCorrect = submitted && showResult
    ? [...selectedOptions].sort().join('') === question.answer.split('').sort().join('')
    : false;

  return (
    <div className="p-4 space-y-4">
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
      {!isSingleChoice && !submitted && (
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
              disabled={submitted}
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

      {/* 提交按钮或结果反馈 */}
      {!submitted ? (
        <button
          onClick={handleSubmit}
          disabled={selectedOptions.length === 0}
          className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg font-medium
                     hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed
                     transition-colors"
        >
          提交答案
        </button>
      ) : showResult && (
        <div className="space-y-3">
          {/* 对错反馈 */}
          <div className={`p-4 rounded-lg ${
            isCorrect ? 'bg-green-50 border-2 border-green-500' : 'bg-red-50 border-2 border-red-500'
          }`}>
            <div className={`text-lg font-bold mb-2 ${
              isCorrect ? 'text-green-900' : 'text-red-900'
            }`}>
              {isCorrect ? '✓ 回答正确' : '✗ 回答错误'}
            </div>
            <div className="text-sm text-gray-700">
              <span className="font-medium">正确答案：</span>
              {question.answer.split('').join(', ')}
            </div>
            {!isCorrect && (
              <div className="text-sm text-gray-700 mt-1">
                <span className="font-medium">你的答案：</span>
                {selectedOptions.length > 0 ? selectedOptions.sort().join(', ') : '未作答'}
              </div>
            )}
          </div>

          {/* 下一题按钮 */}
          <button
            onClick={handleNext}
            className="w-full py-3 px-4 bg-gray-900 text-white rounded-lg font-medium
                       hover:bg-gray-800 transition-colors"
          >
            下一题
          </button>
        </div>
      )}
    </div>
  );
}
