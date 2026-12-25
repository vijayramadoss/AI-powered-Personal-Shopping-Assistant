export default function FormField({ label, name, error, hint, ...inputProps }) {
  const message = error || hint;
  const messageId = `${name}-message`;

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? messageId : undefined}
        className={`h-11 w-full rounded-md border bg-white px-3 text-base focus:outline-2 focus:outline-offset-0 focus:outline-accent ${
          error ? "border-danger" : "border-line"
        }`}
        {...inputProps}
      />
      {message && (
        <p id={messageId} className={`mt-1.5 text-sm ${error ? "text-danger" : "text-muted"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
