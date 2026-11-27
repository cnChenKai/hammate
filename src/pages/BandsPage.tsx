import { useState } from 'react';
import { bands, usageFilters, bandNotes } from '../data/bands';

export default function BandsPage() {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  // 按用途筛选频段
  const filteredBands = bands.filter((band) => {
    if (selectedFilter === 'all') return true;
    return band.usage === selectedFilter;
  });

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">频段查询</h1>

      {/* 用途筛选 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          按用途筛选：
        </label>
        <div className="flex flex-wrap gap-2">
          {usageFilters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setSelectedFilter(filter.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedFilter === filter.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              aria-pressed={selectedFilter === filter.value}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-gray-600">
          找到 {filteredBands.length} 条记录
        </p>
      </div>

      {/* 频段列表 */}
      {filteredBands.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          未找到符合条件的频段信息
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBands.map((band, index) => (
            <article
              key={`${band.band}-${band.usage}-${index}`}
              className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden"
            >
              {/* 移动端优化的紧凑布局 */}
              <div className="p-4">
                <div className="mb-3">
                  <h2 className="text-lg font-bold text-gray-900 mb-1">
                    {band.band}
                  </h2>
                  <p className="text-sm text-gray-600">{band.name}</p>
                </div>

                <dl className="space-y-2">
                  <div>
                    <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      用途
                    </dt>
                    <dd className="mt-0.5 text-sm text-gray-900">{band.usage}</dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      频率细分
                    </dt>
                    <dd className="mt-0.5 text-sm text-gray-900">{band.range}</dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      说明
                    </dt>
                    <dd className="mt-0.5 text-sm text-gray-900 whitespace-pre-line">
                      {band.notes}
                    </dd>
                  </div>

                  <div className="pt-2 border-t border-gray-100">
                    <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      题库依据
                    </dt>
                    <dd className="mt-0.5 text-xs text-gray-600 break-words">
                      {band.source}
                    </dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 数据来源说明 */}
      <footer className="mt-8 space-y-4">
        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">数据来源</h3>
          <p className="text-xs text-gray-600">{bandNotes.dataSource}</p>
        </div>

        {/* 卫星通信示例说明 */}
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <h3 className="text-sm font-semibold text-amber-900 mb-2">
            ⚠️ 卫星通信示例说明
          </h3>
          <p className="text-xs text-amber-800">{bandNotes.satelliteExample}</p>
        </div>
      </footer>
    </div>
  );
}
