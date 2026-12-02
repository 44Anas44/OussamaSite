import { useEffect, useState } from 'react';

/** Simulates a short network fetch whenever `key` changes. Replace with real data fetching later. */
export function useSimulatedLoading(key: unknown, ms = 400): boolean {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), ms);
    return () => window.clearTimeout(timer);
  }, [key, ms]);
  return loading;
}