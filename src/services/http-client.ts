import fetch from 'node-fetch';
import type { HttpRequestConfig } from '../types/index.js';

/**
 * HTTP 客户端
 * 遵循 DRY 原则：统一的请求处理逻辑
 */
export class HttpClient {
  /**
   * 执行 HTTP 请求
   */
  static async request<T = any>(config: HttpRequestConfig): Promise<T> {
    const { url, method, headers = {}, params } = config;

    // 构建 URL（处理查询参数）
    let requestUrl = url;
    if (params && Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams(params);
      requestUrl = `${url}?${searchParams.toString()}`;
    }

    try {
      const response = await fetch(requestUrl, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        }
      });

      // 检查 HTTP 状态码
      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: ${response.statusText}\n` +
          `URL: ${requestUrl}`
        );
      }

      return await response.json() as T;
    } catch (error) {
      if (error instanceof Error) {
        // 网络错误或解析错误
        throw new Error(`请求失败: ${error.message}`);
      }
      throw error;
    }
  }
}
