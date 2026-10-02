"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, message, type Validator } from "../api";

export function useApiQuery<T>(
  path: string | null,
  validate: Validator<T>,
  revision = 0,
) {
  const [state, setState] = useState<{
    path: string;
    revision: number;
    data: T | null;
    error: string;
    loading: boolean;
  } | null>(null);
  const controller = useRef<AbortController | null>(null);
  const activePath = useRef<string | null>(null);
  const load = useCallback(
    (request: AbortController) => {
      if (!path) return;
      return api(path, { signal: request.signal }, validate)
        .then((data) => {
          if (!request.signal.aborted)
            setState({ path, revision, data, error: "", loading: false });
        })
        .catch((error: unknown) => {
          if (!request.signal.aborted)
            setState({
              path,
              revision,
              data: null,
              error: message(error),
              loading: false,
            });
        });
    },
    [path, validate, revision],
  );
  const refresh = useCallback(async () => {
    if (!path || activePath.current !== path) return;
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    setState((previous) => ({
      path,
      revision,
      data: previous?.path === path ? previous.data : null,
      error: "",
      loading: true,
    }));
    await load(request);
  }, [path, revision, load]);
  useEffect(() => {
    activePath.current = path;
    const request = new AbortController();
    controller.current = request;
    void load(request);
    return () => {
      activePath.current = null;
      controller.current?.abort();
    };
  }, [path, load]);
  const current =
    state?.path === path && state.revision === revision ? state : null;
  return {
    data: current?.data ?? null,
    error: current?.error ?? "",
    loading: !!path && (current?.loading ?? true),
    refresh,
  };
}
