import fetch from 'node-fetch';
import type { HttpRequestConfig } from '../types/index.js';

/**
 * 401 未授权错误
 * 用于标识需要刷新 token 的情况
 */
export class UnauthorizedError extends Error {
  constructor(message: string = '未授权，需要刷新 token') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

/**
 * HTTP 客户端
 * 遵循 DRY 原则：统一的请求处理逻辑
 */
export class HttpClient {
  /**
   * 执行 HTTP 请求
   */
  static async request<T = any>(config: HttpRequestConfig): Promise<T> {
    const { url, method, headers = {}, params, body } = config;

    // 构建 URL（处理查询参数）
    let requestUrl = url;
    if (params && Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams(params);
      requestUrl = `${url}?${searchParams.toString()}`;
    }

    // 构建请求头
    const requestHeaders: Record<string, string> = {
      ...headers
    };

    // 如果有 body，设置 Content-Type
    if (body) {
      requestHeaders['Content-Type'] = 'application/json';
    } else if (!headers['Content-Type']) {
      requestHeaders['Content-Type'] = 'application/json';
    }

    try {
      const fetchOptions: any = {
        method,
        headers: requestHeaders
      };

      // 如果有 body，添加到请求中
      if (body) {
        fetchOptions.body = body;
      }

      const response = await fetch(requestUrl, fetchOptions);

      // 检查 HTTP 状态码
      if (!response.ok) {
        // 401 错误需要特殊处理，抛出 UnauthorizedError
        if (response.status === 401) {
          throw new UnauthorizedError(
            `HTTP 401: 未授权，token 可能已过期\n` +
            `URL: ${requestUrl}`
          );
        }

        throw new Error(
          `HTTP ${response.status}: ${response.statusText}\n` +
          `URL: ${requestUrl}`
        );
      }

      return await response.json() as T;
    } catch (error) {
      // 如果是 UnauthorizedError，直接抛出
      if (error instanceof UnauthorizedError) {
        throw error;
      }

      if (error instanceof Error) {
        // 网络错误或解析错误
        throw new Error(`请求失败: ${error.message}`);
      }
      throw error;
    }
  }
}
