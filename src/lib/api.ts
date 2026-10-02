export class ApiError extends Error {
  status: number;
  code: string;
  fieldErrors: Record<string, string>;

  constructor(
    status: number,
    code: string,
    message: string,
    fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export type Validator<T> = (value: unknown) => value is T;
type Csrf = { token: string; headerName: string };
let csrf: Promise<Csrf> | null = null;

export function resetCsrf() {
  csrf = null;
}

async function request(path: string, options: RequestInit): Promise<unknown> {
  const controller = new AbortController();
  const onAbort = () => controller.abort(options.signal?.reason);
  options.signal?.addEventListener("abort", onAbort, { once: true });
  if (options.signal?.aborted) onAbort();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 15000);
  try {
    const res = await fetch("/api/v1" + path, {
      ...options,
      signal: controller.signal,
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
    });
    if (res.status === 401 || res.status === 403) resetCsrf();
    const body = await res.text();
    let data: unknown = null;
    try {
      data = body ? JSON.parse(body) : null;
    } catch {
      if (res.ok)
        throw new ApiError(
          res.status,
          "INVALID_RESPONSE",
          "서버 응답을 확인할 수 없습니다.",
        );
    }
    if (!res.ok) {
      const e =
        data && typeof data === "object"
          ? (data as Record<string, unknown>)
          : {};
      const fieldErrors =
        e.fieldErrors &&
        typeof e.fieldErrors === "object" &&
        !Array.isArray(e.fieldErrors)
          ? Object.fromEntries(
              Object.entries(e.fieldErrors).filter(
                (entry): entry is [string, string] =>
                  typeof entry[1] === "string",
              ),
            )
          : {};
      throw new ApiError(
        res.status,
        typeof e.code === "string" ? e.code : "REQUEST_FAILED",
        res.status < 500 && typeof e.message === "string"
          ? e.message
          : "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.",
        res.status < 500 ? fieldErrors : {},
      );
    }
    return data;
  } catch (error) {
    if (options.signal?.aborted) throw options.signal.reason;
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      0,
      timedOut ? "TIMEOUT" : "NETWORK_ERROR",
      timedOut
        ? "서버 응답이 지연되고 있습니다. 잠시 후 다시 시도해 주세요."
        : "네트워크를 확인한 뒤 다시 시도해 주세요.",
    );
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener("abort", onAbort);
  }
}

function getCsrf() {
  if (!csrf) {
    const pending = request("/auth/csrf", {}).then((value) => {
      const data = value as Partial<Csrf> | null;
      if (
        typeof data?.token !== "string" ||
        !data.token ||
        /[\r\n]/.test(data.token) ||
        data.headerName !== "X-CSRF-TOKEN"
      )
        throw new ApiError(
          0,
          "INVALID_CSRF",
          "접속 상태를 확인할 수 없습니다. 다시 시도해 주세요.",
        );
      return data as Csrf;
    });
    csrf = pending;
    void pending.catch(() => {
      if (csrf === pending) resetCsrf();
    });
  }
  return csrf;
}

export async function api<T = unknown>(
  path: string,
  options: RequestInit = {},
  validate?: Validator<T>,
): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body) headers.set("Content-Type", "application/json");
  options.signal?.throwIfAborted();
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const token = await getCsrf();
    options.signal?.throwIfAborted();
    headers.set(token.headerName, token.token);
  }
  const data = await request(path, { ...options, method, headers });
  if (validate && !validate(data))
    throw new ApiError(
      200,
      "INVALID_RESPONSE",
      "서버 응답을 확인할 수 없습니다.",
    );
  return data as T;
}

export function message(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : "요청을 처리하지 못했습니다. 다시 시도해 주세요.";
}
