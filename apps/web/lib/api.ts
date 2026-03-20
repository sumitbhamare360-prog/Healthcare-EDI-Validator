import { ParseResult, TranslationResult, ValidationResult } from "@/types/edi";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

type ApiFetchOptions = RequestInit & { responseType?: "json" | "arrayBuffer" | "text" };

export async function apiFetch<T>(path: string, options?: ApiFetchOptions): Promise<T> {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";
  const url = path.startsWith("http") ? path : `${base}${path}`;
  const { responseType, ...fetchOptions } = options ?? {};
  const res = await fetch(url, fetchOptions);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.error ?? `HTTP ${res.status}`);
  }
  if (responseType === "arrayBuffer") {
    return (await res.arrayBuffer()) as T;
  }
  if (responseType === "text") {
    return (await res.text()) as T;
  }
  return res.json() as Promise<T>;
}

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  const fromStorage = localStorage.getItem("sb-access-token");
  if (fromStorage) return fromStorage;
  const cookieToken = document.cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith("sb-access-token="));
  return cookieToken ? cookieToken.replace("sb-access-token=", "") : null;
}

function withAuth(headers: HeadersInit = {}): HeadersInit {
  const token = getAuthToken();
  return token ? { ...headers, Authorization: `Bearer ${token}` } : headers;
}

export async function uploadFile(file: File): Promise<{ fileId: string }> {
  const form = new FormData();
  form.append("file", file);
  return apiFetch<{ fileId: string }>("/upload", { method: "POST", body: form, headers: withAuth() });
}

export async function parseByFileId(fileId: string): Promise<ParseResult> {
  return apiFetch<ParseResult>("/parse", {
    method: "POST",
    headers: withAuth({ "Content-Type": "application/json" }),
    body: JSON.stringify({ fileId }),
  });
}

export async function validateEdi(transaction_type: string, segments: unknown[], fileId?: string): Promise<ValidationResult> {
  return apiFetch<ValidationResult>("/validate", {
    method: "POST",
    headers: withAuth({ "Content-Type": "application/json" }),
    body: JSON.stringify({ transaction_type, segments, fileId }),
  });
}

export async function askAi(
  question: string,
  transaction_type: string,
  segment: string,
  error: string,
  value?: string | null,
  context?: { element?: string; loop_name?: string },
): Promise<{ explanation: string; suggested_fix: string }> {
  return apiFetch<{ explanation: string; suggested_fix: string }>("/chat", {
    method: "POST",
    headers: withAuth({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      question,
      transaction_type,
      segment,
      element: context?.element,
      loop_name: context?.loop_name,
      error,
      value: value ?? "",
    }),
  });
}

export async function translateEdi(parsed: ParseResult, options?: { issues?: ValidationResult["issues"] }): Promise<TranslationResult> {
  return apiFetch<TranslationResult>("/translate", {
    method: "POST",
    headers: withAuth({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      transaction_type: parsed.transaction_type,
      parsed,
      issues: options?.issues ?? undefined,
    }),
  });
}

export async function getDashboardData(type: "837" | "835" | "834"): Promise<unknown> {
  return apiFetch<unknown>(`/dashboard/${type}`, { headers: withAuth() });
}

export async function getAiProvider(): Promise<{ provider: "ollama" | "gemini"; model: string }> {
  return apiFetch<{ provider: "ollama" | "gemini"; model: string }>("/ai-provider", { headers: withAuth() });
}

export async function getUploadMeta(fileId: string): Promise<{ fileName: string; uploadedAt: string }> {
  return apiFetch<{ fileName: string; uploadedAt: string }>(`/upload/${fileId}`, { headers: withAuth() });
}

export async function getStorageMode(): Promise<{ mode: "supabase" | "memory" }> {
  return apiFetch<{ mode: "supabase" | "memory" }>("/config/storage-mode", { headers: withAuth() });
}
