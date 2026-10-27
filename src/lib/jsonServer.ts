import { env } from "./env";

type Query = Record<string, string | number>;

async function call(method: string, path: string, body?: unknown) {
  let response: Response;
  try {
    response = await fetch(`${env.jsonServerUrl}${path}`, {
      method,
      cache: "no-store",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("JSON-сервер недоступний");
  }
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`JSON-сервер повернув ${response.status}`);
  return response.json();
}

function qs(query?: Query) {
  if (!query || Object.keys(query).length === 0) return "";
  return `?${new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)]))}`;
}

export async function jsList<T>(resource: string, query?: Query) {
  return ((await call("GET", `/${resource}${qs(query)}`)) ?? []) as T[];
}

export async function jsGet<T>(resource: string, id: number) {
  return ((await call("GET", `/${resource}/${id}`)) ?? undefined) as T | undefined;
}

export async function jsCreate<T>(resource: string, body: unknown) {
  return (await call("POST", `/${resource}`, body)) as T;
}

export async function jsReplace<T>(resource: string, id: number, body: unknown) {
  return ((await call("PUT", `/${resource}/${id}`, body)) ?? undefined) as T | undefined;
}

export async function jsPatch<T>(resource: string, id: number, body: unknown) {
  return ((await call("PATCH", `/${resource}/${id}`, body)) ?? undefined) as T | undefined;
}

export async function jsRemove(resource: string, id: number) {
  return (await call("DELETE", `/${resource}/${id}`)) !== null;
}
