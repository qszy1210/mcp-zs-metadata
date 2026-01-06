/**
 * MCP 工具接口
 */
export interface Tool {
  definition: ToolDefinition;
  execute(args: Record<string, unknown> | undefined): Promise<ToolResult>;
}

/**
 * 工具定义
 */
export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: ToolInputSchema;
}

/**
 * 工具输入模式
 */
export interface ToolInputSchema {
  type: 'object';
  properties?: Record<string, any>;
  required?: string[];
}

/**
 * 工具执行结果
 */
export interface ToolResult {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
  _meta?: Record<string, unknown>;
}
