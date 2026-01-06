import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  GetMetadataTool,
  GetObjectTypeMetadataTool,
  GetObjectTypeTool,
  GetObjectFieldsTool,
  GetFieldDataRangeTool,
  GetFieldSchemaTool,
  RefreshCacheTool
} from './tools/index.js';
import { MetadataService } from './services/metadata-service.js';

/**
 * MCP 服务器配置
 * 遵循 SOLID 原则：依赖注入、单一职责
 */
export class MCPServer {
  private readonly server: Server;
  private readonly metadataService: MetadataService;
  private readonly tools: Map<string, any>;

  constructor() {
    // 初始化服务
    this.metadataService = new MetadataService();

    // 初始化所有工具
    this.tools = new Map([
      ['get_metadata', new GetMetadataTool(this.metadataService)],
      ['get_object_type_metadata', new GetObjectTypeMetadataTool(this.metadataService)],
      ['get_object_type', new GetObjectTypeTool(this.metadataService)],
      ['get_object_fields', new GetObjectFieldsTool(this.metadataService)],
      ['get_field_data_range', new GetFieldDataRangeTool(this.metadataService)],
      ['get_field_schema', new GetFieldSchemaTool(this.metadataService)],
      ['refresh_metadata_cache', new RefreshCacheTool(this.metadataService)]
    ]);

    // 创建 MCP 服务器实例
    this.server = new Server(
      {
        name: 'mcp-metadata-server',
        version: '1.0.0'
      },
      {
        capabilities: {
          tools: {} // 声明支持工具
        }
      }
    );

    this.setupHandlers();
  }

  /**
   * 设置处理器
   */
  private setupHandlers(): void {
    // 注册工具列表处理器
    this.server.setRequestHandler(
      'tools/list',
      async () => {
        return {
          tools: Array.from(this.tools.values()).map(tool => tool.definition)
        };
      }
    );

    // 注册工具调用处理器
    this.server.setRequestHandler(
      'tools/call',
      async (request) => {
        const { name, arguments: args } = request.params;

        const tool = this.tools.get(name);

        if (tool) {
          return await tool.execute(args);
        }

        // 未知工具
        return {
          content: [{
            type: 'text',
            text: `未知工具: ${name}`
          }],
          isError: true
        };
      }
    );
  }

  /**
   * 启动服务器
   */
  async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);

    // 错误处理
    this.server.onerror = (error) => {
      console.error('[MCP Server Error]', error);
    };

    // 优雅关闭
    process.on('SIGINT', async () => {
      await this.server.close();
      process.exit(0);
    });
  }
}
