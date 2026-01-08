import { execSync } from 'child_process';
import type { AppConfig } from '../types/index.js';
import { AuthService } from '../services/auth-service.js';

/**
 * 从 npm config 读取配置
 * 遵循 KISS 原则：简单直接的配置读取
 */
export class NpmConfigReader {
  private static readonly AUTH_TOKEN_KEY = 'mcp-auth-token';
  private static readonly USERNAME_KEY = 'mcp-username';
  private static readonly PASSWORD_KEY = 'mcp-password';

  // Token 缓存（内存缓存）
  private static cachedToken: string | null = null;

  /**
   * 从 npm config 或环境变量获取配置值
   */
  private static getConfigValue(key: string, envKey: string): string | undefined {
    try {
      const value = execSync(`npm config get ${key}`, {
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe']
      }).trim();

      if (value && value !== 'undefined') {
        return value;
      }
    } catch (error) {
      // 忽略错误，继续尝试环境变量
    }

    return process.env[envKey];
  }

  /**
   * 获取认证 token（不进行登录，仅返回已配置的 token）
   * 优先级：缓存 token > MCP_AUTH_TOKEN > null
   */
  static getAuthTokenSync(): string | null {
    // 首先检查缓存
    if (this.cachedToken) {
      return this.cachedToken;
    }

    // 尝试从配置获取 token
    const token = this.getConfigValue(this.AUTH_TOKEN_KEY, 'MCP_AUTH_TOKEN');
    if (token) {
      this.cachedToken = token;
      return token;
    }

    return null;
  }

  /**
   * 刷新 token（使用用户名密码登录）
   */
  static async refreshAuthToken(): Promise<string> {
    const username = this.getConfigValue(this.USERNAME_KEY, 'MCP_USERNAME');
    const password = this.getConfigValue(this.PASSWORD_KEY, 'MCP_PASSWORD');

    if (!username || !password) {
      throw new Error(
        `无法刷新 token：用户名密码未配置。\n` +
        `请配置：npm config set ${this.USERNAME_KEY} <username> 和 npm config set ${this.PASSWORD_KEY} <password>\n` +
        `或设置环境变量 MCP_USERNAME 和 MCP_PASSWORD`
      );
    }

    // 使用用户名密码登录获取 token
    const apiBaseUrl = process.env.MCP_API_BASEURL || 'http://localhost:9631';
    const platform = process.env.MCP_PLATFORM || 'ZSSY_PORTAL';

    try {
      const token = await AuthService.login(username, password, apiBaseUrl, platform);
      // 更新缓存
      this.cachedToken = token;
      return token;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      throw new Error(`刷新 token 失败: ${errorMessage}`);
    }
  }

  /**
   * 更新缓存的 token
   */
  static setCachedToken(token: string): void {
    this.cachedToken = token;
  }

  /**
   * 清除缓存的 token
   */
  static clearCachedToken(): void {
    this.cachedToken = null;
  }

  /**
   * 获取完整应用配置（不进行登录，仅返回已配置的 token）
   */
  static getConfigSync(): Omit<AppConfig, 'authToken'> & { authToken: string | null } {
    const authToken = this.getAuthTokenSync();

    return {
      authToken,
      apiBaseUrl: process.env.MCP_API_BASEURL || 'http://localhost:9631',
      platform: process.env.MCP_PLATFORM || 'ZSSY_PORTAL',
      tenant: process.env.MCP_TENANT || 'ZSTAX'
    };
  }
}
