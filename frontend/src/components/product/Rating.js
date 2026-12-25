export default function Rating({ value, count }) {
  if (!count) return <p className="text-sm text-muted">No ratings yet</p>;

  return (
    <p className="text-sm text-muted">
      <span aria-hidden="true" className="mr-1 text-ink">★</span>
      <span className="font-medium text-ink">{value.toFixed(1)}</span>
      <span className="sr-only"> out of 5</span> ({count.toLocaleString("en-IN")} ratings)
    </p>
  );
}
