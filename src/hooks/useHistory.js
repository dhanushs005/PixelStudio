import { useCallback, useRef, useState } from 'react';

const MAX_HISTORY_STEPS = 40;

/**
 * Undo/Redo state history hook with grouped preview/commit support
 * so continuous interactions (sliders, drags) produce a single history entry.
 */
export function useHistory(initialPresent = null) {
  const [history, setHistory] = useState({
    past: [],
    present: initialPresent,
    future: [],
  });

  const interactionStartRef = useRef(null);

  const resetHistory = useCallback((nextPresent) => {
    interactionStartRef.current = null;
    setHistory({
      past: [],
      present: nextPresent,
      future: [],
    });
  }, []);

  const preview = useCallback((updater) => {
    setHistory((prev) => {
      if (prev.present === null) return prev;
      const nextPresent =
        typeof updater === 'function' ? updater(prev.present) : updater;
      if (nextPresent === prev.present) return prev;
      return {
        ...prev,
        present: nextPresent,
      };
    });
  }, []);

  const commit = useCallback((updater, explicitBaseState = null) => {
    setHistory((prev) => {
      if (prev.present === null && explicitBaseState === null) return prev;
      const baseState = explicitBaseState ?? prev.present;
      const nextPresent =
        typeof updater === 'function' ? updater(prev.present) : updater;

      if (nextPresent === baseState) {
        return prev;
      }

      const nextPast = [...prev.past, baseState];
      if (nextPast.length > MAX_HISTORY_STEPS) {
        nextPast.shift();
      }

      return {
        past: nextPast,
        present: nextPresent,
        future: [],
      };
    });
  }, []);

  const beginInteraction = useCallback(() => {
    setHistory((prev) => {
      if (interactionStartRef.current === null) {
        interactionStartRef.current = prev.present;
      }
      return prev;
    });
  }, []);

  const endInteraction = useCallback(() => {
    const startSnapshot = interactionStartRef.current;
    interactionStartRef.current = null;
    if (!startSnapshot) return;

    setHistory((prev) => {
      if (!prev.present || prev.present === startSnapshot) {
        return prev;
      }
      const nextPast = [...prev.past, startSnapshot];
      if (nextPast.length > MAX_HISTORY_STEPS) {
        nextPast.shift();
      }
      return {
        past: nextPast,
        present: prev.present,
        future: [],
      };
    });
  }, []);

  const undo = useCallback(() => {
    interactionStartRef.current = null;
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      const nextPast = prev.past.slice(0, -1);
      return {
        past: nextPast,
        present: previous,
        future: [prev.present, ...prev.future].slice(0, MAX_HISTORY_STEPS),
      };
    });
  }, []);

  const redo = useCallback(() => {
    interactionStartRef.current = null;
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      const nextFuture = prev.future.slice(1);
      return {
        past: [...prev.past, prev.present].slice(-MAX_HISTORY_STEPS),
        present: next,
        future: nextFuture,
      };
    });
  }, []);

  return {
    state: history.present,
    past: history.past,
    future: history.future,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    resetHistory,
    preview,
    commit,
    beginInteraction,
    endInteraction,
    undo,
    redo,
  };
}
