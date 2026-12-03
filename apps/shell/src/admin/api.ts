import { ruoyiToken } from "../session";

export interface ApiResult<T = unknown> {
  code: number;
  msg?: string;
  data?: T;
  rows?: T[];
  total?: number;
  [key: string]: unknown;
}
export function query(params: Record<string, unknown>): string {
  const out = new URLSearchParams();
  for (const [key, value] of Object.entries(params))
    if (value !== "" && value !== null && value !== undefined)
      out.set(key, String(value));
  const text = out.toString();
  return text ? `?${text}` : "";
}
export async function api<T = unknown>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<ApiResult<T>> {
  const token = ruoyiToken();
  if (!token) throw new Error("会话已失效，请重新登录");
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  let result: ApiResult<T>;
  try {
    result = (await response.json()) as ApiResult<T>;
  } catch {
    throw new Error(`请求失败（HTTP ${response.status}）`);
  }
  if (!response.ok || result.code !== 200)
    throw new Error(result.msg || `请求失败（HTTP ${response.status}）`);
  return result;
}
