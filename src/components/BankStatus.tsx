// 题库加载状态提示：加载中 / 加载失败（可重试）

interface BankStatusProps {
  status: 'loading' | 'error';
  message?: string;
  onRetry: () => void;
}

export default function BankStatus({ status, message, onRetry }: BankStatusProps) {
  if (status === 'loading') {
    return (
      <div className="py-16 text-center text-gray-500" role="status" aria-live="polite">
        题库加载中…
      </div>
    );
  }

  return (
    <div className="m-4 p-6 bg-red-50 border-2 border-red-200 rounded-lg text-center" role="alert">
      <div className="font-bold text-red-900 mb-2">题库加载失败</div>
      <div className="text-sm text-red-700 mb-4">{message || '请检查网络连接后重试'}</div>
      <button
        onClick={onRetry}
        className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
      >
        重试
      </button>
    </div>
  );
}
