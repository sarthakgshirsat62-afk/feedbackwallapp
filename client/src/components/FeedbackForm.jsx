import { useState } from 'react';
import { postFeedback, summarizeAll } from '../api/feedbacks';
import ConsolidatedSummaryModal from './ConsolidatedSummaryModal';

const MAX_CONTENT = 280;
const MAX_AUTHOR = 50;

export default function FeedbackForm({ onSubmitted }) {
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [summarizing, setSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const [summaryData, setSummaryData] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!content.trim()) {
      setError('Feedback cannot be empty.');
      return;
    }
    setSubmitting(true);
    try {
      await postFeedback({ content: content.trim(), author: author.trim() });
      setContent('');
      setAuthor('');
      onSubmitted();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSummarizeAll() {
    setSummarizing(true);
    setSummaryError('');
    setSummaryData(null);
    try {
      const data = await summarizeAll();
      setSummaryData(data);
    } catch (err) {
      setSummaryError(err.message || 'Failed to generate summary.');
    } finally {
      setSummarizing(false);
    }
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-md p-6 mb-8 max-w-xl mx-auto"
      >
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Leave feedback</h2>

        {/* Content */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1">
            <label className="text-sm font-medium text-gray-600" htmlFor="content">
              Your message <span className="text-red-500">*</span>
            </label>
            <span className={`text-xs ${content.length > MAX_CONTENT ? 'text-red-500' : 'text-gray-400'}`}>
              {content.length}/{MAX_CONTENT}
            </span>
          </div>
          <textarea
            id="content"
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={MAX_CONTENT}
            placeholder="What's on your mind?"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        {/* Author */}
        <div className="mb-5">
          <label className="text-sm font-medium text-gray-600 block mb-1" htmlFor="author">
            Name (optional)
          </label>
          <input
            id="author"
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            maxLength={MAX_AUTHOR}
            placeholder="Anonymous"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        {/* Post button */}
        <button
          type="submit"
          disabled={submitting || content.length > MAX_CONTENT}
          className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold py-2 rounded-lg transition-colors mb-3"
        >
          {submitting ? 'Posting…' : 'Post feedback'}
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-3">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400">AI</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* Summarize All button */}
        {summaryError && (
          <p className="text-xs text-red-500 mb-2 text-center">{summaryError}</p>
        )}
        <button
          type="button"
          onClick={handleSummarizeAll}
          disabled={summarizing}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {summarizing ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Analysing all feedback…
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Summarise All Feedback
            </>
          )}
        </button>
      </form>

      {/* Modal rendered at top level to avoid form nesting issues */}
      {summaryData && (
        <ConsolidatedSummaryModal
          data={summaryData}
          onClose={() => setSummaryData(null)}
        />
      )}
    </>
  );
}
