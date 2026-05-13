import { useState, useEffect } from 'react';
import { fetchFeedbacks } from './api/feedbacks';
import FeedbackForm from './components/FeedbackForm';
import FeedbackWall from './components/FeedbackWall';

export default function App() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [error, setError] = useState(null);

  async function loadFeedbacks() {
    try {
      const data = await fetchFeedbacks();
      setFeedbacks(data);
    } catch {
      setError('Could not load feedbacks. Is the server running?');
    }
  }

  useEffect(() => {
    loadFeedbacks();
    const id = setInterval(loadFeedbacks, 8000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-amber-50 p-6">
      <header className="max-w-5xl mx-auto mb-8 text-center">
        <h1 className="text-4xl font-bold text-amber-800 mb-1">Feedback Wall</h1>
        <p className="text-amber-600 text-sm">Leave a note — no login required</p>
      </header>

      <main className="max-w-5xl mx-auto">
        <FeedbackForm onSubmitted={loadFeedbacks} />

        {error && (
          <p className="mt-4 text-center text-red-600 text-sm">{error}</p>
        )}

        <FeedbackWall feedbacks={feedbacks} />
      </main>
    </div>
  );
}
