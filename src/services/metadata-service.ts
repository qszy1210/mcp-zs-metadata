import { HttpClient } from './http-client.js';
import type { MetadataResponse, ObjectType, Field, FieldSchema, AppConfig } from '../types/index.js';
import { NpmConfigReader } from '../config/npm-config.js';

/**
 * 元数据服务
 * 遵循单一职责原则：专注于元数据 API 调用
 */
export class MetadataService {
  private configPromise: Promise<AppConfig>;

  constructor() {
    // 初始化时获取配置（异步）
    this.configPromise = NpmConfigReader.getConfig();
  }

  /**
   * 获取配置（确保已初始化）
   */
  private async getConfig(): Promise<AppConfig> {
    return this.configPromise;
  }

  /**
   * 通用请求头
   */
  private async getHeaders() {
    const config = await this.getConfig();
    return {
      'Authorization': config.authToken,
      'X-Request-Platform': config.platform,
      'X-Request-Tenant': config.tenant
    };
  }

  /**
   * 获取元数据 bundle（所有元数据）
   */
  async getMetadataBundle(params?: Record<string, string>): Promise<MetadataResponse> {
    const config = await this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/bundle`;

    return HttpClient.request<MetadataResponse>({
      url,
      method: 'GET',
      headers: await this.getHeaders(),
      params
    });
  }

  /**
   * 获取指定对象类型的元数据 bundle
   */
  async getObjectTypeMetadataBundle(
    objectTypeName: string,
    withRefObject: boolean = false
  ): Promise<MetadataResponse> {
    const config = await this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/bundle/${objectTypeName}`;

    return HttpClient.request<MetadataResponse>({
      url,
      method: 'GET',
      headers: await this.getHeaders(),
      params: { withRefObject: String(withRefObject) }
    });
  }

  /**
   * 获取指定对象类型
   */
  async getObjectType(objectName: string, withDetail: boolean = false): Promise<ObjectType> {
    const config = await this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/objectTypes/${objectName}`;

    return HttpClient.request<ObjectType>({
      url,
      method: 'GET',
      headers: await this.getHeaders(),
      params: { withDetail: String(withDetail) }
    });
  }

  /**
   * 获取指定对象类型的字段列表
   */
  async getObjectFields(objectName: string): Promise<Field[]> {
    const config = await this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/objectTypes/${objectName}/fields`;

    return HttpClient.request<Field[]>({
      url,
      method: 'GET',
      headers: await this.getHeaders()
    });
  }

  /**
   * 获取指定字段的数据范围
   */
  async getFieldDataRange(objectTypeName: string, fieldName: string): Promise<any[]> {
    const config = await this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/fieldDataRange/${objectTypeName}/${fieldName}`;

    return HttpClient.request<any[]>({
      url,
      method: 'GET',
      headers: await this.getHeaders()
    });
  }

  /**
   * 获取指定字段模式的元数据信息
   */
  async getFieldSchema(fieldSchemaId: string): Promise<FieldSchema> {
    const config = await this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/fieldSchemas/${fieldSchemaId}`;

    return HttpClient.request<FieldSchema>({
      url,
      method: 'GET',
      headers: await this.getHeaders()
    });
  }

  /**
   * 刷新服务端元数据缓存
   */
  async refreshCache(): Promise<boolean> {
    const config = await this.getConfig();
    const url = `${config.apiBaseUrl}/api/enterprise/sys/metadata/refreshCache`;

    return HttpClient.request<boolean>({
      url,
      method: 'POST',
      headers: await this.getHeaders()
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
    const config = await this.getConfig();
    // 支持自定义字典服务地址，否则使用默认地址
    const baseUrl = dictBaseUrl || config.apiBaseUrl;
    const url = `${baseUrl}/api/authority/system/dict-data/list-all-simple`;

    return HttpClient.request<any[]>({
      url,
      method: 'GET',
      headers: await this.getHeaders()
    });
  }
}
