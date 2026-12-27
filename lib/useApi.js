"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiFetch } from "./api";

export function useApi(path, { auth = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const load = useCallback(
    (showLoader = true) => {
      const id = ++requestId.current;
      const request = apiFetch(path, { auth });

      if (showLoader) {
        Promise.resolve().then(() => {
          if (id === requestId.current) {
            setLoading(true);
            setError("");
          }
        });
      }

      return request
        .then((result) => {
          if (id === requestId.current) {
            setData(result);
            setError("");
          }
          return result;
        })
        .catch((err) => {
          if (id === requestId.current) setError(err.message);
          return null;
        })
        .finally(() => {
          if (id === requestId.current) setLoading(false);
        });
    },
    [path, auth]
  );

  useEffect(() => {
    void load(true);
  }, [load]);

  return { data, loading, error, reload: () => load(false) };
}
