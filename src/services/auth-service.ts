import { HttpClient } from './http-client.js';
import type { LoginRequest, LoginResponse } from '../types/index.js';

/**
 * 认证服务
 * 处理登录和 token 获取逻辑
 */
export class AuthService {
  /**
   * 使用用户名密码登录获取 accessToken
   */
  static async login(
    username: string,
    password: string,
    apiBaseUrl: string,
    platform: string = 'ZSSY_PORTAL'
  ): Promise<string> {
    const url = `${apiBaseUrl}/api/oauth/auth/login`;

    const loginData: LoginRequest = {
      username,
      password,
      smsCode: '123',
      captchaId: '',
      loginType: 1,
      platform,
      clientType: 'PC'
    };

    try {
      const response = await HttpClient.request<LoginResponse>({
        url,
        method: 'POST',
        headers: {
          'X-Request-Platform': platform
        },
        body: JSON.stringify(loginData)
      });

      if (response.code === 200 && response.data?.accessToken) {
        return response.data.accessToken;
      }

      throw new Error(response.msg || '登录失败');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      throw new Error(`登录失败: ${errorMessage}`);
    }
  }
}

