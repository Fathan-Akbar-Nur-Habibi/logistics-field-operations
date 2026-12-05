import { tokenStorage } from "@/features/auth/lib/token-storage";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export class ApiError extends Error {constructor(
    message: string, public readonly status: number,public readonly data?: unknown
  ) 
  {
    super(message);
    this.name = "ApiError";
  }
}

type ApiRequestOptions = Omit<RequestInit, "body"> & {body?: unknown;};

export async function apiRequest<T>(endpoint: string,options: ApiRequestOptions = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL not yet configured.");
  }

  const url = `${API_BASE_URL.replace(/\/+$/, "")}/${endpoint.replace(/^\/+/, "")}`;

  const headers = new Headers(options.headers);
  const token = tokenStorage.getToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let body: BodyInit | undefined;

  if (options.body !== undefined) {
    if (
      options.body instanceof FormData ||
      options.body instanceof Blob ||
      typeof options.body === "string"
    ) {
      body = options.body;
    } else {
      body = JSON.stringify(options.body);

      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
    }
  }

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const response = await fetch(url, {...options,headers,body,cache: options.cache ?? "no-store",});

  if (response.status === 204) {return undefined as T;}
  const contentType = response.headers.get("content-type");
  const isJson = contentType?.includes("json");
  const responseData: unknown = isJson
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    let message = `Request failed with the following status ${response.status}`;

    if (
      responseData &&
      typeof responseData === "object" &&
      "message" in responseData &&
      typeof responseData.message === "string"
    ) {
      message = responseData.message;
    } else if (
      responseData &&
      typeof responseData === "object" &&
      "title" in responseData &&
      typeof responseData.title === "string"
    ) {
      message = responseData.title;
    } else if (
      typeof responseData === "string" &&
      responseData.length > 0
    ) {
      message = responseData;
    }

    throw new ApiError(message, response.status, responseData);
  }

  return responseData as T;
}
