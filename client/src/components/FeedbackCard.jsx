import { useState } from 'react';
import { generateSummary, saveSummary } from '../api/feedbacks';

const COLORS = [
  'bg-yellow-200',
  'bg-pink-200',
  'bg-green-200',
  'bg-blue-200',
  'bg-purple-200',
  'bg-orange-200',
];

function cardColor(id) {
  return COLORS[id % COLORS.length];
}

function formatDate(isoString) {
  return new Date(isoString + 'Z').toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function FeedbackCard({ feedback }) {
  const { id, content, author, created_at } = feedback;
  const [summary, setSummary] = useState(feedback.summary || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerateSummary() {
    setLoading(true);
    setError('');
    try {
      const result = await generateSummary({ content, author });
      await saveSummary(id, result);
      setSummary(result);
    } catch (err) {
      setError(err.message || 'Failed to generate summary.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`${cardColor(id)} rounded-2xl shadow-md p-4 flex flex-col gap-2 min-h-[140px]`}>
      {/* Feedback content */}
      <p className="text-gray-800 text-sm flex-1 whitespace-pre-wrap break-words">{content}</p>

      {/* AI Summary section */}
      {summary ? (
        <div className="bg-white/60 rounded-lg px-3 py-2">
          <p className="text-xs font-semibold text-indigo-500 uppercase tracking-wide mb-1">✦ AI Summary</p>
          <p className="text-xs text-indigo-800 leading-snug">{summary}</p>
        </div>
      ) : (
        <div>
          {error && <p className="text-xs text-red-600 mb-1">{error}</p>}
          <button
            onClick={handleGenerateSummary}
            disabled={loading}
            className="w-full flex items-center justify-center gap-1 bg-white/50 hover:bg-white/80 disabled:opacity-50 border border-black/10 text-gray-700 text-xs font-medium py-1.5 rounded-lg transition-colors"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Generating…
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Generate Summary
              </>
            )}
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="flex justify-between items-end text-xs text-gray-500">
        <span className="font-medium truncate max-w-[60%]">— {author}</span>
        <span>{formatDate(created_at)}</span>
      </div>
    </div>
  );
}
