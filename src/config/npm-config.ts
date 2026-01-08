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
   * 获取认证 token
   * 优先级：MCP_AUTH_TOKEN > 用户名密码登录
   */
  static async getAuthToken(): Promise<string> {
    // 首先尝试直接获取 token
    const token = this.getConfigValue(this.AUTH_TOKEN_KEY, 'MCP_AUTH_TOKEN');
    if (token) {
      return token;
    }

    // 如果没有 token，尝试使用用户名密码登录
    const username = this.getConfigValue(this.USERNAME_KEY, 'MCP_USERNAME');
    const password = this.getConfigValue(this.PASSWORD_KEY, 'MCP_PASSWORD');

    if (!username || !password) {
      throw new Error(
        `认证配置未找到。\n` +
        `请配置以下之一：\n` +
        `1. Token: npm config set ${this.AUTH_TOKEN_KEY} <your-token> 或设置环境变量 MCP_AUTH_TOKEN\n` +
        `2. 用户名密码: npm config set ${this.USERNAME_KEY} <username> 和 npm config set ${this.PASSWORD_KEY} <password>\n` +
        `   或设置环境变量 MCP_USERNAME 和 MCP_PASSWORD`
      );
    }

    // 使用用户名密码登录获取 token
    const apiBaseUrl = process.env.MCP_API_BASEURL || 'http://localhost:9631';
    const platform = process.env.MCP_PLATFORM || 'ZSSY_PORTAL';

    try {
      return await AuthService.login(username, password, apiBaseUrl, platform);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      throw new Error(`自动登录失败: ${errorMessage}`);
    }
  }

  /**
   * 获取完整应用配置
   */
  static async getConfig(): Promise<AppConfig> {
    const authToken = await this.getAuthToken();

    return {
      authToken,
      apiBaseUrl: process.env.MCP_API_BASEURL || 'http://localhost:9631',
      platform: process.env.MCP_PLATFORM || 'ZSSY_PORTAL',
      tenant: process.env.MCP_TENANT || 'ZSTAX'
    };
  }
}
