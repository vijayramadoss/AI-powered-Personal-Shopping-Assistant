import Button from "./Button";

// One shared look for "loading" and "something went wrong".
export default function StatusMessage({ children, onRetry }) {
  return (
    <div role="status" className="mx-auto max-w-md px-4 py-20 text-center text-muted">
      <p>{children}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
