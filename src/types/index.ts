/**
 * 对象类型
 */
export interface ObjectType {
  name: string;
  label?: string;
  description?: string;
  [key: string]: any;
}

/**
 * 字段定义
 */
export interface Field {
  name: string;
  label?: string;
  type?: string;
  required?: boolean;
  [key: string]: any;
}

/**
 * 字段模式
 */
export interface FieldSchema {
  id: string;
  name: string;
  type: string;
  [key: string]: any;
}

/**
 * 元数据 bundle
 */
export interface MetadataBundle {
  objectTypes?: ObjectType[];
  fields?: Field[];
  fieldSchemas?: FieldSchema[];
  version?: string;
  [key: string]: any;
}

/**
 * 元数据 API 响应接口
 */
export interface MetadataResponse {
  // 根据实际 API 响应结构调整
  [key: string]: any;
}

/**
 * HTTP 请求配置
 */
export interface HttpRequestConfig {
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  params?: Record<string, string>;
  body?: string;
}

/**
 * MCP 工具输入参数
 */
export interface MetadataToolInput {
  // 可添加查询参数
  [key: string]: any;
}

/**
 * 应用配置接口
 */
export interface AppConfig {
  authToken: string;
  apiBaseUrl: string;
  platform: string;
  tenant: string;
}

/**
 * 登录请求参数
 */
export interface LoginRequest {
  username: string;
  password: string;
  smsCode?: string;
  captchaId?: string;
  loginType?: number;
  platform: string;
  clientType?: string;
}

/**
 * 登录响应数据
 */
export interface LoginResponseData {
  accessToken: string;
  refreshToken: string;
  expiresTime: number;
  userId: string;
  tenantCode: string;
  user: any;
}

/**
 * 登录响应
 */
export interface LoginResponse {
  code: number;
  msg: string;
  data: LoginResponseData;
}
