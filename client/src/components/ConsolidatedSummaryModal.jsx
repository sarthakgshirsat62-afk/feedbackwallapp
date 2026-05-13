export default function ConsolidatedSummaryModal({ data, onClose }) {
  const { summary, citations, total } = data;

  // Render summary text with [N] citation markers highlighted
  function renderSummary(text) {
    const parts = text.split(/(\[\d+\])/g);
    return parts.map((part, i) => {
      const match = part.match(/^\[(\d+)\]$/);
      if (match) {
        const num = parseInt(match[1], 10);
        const cite = citations.find((c) => c.index === num);
        return (
          <span
            key={i}
            title={cite ? `${cite.author}: "${cite.excerpt}"` : ''}
            className="inline-flex items-center bg-indigo-100 text-indigo-700 text-xs font-bold px-1.5 py-0.5 rounded cursor-help mx-0.5"
          >
            {part}
          </span>
        );
      }
      // Render **bold** markdown
      const boldParts = part.split(/(\*\*[^*]+\*\*)/g);
      return boldParts.map((bp, j) => {
        if (bp.startsWith('**') && bp.endsWith('**')) {
          return <strong key={`${i}-${j}`}>{bp.slice(2, -2)}</strong>;
        }
        return <span key={`${i}-${j}`}>{bp}</span>;
      });
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-800">Consolidated Feedback Summary</h2>
            <p className="text-xs text-gray-400 mt-0.5">Based on {total} feedback entries · GPT-4.1 Nano</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
          {renderSummary(summary)}
        </div>

        {/* Citation legend */}
        <div className="border-t border-gray-100 px-6 py-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Citations</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 max-h-36 overflow-y-auto">
            {citations.map((c) => (
              <div key={c.index} className="flex gap-2 text-xs text-gray-500">
                <span className="bg-indigo-100 text-indigo-700 font-bold px-1.5 rounded shrink-0">
                  [{c.index}]
                </span>
                <span className="truncate">
                  <span className="font-medium text-gray-700">{c.author}</span>
                  {' — '}
                  {c.excerpt}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
