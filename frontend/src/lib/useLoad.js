"use client";

import { useCallback, useEffect, useState } from "react";

// Loads data in a client component and tracks loading and errors.
// Pass a function wrapped in useCallback, so it only runs again when it changes.
export function useLoad(load) {
  const [state, setState] = useState({ data: null, error: null });

  const run = useCallback(async () => {
    try {
      setState({ data: await load(), error: null });
    } catch (error) {
      setState({ data: null, error });
    }
  }, [load]);

  useEffect(() => {
    // State is only set after the request finishes, not during the effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    run();
  }, [run]);

  function retry() {
    setState({ data: null, error: null });
    run();
  }

  return { ...state, retry };
}
