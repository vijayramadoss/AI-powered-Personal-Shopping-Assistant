"use client";

// The only interactive part of the filters: choosing a sort order applies it
// straight away.
export default function SortSelect(props) {
  return <select {...props} onChange={(event) => event.target.form.requestSubmit()} />;
}
