// "Add 2 logitech mouse to my cart" names what to add. "Add a good laptop to my
// cart" asks us to choose first, so it is not counted.
export function asksToAdd(message) {
  return (
    /^\s*(please\s+|can you\s+|could you\s+)?(add|put)\b.*\b(cart|basket)\b/i.test(message) &&
    !/\b(under|below|within|best|good|cheap\w*|suitable|suggest\w*|recommend\w*|for)\b/i.test(message)
  );
}
