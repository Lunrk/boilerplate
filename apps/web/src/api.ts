/** The API answered with an error status. */
export class ApiError extends Error {
  readonly status: number;

  constructor(path: string, status: number) {
    super(`${path} answered with status ${status}`);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Reads JSON from the API. The result is not validated: callers narrow it. */
export async function getJson(path: `/api/${string}`, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(path, { signal, headers: { accept: "application/json" } });
  if (!response.ok) throw new ApiError(path, response.status);
  return response.json();
}

/**
 * Whether asking again within seconds may help. A rate limit (429) needs the
 * longer wait that the server chooses. Unknown errors are permanent.
 */
export function isTransient(error: unknown): boolean {
  if (error instanceof ApiError) return error.status >= 500 || error.status === 408;
  // `fetch` throws a TypeError when it gets no answer at all.
  return error instanceof TypeError;
}
