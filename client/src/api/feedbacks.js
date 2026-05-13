export async function fetchFeedbacks() {
  const res = await fetch('/api/feedbacks');
  if (!res.ok) throw new Error('Failed to fetch feedbacks');
  return res.json();
}

export async function postFeedback({ content, author }) {
  const res = await fetch('/api/feedbacks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, author }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to post feedback');
  }
  return res.json();
}

export async function generateSummary({ content, author }) {
  const res = await fetch('/api/summarize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, author }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to generate summary');
  return data.summary;
}

export async function summarizeAll() {
  const res = await fetch('/api/summarize-all', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to generate consolidated summary');
  return data; // { summary, citations, total }
}

export async function saveSummary(id, summary) {
  const res = await fetch(`/api/feedbacks/${id}/summary`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ summary }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to save summary');
  }
  return res.json();
}
