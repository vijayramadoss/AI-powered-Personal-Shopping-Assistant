import Button from "@/components/ui/Button";

export default function CartConfirm({ label, busy, onAnswer }) {
  return (
    <div role="group" aria-label="Confirm cart change" className="mt-3 rounded-md border border-ink p-3">
      <p className="whitespace-pre-line font-medium">{label}</p>
      <div className="mt-3 flex gap-2">
        <Button disabled={busy} onClick={() => onAnswer(true)}>
          Confirm
        </Button>
        <Button variant="secondary" disabled={busy} onClick={() => onAnswer(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
