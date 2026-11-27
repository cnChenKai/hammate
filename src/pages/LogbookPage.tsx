import { useMemo, useState, type FormEvent } from 'react';
import type { QSOEntry } from '../types';
import {
  addQSOEntry,
  deleteQSOEntry,
  getQSOEntries,
} from '../lib/storage';

type QSOForm = Omit<QSOEntry, 'id'>;

function toLocalDateTimeValue(date: Date): string {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

function createEmptyForm(): QSOForm {
  return {
    datetime: toLocalDateTimeValue(new Date()),
    callsign: '',
    band: '',
    mode: '',
    rst: '',
    notes: '',
  };
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function LogbookPage() {
  const [entries, setEntries] = useState<QSOEntry[]>(() => getQSOEntries());
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<QSOForm>(() => createEmptyForm());

  const visibleEntries = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return [...entries]
      .filter((entry) => {
        if (!needle) return true;
        return (
          entry.callsign.toLocaleLowerCase().includes(needle) ||
          entry.band.toLocaleLowerCase().includes(needle)
        );
      })
      .sort((a, b) => Date.parse(b.datetime) - Date.parse(a.datetime));
  }, [entries, query]);

  function updateField(field: keyof QSOForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const date = new Date(form.datetime);
    if (Number.isNaN(date.getTime())) return;

    const entry: QSOEntry = {
      id: makeId(),
      datetime: date.toISOString(),
      callsign: form.callsign.trim().toUpperCase(),
      band: form.band.trim(),
      mode: form.mode.trim().toUpperCase(),
      rst: form.rst.trim(),
      notes: form.notes.trim(),
    };
    addQSOEntry(entry);
    setEntries(getQSOEntries());
    setForm(createEmptyForm());
    setFormOpen(false);
  }

  function handleDelete(entry: QSOEntry) {
    const confirmed = window.confirm(`确认删除与 ${entry.callsign} 的这条通联日志？此操作无法撤销。`);
    if (!confirmed) return;
    deleteQSOEntry(entry.id);
    setEntries(getQSOEntries());
  }

  return (
    <div className="min-h-full bg-gray-50 px-4 py-5">
      <header className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">通联日志</h1>
        <p className="mt-1 text-sm text-gray-500">记录每次 QSO，数据仅保存在本设备。</p>
      </header>

      <section className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-gray-900">新建日志</h2>
            <p className="mt-1 text-xs text-gray-500">填写联络时间、呼号、频段、模式和信号报告。</p>
          </div>
          <button
            type="button"
            onClick={() => setFormOpen((open) => !open)}
            aria-expanded={formOpen}
            className="shrink-0 rounded-lg bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {formOpen ? '收起' : '添加记录'}
          </button>
        </div>

        {formOpen && (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t border-gray-100 pt-4">
            <label className="block text-sm font-medium text-gray-700">
              联络日期与时间
              <input
                type="datetime-local"
                required
                value={form.datetime}
                onChange={(event) => updateField('datetime', event.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <label className="block text-sm font-medium text-gray-700">
              对方呼号
              <input
                type="text"
                required
                value={form.callsign}
                onChange={(event) => updateField('callsign', event.target.value)}
                placeholder="例如 BH1XYZ"
                autoCapitalize="characters"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base uppercase text-gray-900 placeholder:normal-case focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium text-gray-700">
                频段
                <input
                  type="text"
                  required
                  value={form.band}
                  onChange={(event) => updateField('band', event.target.value)}
                  placeholder="例如 144MHz"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                模式
                <input
                  type="text"
                  required
                  value={form.mode}
                  onChange={(event) => updateField('mode', event.target.value)}
                  placeholder="例如 FM"
                  autoCapitalize="characters"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base uppercase text-gray-900 placeholder:normal-case focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </label>
            </div>

            <label className="block text-sm font-medium text-gray-700">
              信号报告
              <input
                type="text"
                required
                value={form.rst}
                onChange={(event) => updateField('rst', event.target.value)}
                placeholder="例如 59"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-base text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <label className="block text-sm font-medium text-gray-700">
              备注（选填）
              <textarea
                rows={3}
                value={form.notes}
                onChange={(event) => updateField('notes', event.target.value)}
                placeholder="传播情况、设备或其他备注"
                className="mt-1 w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-base text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                保存日志
              </button>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300"
              >
                取消
              </button>
            </div>
          </form>
        )}
      </section>

      <section aria-labelledby="log-list-heading">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="log-list-heading" className="font-semibold text-gray-900">
            日志列表 <span className="font-normal text-gray-500">({visibleEntries.length})</span>
          </h2>
        </div>
        <label className="mb-3 block">
          <span className="sr-only">按呼号或频段搜索</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="按呼号或频段搜索"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-base text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </label>

        {visibleEntries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-4 py-8 text-center">
            <p className="font-medium text-gray-700">
              {entries.length === 0 ? '还没有通联记录' : '没有找到匹配的记录'}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {entries.length === 0 ? '添加第一条日志，记录你的 QSO。' : '试试其他呼号或频段。'}
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {visibleEntries.map((entry) => (
              <li key={entry.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-all text-lg font-bold tracking-wide text-gray-900">
                      {entry.callsign}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">{formatDateTime(entry.datetime)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry)}
                    aria-label={`删除与 ${entry.callsign} 的通联日志`}
                    className="shrink-0 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-300"
                  >
                    删除
                  </button>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-gray-100 pt-3 text-sm">
                  <div>
                    <dt className="text-xs text-gray-500">频段</dt>
                    <dd className="mt-0.5 font-medium text-gray-800">{entry.band}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500">模式</dt>
                    <dd className="mt-0.5 font-medium text-gray-800">{entry.mode}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500">信号报告</dt>
                    <dd className="mt-0.5 font-medium text-gray-800">{entry.rst}</dd>
                  </div>
                </dl>
                {entry.notes && (
                  <p className="mt-3 whitespace-pre-wrap border-t border-gray-100 pt-3 text-sm leading-relaxed text-gray-700">
                    {entry.notes}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
