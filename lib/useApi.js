"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiFetch } from "./api";

export function useApi(path, { auth = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const load = useCallback(
    async (showLoader = true) => {
      const id = ++requestId.current;
      if (showLoader) setLoading(true);
      setError("");
      try {
        const result = await apiFetch(path, { auth });
        if (id === requestId.current) setData(result);
      } catch (err) {
        if (id === requestId.current) setError(err.message);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [path, auth]
  );

  useEffect(() => {
    load(true);
  }, [load]);

  return { data, loading, error, reload: () => load(false) };
}