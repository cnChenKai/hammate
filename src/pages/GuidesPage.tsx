import { useState } from 'react';
import { guides } from '../data/guides';

export default function GuidesPage() {
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);

  const selectedGuide = guides.find((g) => g.id === selectedGuideId);

  return (
    <div className="min-h-screen bg-gray-50">
      {!selectedGuide ? (
        // 指南分类列表
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">操作指南</h1>
          <div className="space-y-3">
            {guides.map((guide) => (
              <button
                key={guide.id}
                onClick={() => setSelectedGuideId(guide.id)}
                className="w-full text-left p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg font-medium text-gray-900">
                    {guide.category}
                  </span>
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        // 指南详情
        <div className="bg-white min-h-screen">
          {/* 顶栏 */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 z-10">
            <button
              onClick={() => setSelectedGuideId(null)}
              className="p-1 hover:bg-gray-100 rounded"
              aria-label="返回"
            >
              <svg
                className="w-6 h-6 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <h2 className="text-lg font-semibold text-gray-900">
              {selectedGuide.category}
            </h2>
          </div>

          {/* 内容 */}
          <div className="p-6 space-y-6">
            {selectedGuide.sections.map((section, idx) => (
              <div key={idx} className="space-y-2">
                <h3 className="text-base font-semibold text-gray-900">
                  {section.title}
                </h3>
                <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                  {section.content}
                </div>
                {section.source && (
                  <p className="text-xs text-gray-500 mt-1">
                    依据题目：{section.source}
                  </p>
                )}
                {section.reference && (
                  <p className="text-xs text-gray-500 mt-1">
                    来源：{section.reference}{' '}
                    {section.referenceUrl && (
                      <a
                        href={section.referenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-blue-700 underline underline-offset-2"
                      >
                        查看官方页面
                      </a>
                    )}
                  </p>
                )}
                {section.linkUrl && (
                  <a
                    href={section.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {section.linkLabel ?? '打开链接'}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
