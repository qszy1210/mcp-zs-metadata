import { HttpClient, UnauthorizedError } from './http-client.js';
import type { MetadataResponse, ObjectType, Field, FieldSchema, AppConfig } from '../types/index.js';
import { NpmConfigReader } from '../config/npm-config.js';

/**
 * 元数据服务
 * 遵循单一职责原则：专注于元数据 API 调用
 */
export class MetadataService {
  private config: Omit<AppConfig, 'authToken'> & { authToken: string | null };

  constructor() {
    // 初始化时获取配置（同步，不进行登录）
    this.config = NpmConfigReader.getConfigSync();
  }

  /**
   * 获取配置
   */
  private getConfig(): Omit<AppConfig, 'authToken'> & { authToken: string | null } {
    return this.config;
  }

  /**
   * 刷新 token 并更新配置
   */
  private async refreshToken(): Promise<void> {
    const newToken = await NpmConfigReader.refreshAuthToken();
    this.config = {
      ...this.config,
      authToken: newToken
    };
  }

  /**
   * 通用请求头（同步版本，仅在有 token 时使用）
   */
  private getHeadersSync() {
    const config = this.getConfig();
    if (!config.authToken) {
      throw new Error('未配置认证 token，请配置 MCP_AUTH_TOKEN 或用户名密码');
    }
    return {
      'Authorization': config.authToken,
      'X-Request-Platform': config.platform,
      'X-Request-Tenant': config.tenant
    };
  }

  /**
   * 确保有有效的 token（如果没有则尝试登录获取）
   */
  private async ensureAuthToken(): Promise<void> {
    if (!this.config.authToken) {
      // 没有 token，尝试使用用户名密码登录
      await this.refreshToken();
    }
  }

  /**
   * 通用请求头（异步版本，会自动尝试获取 token）
   */
  private async getHeaders() {
    await this.ensureAuthToken();
    return this.getHeadersSync();
  }

  /**
   * 执行请求，自动处理 401 错误并刷新 token
   * 透明处理认证，外部调用者无需关心 token 状态
   */
  private async executeRequest<T>(
    requestBuilder: () => Promise<T>
  ): Promise<T> {
    try {
      return await requestBuilder();
    } catch (error) {
      // 如果是 401 错误，尝试刷新 token 并重试
      if (error instanceof UnauthorizedError) {
        try {
          // 清除旧的缓存 token，强制重新登录获取新 token
          NpmConfigReader.clearCachedToken();
          await this.refreshToken();
          // 重新执行请求（requestBuilder 内部会重新获取 headers，使用新的 token）
          return await requestBuilder();
        } catch (refreshError) {
          throw new Error(
            `Token 刷新失败: ${refreshError instanceof Error ? refreshError.message : '未知错误'}`
          );
        }
      }
      throw error;
    }
  }

  /**
   * 获取元数据 bundle（所有元数据）
   */
  async getMetadataBundle(params?: Record<string, string>): Promise<MetadataResponse> {
    const config = this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/bundle`;

    return this.executeRequest(async () => {
      const headers = await this.getHeaders();
      return HttpClient.request<MetadataResponse>({
        url,
        method: 'GET',
        headers,
        params
      });
    });
  }

  /**
   * 获取指定对象类型的元数据 bundle
   */
  async getObjectTypeMetadataBundle(
    objectTypeName: string,
    withRefObject: boolean = false
  ): Promise<MetadataResponse> {
    const config = this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/bundle/${objectTypeName}`;

    return this.executeRequest(async () => {
      const headers = await this.getHeaders();
      return HttpClient.request<MetadataResponse>({
        url,
        method: 'GET',
        headers,
        params: { withRefObject: String(withRefObject) }
      });
    });
  }

  /**
   * 获取指定对象类型
   */
  async getObjectType(objectName: string, withDetail: boolean = false): Promise<ObjectType> {
    const config = this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/objectTypes/${objectName}`;

    return this.executeRequest(async () => {
      const headers = await this.getHeaders();
      return HttpClient.request<ObjectType>({
        url,
        method: 'GET',
        headers,
        params: { withDetail: String(withDetail) }
      });
    });
  }

  /**
   * 获取指定对象类型的字段列表
   */
  async getObjectFields(objectName: string): Promise<Field[]> {
    const config = this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/objectTypes/${objectName}/fields`;

    return this.executeRequest(async () => {
      const headers = await this.getHeaders();
      return HttpClient.request<Field[]>({
        url,
        method: 'GET',
        headers
      });
    });
  }

  /**
   * 获取指定字段的数据范围
   */
  async getFieldDataRange(objectTypeName: string, fieldName: string): Promise<any[]> {
    const config = this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/fieldDataRange/${objectTypeName}/${fieldName}`;

    return this.executeRequest(async () => {
      const headers = await this.getHeaders();
      return HttpClient.request<any[]>({
        url,
        method: 'GET',
        headers
      });
    });
  }

  /**
   * 获取指定字段模式的元数据信息
   */
  async getFieldSchema(fieldSchemaId: string): Promise<FieldSchema> {
    const config = this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/fieldSchemas/${fieldSchemaId}`;

    return this.executeRequest(async () => {
      const headers = await this.getHeaders();
      return HttpClient.request<FieldSchema>({
        url,
        method: 'GET',
        headers
      });
    });
  }

  /**
   * 刷新服务端元数据缓存
   */
  async refreshCache(): Promise<boolean> {
    const config = this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/refreshCache`;

    return this.executeRequest(async () => {
      const headers = await this.getHeaders();
      return HttpClient.request<boolean>({
        url,
        method: 'POST',
        headers
      });
    });
  }

  /**
   * 获取特定元数据（带 ID）- 保留向后兼容
   * @deprecated 使用 getObjectType 或其他具体方法
   */
  async getMetadataById(id: string): Promise<MetadataResponse> {
    return this.getMetadataBundle({ id });
  }

  /**
   * 获取所有简单字典数据
   */
  async getAllDictData(dictBaseUrl?: string): Promise<any[]> {
    const config = this.getConfig();
    // 支持自定义字典服务地址，否则使用默认地址
    const baseUrl = dictBaseUrl || config.apiBaseUrl;
    const url = `${baseUrl}/api/authority/system/dict-data/list-all-simple`;

    return this.executeRequest(async () => {
      const headers = await this.getHeaders();
      return HttpClient.request<any[]>({
        url,
        method: 'GET',
        headers
      });
    });
  }
}
