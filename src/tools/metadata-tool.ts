import type { MetadataService } from '../services/metadata-service.js';

/**
 * MCP 工具：获取元数据 bundle（所有元数据）
 */
export class GetMetadataTool {
  constructor(private readonly metadataService: MetadataService) {}

  get definition() {
    return {
      name: 'get_metadata',
      description: '从企业系统获取所有元数据 bundle，包含 ObjectType、Field、FieldSchema、ObjectRelationship',
      inputSchema: {
        type: 'object' as const,
        properties: {
          version: {
            type: 'string' as const,
            description: '客户端元数据缓存版本。如果为空则返回最新版本，如果与服务端版本一致则只返回版本号'
          }
        }
      }
    };
  }

  async execute(args: Record<string, unknown>) {
    try {
      const params: Record<string, string> = {};

      if (args.version && typeof args.version === 'string') {
        params.version = args.version;
      }

      const data = await this.metadataService.getMetadataBundle(
        Object.keys(params).length > 0 ? params : undefined
      );

      return {
        content: [{
          type: 'text',
          text: JSON.stringify(data, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      return {
        content: [{
          type: 'text',
          text: `获取元数据失败: ${errorMessage}`
        }],
        isError: true
      };
    }
  }
}

/**
 * MCP 工具：获取指定对象类型的元数据 bundle
 */
export class GetObjectTypeMetadataTool {
  constructor(private readonly metadataService: MetadataService) {}

  get definition() {
    return {
      name: 'get_object_type_metadata',
      description: '获取指定对象类型的元数据 bundle，包含 ObjectType、Field、FieldSchema、ObjectRelationship',
      inputSchema: {
        type: 'object' as const,
        properties: {
          objectTypeName: {
            type: 'string' as const,
            description: '对象类型名称，例如：User, Order, Product'
          },
          withRefObject: {
            type: 'boolean' as const,
            description: '是否包含引用对象的元数据'
          }
        },
        required: ['objectTypeName']
      }
    };
  }

  async execute(args: Record<string, unknown>) {
    try {
      if (!args.objectTypeName || typeof args.objectTypeName !== 'string') {
        throw new Error('objectTypeName 参数必须提供');
      }

      const withRefObject = args.withRefObject === true;

      const data = await this.metadataService.getObjectTypeMetadataBundle(
        args.objectTypeName,
        withRefObject
      );

      return {
        content: [{
          type: 'text',
          text: JSON.stringify(data, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      return {
        content: [{
          type: 'text',
          text: `获取对象类型元数据失败: ${errorMessage}`
        }],
        isError: true
      };
    }
  }
}

/**
 * MCP 工具：获取指定对象类型
 */
export class GetObjectTypeTool {
  constructor(private readonly metadataService: MetadataService) {}

  get definition() {
    return {
      name: 'get_object_type',
      description: '获取指定对象类型的元数据信息，包括对象的基本信息、描述等',
      inputSchema: {
        type: 'object' as const,
        properties: {
          objectName: {
            type: 'string' as const,
            description: '对象名称，例如：User, Order, Product'
          },
          withDetail: {
            type: 'boolean' as const,
            description: '是否包含详细信息（如字段列表等）'
          }
        },
        required: ['objectName']
      }
    };
  }

  async execute(args: Record<string, unknown>) {
    try {
      if (!args.objectName || typeof args.objectName !== 'string') {
        throw new Error('objectName 参数必须提供');
      }

      const withDetail = args.withDetail === true;

      const data = await this.metadataService.getObjectType(args.objectName, withDetail);

      return {
        content: [{
          type: 'text',
          text: JSON.stringify(data, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      return {
        content: [{
          type: 'text',
          text: `获取对象类型失败: ${errorMessage}`
        }],
        isError: true
      };
    }
  }
}

/**
 * MCP 工具：获取指定对象类型的字段列表
 */
export class GetObjectFieldsTool {
  constructor(private readonly metadataService: MetadataService) {}

  get definition() {
    return {
      name: 'get_object_fields',
      description: '获取指定对象类型的所有字段列表，包括字段名、类型、是否必填等信息',
      inputSchema: {
        type: 'object' as const,
        properties: {
          objectName: {
            type: 'string' as const,
            description: '对象名称，例如：User, Order, Product'
          }
        },
        required: ['objectName']
      }
    };
  }

  async execute(args: Record<string, unknown>) {
    try {
      if (!args.objectName || typeof args.objectName !== 'string') {
        throw new Error('objectName 参数必须提供');
      }

      const data = await this.metadataService.getObjectFields(args.objectName);

      return {
        content: [{
          type: 'text',
          text: JSON.stringify(data, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      return {
        content: [{
          type: 'text',
          text: `获取对象字段列表失败: ${errorMessage}`
        }],
        isError: true
      };
    }
  }
}

/**
 * MCP 工具：获取指定字段的数据范围
 */
export class GetFieldDataRangeTool {
  constructor(private readonly metadataService: MetadataService) {}

  get definition() {
    return {
      name: 'get_field_data_range',
      description: '获取指定对象类型的字段数据范围，用于了解字段的可选值或数据分布',
      inputSchema: {
        type: 'object' as const,
        properties: {
          objectTypeName: {
            type: 'string' as const,
            description: '对象类型名称'
          },
          fieldName: {
            type: 'string' as const,
            description: '字段名称'
          }
        },
        required: ['objectTypeName', 'fieldName']
      }
    };
  }

  async execute(args: Record<string, unknown>) {
    try {
      if (!args.objectTypeName || typeof args.objectTypeName !== 'string') {
        throw new Error('objectTypeName 参数必须提供');
      }
      if (!args.fieldName || typeof args.fieldName !== 'string') {
        throw new Error('fieldName 参数必须提供');
      }

      const data = await this.metadataService.getFieldDataRange(
        args.objectTypeName,
        args.fieldName
      );

      return {
        content: [{
          type: 'text',
          text: JSON.stringify(data, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      return {
        content: [{
          type: 'text',
          text: `获取字段数据范围失败: ${errorMessage}`
        }],
        isError: true
      };
    }
  }
}

/**
 * MCP 工具：获取指定字段模式的元数据信息
 */
export class GetFieldSchemaTool {
  constructor(private readonly metadataService: MetadataService) {}

  get definition() {
    return {
      name: 'get_field_schema',
      description: '获取指定字段模式（FieldSchema）的详细元数据信息，包括字段类型、验证规则、显示格式等',
      inputSchema: {
        type: 'object' as const,
        properties: {
          fieldSchemaId: {
            type: 'string' as const,
            description: '字段模式 ID'
          }
        },
        required: ['fieldSchemaId']
      }
    };
  }

  async execute(args: Record<string, unknown>) {
    try {
      if (!args.fieldSchemaId || typeof args.fieldSchemaId !== 'string') {
        throw new Error('fieldSchemaId 参数必须提供');
      }

      const data = await this.metadataService.getFieldSchema(args.fieldSchemaId);

      return {
        content: [{
          type: 'text',
          text: JSON.stringify(data, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      return {
        content: [{
          type: 'text',
          text: `获取字段模式失败: ${errorMessage}`
        }],
        isError: true
      };
    }
  }
}

/**
 * MCP 工具：刷新服务端元数据缓存
 */
export class RefreshCacheTool {
  constructor(private readonly metadataService: MetadataService) {}

  get definition() {
    return {
      name: 'refresh_metadata_cache',
      description: '刷新服务端元数据缓存，用于在元数据更新后同步最新数据',
      inputSchema: {
        type: 'object' as const,
        properties: {}
      }
    };
  }

  async execute(args: Record<string, unknown>) {
    try {
      const result = await this.metadataService.refreshCache();

      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            success: result,
            message: result ? '元数据缓存刷新成功' : '元数据缓存刷新失败'
          }, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      return {
        content: [{
          type: 'text',
          text: `刷新元数据缓存失败: ${errorMessage}`
        }],
        isError: true
      };
    }
  }
}

/**
 * MCP 工具：获取所有字典数据
 */
export class GetAllDictDataTool {
  constructor(private readonly metadataService: MetadataService) {}

  get definition() {
    return {
      name: 'get_all_dict_data',
      description: '获取系统中所有简单字典数据，包含字典编码、名称、值等信息',
      inputSchema: {
        type: 'object' as const,
        properties: {
          dictBaseUrl: {
            type: 'string' as const,
            description: '可选的字典服务地址。如果不提供，则使用默认的 API 基础 URL'
          }
        }
      }
    };
  }

  async execute(args: Record<string, unknown>) {
    try {
      const dictBaseUrl = args.dictBaseUrl && typeof args.dictBaseUrl === 'string'
        ? args.dictBaseUrl
        : undefined;

      const data = await this.metadataService.getAllDictData(dictBaseUrl);

      return {
        content: [{
          type: 'text',
          text: JSON.stringify(data, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      return {
        content: [{
          type: 'text',
          text: `获取字典数据失败: ${errorMessage}`
        }],
        isError: true
      };
    }
  }
}
