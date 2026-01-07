import { HttpClient } from './http-client.js';
import type { MetadataResponse, ObjectType, Field, FieldSchema } from '../types/index.js';
import { NpmConfigReader } from '../config/npm-config.js';

/**
 * 元数据服务
 * 遵循单一职责原则：专注于元数据 API 调用
 */
export class MetadataService {
  private readonly config = NpmConfigReader.getConfig();

  /**
   * 通用请求头
   */
  private getHeaders() {
    return {
      'Authorization': this.config.authToken,
      'X-Request-Platform': this.config.platform,
      'X-Request-Tenant': this.config.tenant
    };
  }

  /**
   * 获取元数据 bundle（所有元数据）
   */
  async getMetadataBundle(params?: Record<string, string>): Promise<MetadataResponse> {
    const url = `${this.config.apiBaseUrl}/api/enterprise/sys/metadata/bundle`;

    return HttpClient.request<MetadataResponse>({
      url,
      method: 'GET',
      headers: this.getHeaders(),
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
    const url = `${this.config.apiBaseUrl}/api/enterprise/sys/metadata/bundle/${objectTypeName}`;

    return HttpClient.request<MetadataResponse>({
      url,
      method: 'GET',
      headers: this.getHeaders(),
      params: { withRefObject: String(withRefObject) }
    });
  }

  /**
   * 获取指定对象类型
   */
  async getObjectType(objectName: string, withDetail: boolean = false): Promise<ObjectType> {
    const url = `${this.config.apiBaseUrl}/api/enterprise/sys/metadata/objectTypes/${objectName}`;

    return HttpClient.request<ObjectType>({
      url,
      method: 'GET',
      headers: this.getHeaders(),
      params: { withDetail: String(withDetail) }
    });
  }

  /**
   * 获取指定对象类型的字段列表
   */
  async getObjectFields(objectName: string): Promise<Field[]> {
    const url = `${this.config.apiBaseUrl}/api/enterprise/sys/metadata/objectTypes/${objectName}/fields`;

    return HttpClient.request<Field[]>({
      url,
      method: 'GET',
      headers: this.getHeaders()
    });
  }

  /**
   * 获取指定字段的数据范围
   */
  async getFieldDataRange(objectTypeName: string, fieldName: string): Promise<any[]> {
    const url = `${this.config.apiBaseUrl}/api/enterprise/sys/metadata/fieldDataRange/${objectTypeName}/${fieldName}`;

    return HttpClient.request<any[]>({
      url,
      method: 'GET',
      headers: this.getHeaders()
    });
  }

  /**
   * 获取指定字段模式的元数据信息
   */
  async getFieldSchema(fieldSchemaId: string): Promise<FieldSchema> {
    const url = `${this.config.apiBaseUrl}/api/enterprise/sys/metadata/fieldSchemas/${fieldSchemaId}`;

    return HttpClient.request<FieldSchema>({
      url,
      method: 'GET',
      headers: this.getHeaders()
    });
  }

  /**
   * 刷新服务端元数据缓存
   */
  async refreshCache(): Promise<boolean> {
    const url = `${this.config.apiBaseUrl}/api/enterprise/sys/metadata/refreshCache`;

    return HttpClient.request<boolean>({
      url,
      method: 'POST',
      headers: this.getHeaders()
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
    // 支持自定义字典服务地址，否则使用默认地址
    const baseUrl = dictBaseUrl || this.config.apiBaseUrl;
    const url = `${baseUrl}/authority/system/dict-data/list-all-simple`;

    // 字典服务需要特殊的请求头
    const headers = {
      ...this.getHeaders(),
      'Content-Type': 'application/x-www-form-urlencoded',
      'knife4j-gateway-code': 'ROOT',
      'Request-Origion': 'Knife4j'
    };

    return HttpClient.request<any[]>({
      url,
      method: 'GET',
      headers
    });
  }
}
