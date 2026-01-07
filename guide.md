# MCP 开发指南

## 📋 目录

1. [项目分析](#项目分析)
2. [什么是 MCP？](#什么是-mcp)
3. [MCP 工作原理](#mcp-工作原理)
4. [开发步骤详解](#开发步骤详解)
5. [项目架构解析](#项目架构解析)
6. [常见问题](#常见问题)

---

## 项目分析

### 项目概述

这是一个 **MCP (Model Context Protocol) 服务器**项目，它的作用是：

- 🎯 **核心功能**：让 AI 助手（如 Claude、Cursor）能够调用企业元数据 API
- 🔌 **连接桥梁**：在 AI 助手和企业系统之间建立通信桥梁
- 🛠️ **提供工具**：为 AI 提供 8 个工具来查询和操作元数据

### 技术栈

```
Node.js (v18+)          # 运行环境
TypeScript 5.3+         # 开发语言
MCP SDK v1.25.1        # MCP 协议 SDK
node-fetch v3.3.2      # HTTP 请求库
```

### 项目结构

```
mcp-metadata/
├── src/                    # 源代码目录
│   ├── index.ts           # 入口文件（启动服务器）
│   ├── server.ts          # MCP 服务器核心（注册工具、处理请求）
│   ├── config/            # 配置模块
│   │   └── npm-config.ts  # 读取 npm config 和环境变量
│   ├── services/          # 业务服务层
│   │   ├── http-client.ts      # HTTP 请求封装
│   │   └── metadata-service.ts # 元数据 API 调用
│   ├── tools/             # MCP 工具定义
│   │   ├── metadata-tool.ts    # 8 个工具的实现
│   │   ├── tool-interface.ts  # 工具接口定义
│   │   └── index.ts            # 工具导出
│   └── types/             # TypeScript 类型定义
│       └── index.ts
├── build/                 # 编译后的 JavaScript 文件
├── package.json           # 项目配置和依赖
├── tsconfig.json          # TypeScript 配置
└── README.md              # 项目文档
```

### 核心模块说明

#### 1. **入口文件 (index.ts)**
- 最简单的启动逻辑
- 创建服务器实例并启动
- 使用 stdio（标准输入输出）进行通信

#### 2. **服务器核心 (server.ts)**
- 创建 MCP 服务器实例
- 注册所有工具（8个）
- 处理工具列表请求和工具调用请求
- 管理工具执行和错误处理

#### 3. **工具层 (tools/)**
- 每个工具都是一个类
- 实现 `Tool` 接口（包含 `definition` 和 `execute` 方法）
- `definition`：定义工具名称、描述、参数
- `execute`：执行工具逻辑，调用服务层

#### 4. **服务层 (services/)**
- `MetadataService`：封装所有元数据 API 调用
- `HttpClient`：统一的 HTTP 请求处理

#### 5. **配置层 (config/)**
- 从 npm config 或环境变量读取配置
- 包括认证 token、API 地址等

---

## 什么是 MCP？

### MCP 简介

**MCP (Model Context Protocol)** 是一个标准化的协议，用于：

- 🔗 **连接 AI 助手和外部系统**
- 🛠️ **让 AI 能够调用外部工具和 API**
- 📡 **通过标准协议进行通信**

### 为什么需要 MCP？

想象一下：

```
没有 MCP：
AI 助手 ❌ 无法访问企业系统
         ❌ 无法调用 API
         ❌ 无法获取实时数据

有了 MCP：
AI 助手 ✅ 可以调用工具
         ✅ 可以访问企业 API
         ✅ 可以获取元数据、字典等
```

### MCP 的工作流程

```
用户提问
   ↓
AI 助手（Claude/Cursor）
   ↓
MCP 协议通信（stdio）
   ↓
MCP 服务器（本项目）
   ↓
调用工具 → 执行业务逻辑
   ↓
调用企业 API
   ↓
返回结果给 AI
   ↓
AI 展示给用户
```

---

## MCP 工作原理

### 1. 通信方式：stdio（标准输入输出）

MCP 服务器通过 **stdio** 与 AI 助手通信：

```
AI 助手 ←→ stdin/stdout ←→ MCP 服务器
```

- **stdin**：AI 助手发送请求给服务器
- **stdout**：服务器返回响应给 AI 助手
- **stderr**：错误信息输出

### 2. 协议格式：JSON-RPC

所有通信都使用 JSON-RPC 格式：

**请求示例**：
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "get_object_fields",
    "arguments": {
      "objectName": "User"
    }
  }
}
```

**响应示例**：
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [{
      "type": "text",
      "text": "[字段列表的 JSON 数据]"
    }]
  }
}
```

### 3. 核心概念

#### 工具 (Tools)

工具是 MCP 服务器提供给 AI 的功能单元：

```typescript
interface Tool {
  definition: {
    name: string;              // 工具名称
    description: string;       // 工具描述（AI 用来理解工具用途）
    inputSchema: {             // 参数定义
      type: 'object';
      properties: {...};
      required: [...];
    };
  };
  execute(args): Promise<Result>;  // 执行逻辑
}
```

#### 工具列表请求

AI 助手启动时会请求工具列表：

```typescript
// AI 发送：tools/list
// 服务器返回：所有工具的 definition
```

#### 工具调用请求

AI 助手调用具体工具：

```typescript
// AI 发送：tools/call { name: "get_object_fields", arguments: {...} }
// 服务器执行：找到对应工具，调用 execute 方法
// 服务器返回：执行结果
```

### 4. 数据流向

```
┌─────────────┐
│  用户提问    │
│ "查看User字段"│
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  AI 助手     │
│ (Claude/Cursor)│
└──────┬──────┘
       │ MCP 协议 (stdio)
       │ JSON-RPC
       ▼
┌─────────────┐
│ MCP 服务器   │
│ (server.ts)  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  工具层      │
│ (GetObjectFieldsTool)│
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  服务层      │
│ (MetadataService)│
└──────┬──────┘
       │ HTTP 请求
       ▼
┌─────────────┐
│  企业 API    │
│ (元数据服务)  │
└──────┬──────┘
       │
       ▼ JSON 响应
┌─────────────┐
│  返回结果    │
│  给 AI 助手  │
└─────────────┘
```

---

## 开发步骤详解

### 第一步：环境准备

#### 1.1 安装 Node.js

确保安装了 Node.js v18 或更高版本：

```bash
node --version  # 应该 >= v18.0.0
```

#### 1.2 创建项目目录

```bash
mkdir mcp-my-server
cd mcp-my-server
```

#### 1.3 初始化项目

```bash
npm init -y
```

### 第二步：安装依赖

#### 2.1 安装核心依赖

```bash
npm install @modelcontextprotocol/sdk node-fetch
```

- `@modelcontextprotocol/sdk`：MCP 协议 SDK
- `node-fetch`：HTTP 请求库

#### 2.2 安装开发依赖

```bash
npm install -D typescript @types/node
```

- `typescript`：TypeScript 编译器
- `@types/node`：Node.js 类型定义

### 第三步：配置 TypeScript

创建 `tsconfig.json`：

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "outDir": "./build",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "build"]
}
```

### 第四步：创建项目结构

```bash
mkdir -p src/{config,services,tools,types}
```

### 第五步：实现核心代码

#### 5.1 创建入口文件 (`src/index.ts`)

```typescript
#!/usr/bin/env node
import { MCPServer } from './server.js';

async function main() {
  try {
    const server = new MCPServer();
    await server.start();
  } catch (error) {
    console.error('启动失败:', error);
    process.exit(1);
  }
}

main();
```

**说明**：
- `#!/usr/bin/env node`：让文件可以直接执行
- 创建服务器实例并启动
- 捕获错误并优雅退出

#### 5.2 创建服务器核心 (`src/server.ts`)

```typescript
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';

export class MCPServer {
  private readonly server: Server;
  private readonly tools: Map<string, Tool>;

  constructor() {
    // 1. 初始化工具
    this.tools = new Map([
      ['my_tool', new MyTool()]
    ]);

    // 2. 创建 MCP 服务器实例
    this.server = new Server(
      {
        name: 'my-mcp-server',
        version: '1.0.0'
      },
      {
        capabilities: {
          tools: {}  // 声明支持工具功能
        }
      }
    );

    // 3. 注册处理器
    this.setupHandlers();
  }

  private setupHandlers(): void {
    // 注册工具列表处理器
    this.server.setRequestHandler(
      ListToolsRequestSchema,
      async () => {
        const toolDefinitions = Array.from(this.tools.values())
          .map(tool => tool.definition);
        return { tools: toolDefinitions };
      }
    );

    // 注册工具调用处理器
    this.server.setRequestHandler(
      CallToolRequestSchema,
      async (request) => {
        const { name, arguments: args } = request.params;
        const tool = this.tools.get(name);

        if (tool) {
          return await tool.execute(args);
        }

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

  async start(): Promise<void> {
    // 使用 stdio 传输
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
```

**关键点**：
1. **创建 Server 实例**：配置服务器名称和版本
2. **声明能力**：`capabilities: { tools: {} }` 表示支持工具功能
3. **注册处理器**：
   - `ListToolsRequestSchema`：处理工具列表请求
   - `CallToolRequestSchema`：处理工具调用请求
4. **使用 StdioServerTransport**：通过标准输入输出通信
5. **错误处理**：捕获错误并优雅关闭

#### 5.3 定义工具接口 (`src/tools/tool-interface.ts`)

```typescript
export interface Tool {
  definition: ToolDefinition;
  execute(args: Record<string, unknown> | undefined): Promise<ToolResult>;
}

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: ToolInputSchema;
}

export interface ToolInputSchema {
  type: 'object';
  properties?: Record<string, any>;
  required?: string[];
}

export interface ToolResult {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}
```

#### 5.4 实现一个工具 (`src/tools/my-tool.ts`)

```typescript
import type { Tool } from './tool-interface.js';

export class MyTool implements Tool {
  get definition() {
    return {
      name: 'my_tool',
      description: '这是一个示例工具，用于演示 MCP 工具开发',
      inputSchema: {
        type: 'object' as const,
        properties: {
          message: {
            type: 'string' as const,
            description: '要处理的消息'
          }
        },
        required: ['message']
      }
    };
  }

  async execute(args: Record<string, unknown> | undefined): Promise<ToolResult> {
    try {
      // 参数验证
      if (!args || typeof args.message !== 'string') {
        throw new Error('message 参数必须提供');
      }

      // 执行业务逻辑
      const result = `处理后的消息: ${args.message}`;

      // 返回结果
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({ result }, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      return {
        content: [{
          type: 'text',
          text: `执行失败: ${errorMessage}`
        }],
        isError: true
      };
    }
  }
}
```

**工具开发要点**：

1. **实现 Tool 接口**：必须包含 `definition` 和 `execute` 方法
2. **definition**：
   - `name`：工具的唯一标识
   - `description`：详细描述（AI 用这个来理解工具用途）
   - `inputSchema`：定义参数类型和验证规则
3. **execute**：
   - 接收参数并验证
   - 执行业务逻辑
   - 返回标准格式的结果
   - 处理错误并返回错误信息

#### 5.5 添加编译脚本 (`package.json`)

```json
{
  "scripts": {
    "build": "tsc",
    "watch": "tsc --watch"
  },
  "bin": {
    "mcp-my-server": "build/index.js"
  }
}
```

### 第六步：编译和测试

#### 6.1 编译项目

```bash
npm run build
```

#### 6.2 测试服务器（可选）

```bash
node build/index.js
# 按 Ctrl+C 退出
```

### 第七步：配置 AI 助手

#### 7.1 Cursor 配置

在 Cursor 设置中添加：

```json
{
  "mcpServers": {
    "my-server": {
      "command": "node",
      "args": ["/path/to/your/project/build/index.js"]
    }
  }
}
```

#### 7.2 Claude Code 配置

在配置文件中添加：

```json
{
  "mcpServers": {
    "my-server": {
      "command": "node",
      "args": ["/path/to/your/project/build/index.js"],
      "env": {
        "MY_ENV_VAR": "value"
      }
    }
  }
}
```

### 第八步：使用工具

配置完成后，在 AI 助手中直接提问：

```
用户：使用 my_tool 处理消息 "Hello World"
AI：[自动调用工具并返回结果]
```

---

## 项目架构解析

### 架构分层

本项目采用**分层架构**，职责清晰：

```
┌─────────────────────────────────┐
│        入口层 (index.ts)        │  启动服务器
└──────────────┬──────────────────┘
               │
┌──────────────▼──────────────────┐
│     服务器层 (server.ts)        │  注册工具、处理请求
└──────────────┬──────────────────┘
               │
┌──────────────▼──────────────────┐
│       工具层 (tools/)           │  定义工具接口和实现
└──────────────┬──────────────────┘
               │
┌──────────────▼──────────────────┐
│      服务层 (services/)         │  业务逻辑、API 调用
└──────────────┬──────────────────┘
               │
┌──────────────▼──────────────────┐
│      配置层 (config/)           │  读取配置
└─────────────────────────────────┘
```

### 设计原则

#### 1. **单一职责原则 (SRP)**

每个类只负责一件事：

- `MCPServer`：只负责 MCP 服务器管理
- `MetadataService`：只负责元数据 API 调用
- `HttpClient`：只负责 HTTP 请求
- 每个工具类：只负责一个工具的实现

#### 2. **依赖注入 (DI)**

工具通过构造函数注入服务：

```typescript
export class GetObjectFieldsTool {
  constructor(private readonly metadataService: MetadataService) {}
  // 工具依赖服务，而不是直接创建
}
```

**好处**：
- 易于测试（可以注入 mock 服务）
- 解耦合（工具不关心服务的具体实现）

#### 3. **接口抽象**

使用接口定义契约：

```typescript
interface Tool {
  definition: ToolDefinition;
  execute(args): Promise<ToolResult>;
}
```

**好处**：
- 所有工具都遵循相同的接口
- 易于扩展和维护

### 数据流示例

以 `get_object_fields` 工具为例：

```
1. AI 助手发送请求
   ↓
2. server.ts 接收 CallToolRequestSchema
   ↓
3. 找到 GetObjectFieldsTool 实例
   ↓
4. 调用 tool.execute({ objectName: "User" })
   ↓
5. GetObjectFieldsTool.execute() 验证参数
   ↓
6. 调用 metadataService.getObjectFields("User")
   ↓
7. MetadataService 构建请求 URL 和 headers
   ↓
8. HttpClient.request() 发送 HTTP GET 请求
   ↓
9. 企业 API 返回字段列表 JSON
   ↓
10. 逐层返回结果
    ↓
11. server.ts 返回给 AI 助手
    ↓
12. AI 助手展示给用户
```

### 错误处理机制

每层都有错误处理：

```typescript
// 工具层
try {
  const data = await this.metadataService.getObjectFields(...);
  return { content: [{ type: 'text', text: JSON.stringify(data) }] };
} catch (error) {
  return {
    content: [{ type: 'text', text: `失败: ${error.message}` }],
    isError: true
  };
}

// 服务层
async getObjectFields(objectName: string): Promise<Field[]> {
  // HttpClient 会抛出错误
  return HttpClient.request<Field[]>({...});
}

// HTTP 层
if (!response.ok) {
  throw new Error(`HTTP ${response.status}: ${response.statusText}`);
}
```

---

## 常见问题

### Q1: 为什么要用 stdio？

**A**: stdio 是最简单的进程间通信方式：
- 不需要网络端口
- 不需要复杂的协议
- AI 助手可以直接启动服务器进程
- 通过管道传递 JSON-RPC 消息

### Q2: 工具描述为什么很重要？

**A**: AI 助手通过 `description` 来理解工具的用途：
- 当用户提问时，AI 会根据描述选择合适的工具
- 描述越详细，AI 越能准确调用工具
- 描述应该说明：工具做什么、什么时候用、参数含义

### Q3: 如何调试 MCP 服务器？

**A**: 几种方法：

1. **查看 stderr 输出**：
   ```typescript
   console.error('[Debug]', data);
   ```

2. **使用日志文件**：
   ```typescript
   import fs from 'fs';
   fs.appendFileSync('debug.log', JSON.stringify(data) + '\n');
   ```

3. **直接运行测试**：
   ```bash
   node build/index.js
   # 手动输入 JSON-RPC 请求测试
   ```

### Q4: 如何添加新工具？

**A**: 三步：

1. **创建工具类**（参考 `GetObjectFieldsTool`）
2. **在 server.ts 中注册**：
   ```typescript
   this.tools.set('new_tool', new NewTool(this.metadataService));
   ```
3. **重新编译**：
   ```bash
   npm run build
   ```

### Q5: 配置如何管理？

**A**: 本项目支持两种方式：

1. **npm config**（推荐）：
   ```bash
   npm config set mcp-auth-token "your-token"
   ```

2. **环境变量**：
   ```bash
   export MCP_AUTH_TOKEN="your-token"
   ```

代码会优先读取 npm config，如果失败则读取环境变量。

### Q6: 如何测试工具？

**A**: 可以编写单元测试：

```typescript
import { GetObjectFieldsTool } from './tools/metadata-tool.js';
import { MetadataService } from './services/metadata-service.js';

// Mock 服务
const mockService = {
  getObjectFields: jest.fn().mockResolvedValue([...])
};

const tool = new GetObjectFieldsTool(mockService);
const result = await tool.execute({ objectName: 'User' });

expect(result.content[0].text).toContain('User');
```

### Q7: 性能优化建议

**A**:

1. **缓存结果**：对于不常变化的数据，可以添加缓存
2. **批量请求**：如果可能，合并多个 API 调用
3. **异步处理**：使用 Promise.all 并行处理
4. **错误重试**：对于网络错误，可以实现重试机制

### Q8: 安全性考虑

**A**:

1. **Token 安全**：
   - ✅ 使用 npm config 或环境变量
   - ❌ 不要硬编码在代码中
   - ❌ 不要提交到 Git

2. **输入验证**：
   - ✅ 验证所有参数类型
   - ✅ 检查必需参数
   - ✅ 防止注入攻击

3. **错误信息**：
   - ✅ 不要暴露敏感信息
   - ✅ 给用户友好的错误提示

---

## 总结

### MCP 开发的核心步骤

1. ✅ **环境准备**：Node.js + TypeScript
2. ✅ **安装依赖**：MCP SDK + HTTP 库
3. ✅ **创建服务器**：使用 MCP SDK 创建 Server 实例
4. ✅ **定义工具**：实现 Tool 接口
5. ✅ **注册工具**：在服务器中注册工具
6. ✅ **处理请求**：实现工具列表和调用处理器
7. ✅ **编译运行**：编译 TypeScript 并测试
8. ✅ **配置 AI**：在 AI 助手中配置服务器

### 关键概念

- **MCP 协议**：通过 stdio 使用 JSON-RPC 通信
- **工具 (Tools)**：AI 可以调用的功能单元
- **工具定义**：描述工具的名称、用途、参数
- **工具执行**：实际的业务逻辑实现

### 最佳实践

- ✅ 分层架构：入口 → 服务器 → 工具 → 服务 → 配置
- ✅ 单一职责：每个类只做一件事
- ✅ 依赖注入：通过构造函数注入依赖
- ✅ 错误处理：每层都要处理错误
- ✅ 类型安全：使用 TypeScript 确保类型正确

---

## 参考资源

- [MCP 官方文档](https://modelcontextprotocol.io/)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [JSON-RPC 2.0 规范](https://www.jsonrpc.org/specification)

---

**祝你开发顺利！🚀**

