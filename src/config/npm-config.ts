import { execSync } from 'child_process';
import type { AppConfig } from '../types/index.js';

/**
 * 从 npm config 读取配置
 * 遵循 KISS 原则：简单直接的配置读取
 */
export class NpmConfigReader {
  private static readonly AUTH_TOKEN_KEY = 'mcp-auth-token';

  /**
   * 获取认证 token
   */
  static getAuthToken(): string {
    try {
      const token = execSync(`npm config get ${this.AUTH_TOKEN_KEY}`, {
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe'] // 抑制错误输出
      }).trim();

      if (!token || token === 'undefined') {
        throw new Error(
          `认证 token 未配置。\n` +
          `请运行: npm config set ${this.AUTH_TOKEN_KEY} <your-token>\n` +
          `或设置环境变量: MCP_AUTH_TOKEN`
        );
      }

      return token;
    } catch (error) {
      // 降级到环境变量
      const envToken = process.env.MCP_AUTH_TOKEN;
      if (envToken) {
        return envToken;
      }

      throw new Error(
        `无法读取认证 token。\n` +
        `请运行: npm config set ${this.AUTH_TOKEN_KEY} <your-token>\n` +
        `或设置环境变量: MCP_AUTH_TOKEN`
      );
    }
  }

  /**
   * 获取完整应用配置
   */
  static getConfig(): AppConfig {
    return {
      authToken: this.getAuthToken(),
      apiBaseUrl: process.env.MCP_API_BASEURL || 'http://localhost:9631',
      platform: process.env.MCP_PLATFORM || 'ZSSY_PORTAL',
      tenant: process.env.MCP_TENANT || 'ZSTAX'
    };
  }
}
