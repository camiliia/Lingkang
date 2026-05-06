const PUBLIC_API_BASE = "https://camellia-cty.top/api";

function resolveApiBase() {
  if (typeof window === "undefined") return "http://127.0.0.1:18000/api";

  const { protocol, hostname, origin } = window.location;
  const isWebOrigin = protocol === "http:" || protocol === "https:";
  const isLocalRuntime = !isWebOrigin || !hostname || hostname === "localhost" || hostname === "127.0.0.1";

  if (!import.meta.env.DEV && isLocalRuntime) {
    return PUBLIC_API_BASE;
  }

  return `${origin}/api`;
}

const API_BASE = resolveApiBase();
const TOKEN_KEY = "lingkang_token";
let memoryToken = "";

export function getToken() {
  try {
    return window.localStorage?.getItem(TOKEN_KEY) || window.sessionStorage?.getItem(TOKEN_KEY) || memoryToken || "";
  } catch {
    return memoryToken || "";
  }
}

export function setToken(token) {
  memoryToken = token || "";
  try {
    if (token) {
      window.localStorage?.setItem(TOKEN_KEY, token);
      window.sessionStorage?.setItem(TOKEN_KEY, token);
    }
  } catch {
    try {
      if (token) window.sessionStorage?.setItem(TOKEN_KEY, token);
    } catch {
      // Token persistence is optional in restricted in-app browsers.
    }
  }
}

export function clearToken() {
  memoryToken = "";
  try {
    window.localStorage?.removeItem(TOKEN_KEY);
    window.sessionStorage?.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage failures.
  }
}

async function request(path, options = {}) {
  const { timeoutMs = 25000, ...fetchOptions } = options;
  const headers = new Headers(options.headers || {});
  const token = getToken();
  const controller = new AbortController();
  const timeout = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  const url = `${API_BASE}${path}`;

  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response;
  try {
    response = await fetch(url, {
      ...fetchOptions,
      headers,
      cache: "no-store",
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(`连接服务超时，请确认网络正常，电脑服务已启动。当前连接：${API_BASE}`);
    }
    throw new Error(`无法连接服务，请检查网络和服务状态。当前连接：${API_BASE}`);
  } finally {
    globalThis.clearTimeout(timeout);
  }

  if (response.status === 204) return null;

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text ? text.slice(0, 180) : "服务返回内容异常" };
  }

  if (!response.ok) {
    const message = data?.message || data?.detail || data?.error || "请求失败";
    throw new Error(message);
  }

  return data;
}

export const api = {
  baseUrl: API_BASE,
  health: () => request("/health", { timeoutMs: 8000 }),
  login: (payload) => request("/auth/login", { method: "POST", body: JSON.stringify(payload), timeoutMs: 25000 }),
  register: (payload) => request("/auth/register", { method: "POST", body: JSON.stringify(payload), timeoutMs: 25000 }),
  me: () => request("/auth/me"),
  list: (resource, profileId) =>
    request(`/${resource}${profileId ? `?profileId=${encodeURIComponent(profileId)}` : ""}`),
  create: (resource, payload) =>
    request(`/${resource}`, { method: "POST", body: JSON.stringify(payload) }),
  update: (resource, id, payload) =>
    request(`/${resource}/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  delete: (resource, id) => request(`/${resource}/${id}`, { method: "DELETE" }),
  upload: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request("/uploads", { method: "POST", body: form });
  },
  vision: (images) =>
    request("/ai/vision", { method: "POST", body: JSON.stringify({ images }) }),
  extractRecord: (profile, ocrText) =>
    request("/ai/record-extract", {
      method: "POST",
      body: JSON.stringify({ profile, ocrText }),
    }),
  summary: (payload) => request("/ai/summary", { method: "POST", body: JSON.stringify(payload) }),
  qa: (payload) => request("/ai/qa", { method: "POST", body: JSON.stringify(payload) }),
};

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
