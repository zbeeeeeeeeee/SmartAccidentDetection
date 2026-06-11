/**
 * 简单的 HTTP JSON 请求封装（已废弃 SSE，改用 plain fetch）
 */

export interface ApiError {
  error: string;
}

export async function apiPost<T>(url: string, body: BodyInit | object, headers?: Record<string, string>): Promise<T> {
  const isFormData = body instanceof FormData;
  const res = await fetch(url, {
    method: "POST",
    headers: isFormData ? headers : { "Content-Type": "application/json", ...headers },
    body: isFormData ? body as BodyInit : JSON.stringify(body),
  });

  if (!res.ok) {
    const err: ApiError = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    throw new Error(err.error);
  }

  return res.json();
}
