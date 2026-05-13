import FeedbackCard from './FeedbackCard';

export default function FeedbackWall({ feedbacks }) {
  if (feedbacks.length === 0) {
    return (
      <p className="text-center text-amber-700 mt-12 text-sm">
        No feedback yet — be the first!
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
      {feedbacks.map((fb) => (
        <FeedbackCard key={fb.id} feedback={fb} />
      ))}
    </div>
  );
}
