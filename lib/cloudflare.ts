import axios, { AxiosInstance } from "axios";

const CF_BASE = "https://api.cloudflare.com/client/v4";

export function cfClient(apiToken: string): AxiosInstance {
 return axios.create({
 baseURL: CF_BASE,
 headers: { Authorization: `Bearer ${apiToken}`, "Content-Type": "application/json" },
 timeout: 20000,
 });
}

export interface CfResponse<T> {
 success: boolean;
 errors: { code: number; message: string }[];
 messages: unknown[];
 result: T;
 result_info?: { page: number; per_page: number; total_count: number };
}

export async function cfRequest<T>(
 apiToken: string,
 method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
 path: string,
 data?: unknown
): Promise<T> {
 const client = cfClient(apiToken);
 const res = await client.request<CfResponse<T>>({ method, url: path, data });
 if (!res.data.success) {
 const msg = res.data.errors?.map((e) => `[${e.code}] ${e.message}`).join("; ") || "unknown CF error";
 throw new Error(msg);
 }
 return res.data.result;
}

export async function pMapLimit<T, R>(
 items: T[],
 limit: number,
 fn: (item: T, index: number) => Promise<R>
): Promise<R[]> {
 const results: R[] = new Array(items.length);
 let cursor = 0;
 async function worker() {
 while (cursor < items.length) {
 const idx = cursor++;
 results[idx] = await fn(items[idx], idx);
 }
 }
 await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
 return results;
}