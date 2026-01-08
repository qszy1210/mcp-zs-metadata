# MCP Metadata Server

一个基于 Model Context Protocol (MCP) 的服务器，用于调用企业元数据 API。

## 功能特性

- ✅ 通过 MCP 协议与 AI 助手（Claude Code、Cursor）集成
- ✅ 调用企业元数据 API 获取系统数据
- ✅ 安全的认证管理（npm config）
- ✅ 完善的错误处理
- ✅ TypeScript 类型安全
- ✅ 遵循 SOLID、DRY、KISS 原则

## 技术栈

- **运行时**: Node.js (v18+)
- **语言**: TypeScript 5.3+
- **框架**: @modelcontextprotocol/sdk v1.25.1
- **HTTP 客户端**: node-fetch v3.3.2

## 安装

### 1. 安装依赖

```bash
npm install
```

### 2. 配置认证

支持两种认证方式，优先级：Token > 用户名密码

**方式一：直接使用 Token（推荐，适合 Token 未过期的情况）**

使用 npm config：
```bash
npm config set mcp-auth-token "your-auth-token-here"
```

或使用环境变量：
```bash
export MCP_AUTH_TOKEN="your-auth-token-here"
```

**方式二：使用用户名密码自动登录（适合 Token 过期或未配置的情况）**

使用 npm config：
```bash
npm config set mcp-username "your-username"
npm config set mcp-password "your-password"
```

或使用环境变量：
```bash
export MCP_USERNAME="your-username"
export MCP_PASSWORD="your-password"
```

**注意**：
- 如果配置了 `MCP_AUTH_TOKEN`，将优先使用 Token
- 如果未配置 Token，系统会自动使用用户名密码登录获取 `accessToken`
- Token 存在有效期，过期后需要重新获取或使用用户名密码自动登录

### 3. 编译项目

```bash
npm run build
```

## 🚀 快速开始

### 验证安装

安装完成后，您可以验证项目是否正确编译：

```bash
# 查看 build 目录结构
ls -la build/

# 应该看到以下文件：
# - index.js (入口文件)
# - server.js
# - config/、services/、tools/、types/ 等目录
```

### 测试 MCP 服务器（可选）

```bash
# 直接运行测试（会等待 stdio 输入）
node build/index.js

# 按 Ctrl+C 退出测试
```

### 在 AI 助手中使用

配置完成后（见下文"与 AI 助手集成"），您就可以在 Claude Code 或 Cursor 中使用所有工具了。

**示例命令**：

```
# 查看对象字段
"查看 User 对象有哪些字段？"

# 获取对象元数据
"获取 Order 对象的完整元数据，包括引用对象"

# 获取字段数据范围
"获取 User.status 字段的可选值"

# 刷新缓存
"刷新元数据缓存"

# 获取字段模式详情
"获取字段模式 string_field_schema 的详细信息"

# 获取字典数据
"获取系统中所有字典数据"
"获取 192.168.1.104:30337 服务器的字典数据"
```

**可用的 8 个工具**：

| 工具名称 | 功能描述 |
|---------|---------|
| `get_metadata` | 获取所有元数据 bundle |
| `get_object_type_metadata` | 获取指定对象的元数据 bundle |
| `get_object_type` | 获取指定对象类型信息 |
| `get_object_fields` | 获取对象字段列表 |
| `get_field_data_range` | 获取字段数据范围 |
| `get_field_schema` | 获取字段模式详情 |
| `refresh_metadata_cache` | 刷新服务端缓存 |
| `get_all_dict_data` | 获取所有简单字典数据 |

### 常见问题

**Q: 编译时出现 TypeScript 错误？**

A: 确保使用的是 Node.js v18+ 和 TypeScript 5.3+：

```bash
# 检查版本
node --version  # 应该 >= v18
npm --version

# 重新安装依赖
rm -rf node_modules package-lock.json
npm install

# 重新编译
npm run build
```

**Q: 找不到 build/index.js 文件？**

A: 请确保已经运行编译命令：

```bash
npm run build
```

**Q: AI 助手无法连接到 MCP 服务器？**

A: 检查以下几点：
1. 是否已运行 `npm run build` 编译项目
2. 配置文件中的路径是否正确（`/Users/qs/vibe/mcp-metadata/build/index.js`）
3. 是否已配置认证：
   - Token 方式：`npm config get mcp-auth-token`
   - 用户名密码方式：`npm config get mcp-username` 和 `npm config get mcp-password`

**Q: Token 过期了怎么办？**

A: 有两种解决方案：
1. 重新配置 Token：`npm config set mcp-auth-token "new-token"`
2. 配置用户名密码，系统会自动登录获取新的 Token：
   ```bash
   npm config set mcp-username "your-username"
   npm config set mcp-password "your-password"
   ```

## 配置说明

### 必需配置

**认证配置（二选一）**：

| 配置项 | npm config key | 环境变量 | 说明 |
|--------|----------------|----------|------|
| 认证 Token | `mcp-auth-token` | `MCP_AUTH_TOKEN` | API 认证令牌（优先级高） |
| 用户名 | `mcp-username` | `MCP_USERNAME` | 登录用户名（需配合密码使用） |
| 密码 | `mcp-password` | `MCP_PASSWORD` | 登录密码（需配合用户名使用） |

**配置说明**：
- 如果配置了 `MCP_AUTH_TOKEN`，将直接使用该 Token
- 如果未配置 Token，系统会自动使用 `MCP_USERNAME` 和 `MCP_PASSWORD` 登录获取 `accessToken`
- Token 存在有效期，过期后会自动使用用户名密码重新登录

### 可选配置

| 配置项 | 环境变量 | 默认值 | 说明 |
|--------|----------|--------|------|
| API 基础 URL | `MCP_API_BASEURL` | `http://localhost:9631` | API 服务地址 |
| 平台标识 | `MCP_PLATFORM` | `ZSSY_PORTAL` | 请求平台 |
| 租户标识 | `MCP_TENANT` | `ZSTAX` | 租户代码 |

**示例：设置可选配置**

```bash
# 使用环境变量
export MCP_API_BASEURL="https://api.example.com"
export MCP_PLATFORM="CUSTOM_PLATFORM"
export MCP_TENANT="CUSTOM_TENANT"
```

## 与 AI 助手集成

### Claude Code CLI 配置

在 Claude Code 的配置文件中添加（通常是 `~/.config/claude/config.json` 或项目级 `.clauderc`）：

```json
{
  "mcpServers": {
    "metadata": {
      "command": "node",
      "args": ["/Users/qs/vibe/mcp-metadata/build/index.js"],
      "env": {
        "MCP_AUTH_TOKEN": "your-token-here"
      }
    }
  }
}
```

### Cursor 配置

在 Cursor 设置中（Settings → MCP Servers）：

```json
{
  "mcpServers": {
    "metadata": {
      "command": "node",
      "args": ["//Users/qs/vibe/mcp-metadata/build/index.js"]
    }
  }
}
```

或者在 Cursor 的 `.cursorrules` 或配置文件中：

```json
{
  "mcpServers": {
    "metadata": {
      "command": "npm",
      "args": ["--prefix", "/Users/qs/vibe/mcp-metadata", "run", "start:mcp"]
    }
  }
}
```

**在 package.json 中添加启动脚本**：

```json
{
  "scripts": {
    "start:mcp": "node build/index.js"
  }
}
```

## 使用示例

### 在 Claude Code 中使用

```
用户：获取企业元数据
Claude：[调用 get_metadata 工具]
```

### 在 Cursor 中使用

```
用户：查询元数据 API
AI：[调用 get_metadata 工具并返回结果]
```

### 可用工具

MCP 服务器提供了 7 个工具用于访问企业元数据 API：

#### 1. `get_metadata`

获取所有元数据 bundle，包含 ObjectType、Field、FieldSchema、ObjectRelationship。

**参数**：
- `version` (string, 可选): 客户端元数据缓存版本。如果为空则返回最新版本；如果与服务端版本一致则只返回版本号

**示例调用**：
```json
{
  "name": "get_metadata",
  "arguments": {
    "version": "1.0.0"
  }
}
```

**使用场景**：
- 获取完整的元数据快照
- 版本检查和增量更新
- 初始化本地元数据缓存

---

#### 2. `get_object_type_metadata`

获取指定对象类型的元数据 bundle，包含相关的字段、字段模式和关系。

**参数**：
- `objectTypeName` (string, 必需): 对象类型名称，例如：User, Order, Product
- `withRefObject` (boolean, 可选): 是否包含引用对象的元数据，默认 false

**示例调用**：
```json
{
  "name": "get_object_type_metadata",
  "arguments": {
    "objectTypeName": "User",
    "withRefObject": true
  }
}
```

**使用场景**：
- 获取特定对象的完整元数据
- 分析对象之间的关系
- 了解对象的字段和验证规则

---

#### 3. `get_object_type`

获取指定对象类型的基本信息和描述。

**参数**：
- `objectName` (string, 必需): 对象名称，例如：User, Order, Product
- `withDetail` (boolean, 可选): 是否包含详细信息（如字段列表等），默认 false

**示例调用**：
```json
{
  "name": "get_object_type",
  "arguments": {
    "objectName": "User",
    "withDetail": true
  }
}
```

**使用场景**：
- 查看对象的基本定义
- 获取对象的标签和描述
- 快速了解对象结构

---

#### 4. `get_object_fields`

获取指定对象类型的所有字段列表，包括字段名、类型、是否必填等信息。

**参数**：
- `objectName` (string, 必需): 对象名称，例如：User, Order, Product

**示例调用**：
```json
{
  "name": "get_object_fields",
  "arguments": {
    "objectName": "User"
  }
}
```

**使用场景**：
- 查看对象的所有字段
- 了解字段的数据类型
- 确定必填字段
- 生成表单或报表结构

---

#### 5. `get_field_data_range`

获取指定对象类型的字段数据范围，用于了解字段的可选值或数据分布。

**参数**：
- `objectTypeName` (string, 必需): 对象类型名称
- `fieldName` (string, 必需): 字段名称

**示例调用**：
```json
{
  "name": "get_field_data_range",
  "arguments": {
    "objectTypeName": "User",
    "fieldName": "status"
  }
}
```

**使用场景**：
- 了解枚举字段的可选值
- 分析字段的值分布
- 数据验证和筛选
- 生成下拉选项

---

#### 6. `get_field_schema`

获取指定字段模式（FieldSchema）的详细元数据信息，包括字段类型、验证规则、显示格式等。

**参数**：
- `fieldSchemaId` (string, 必需): 字段模式 ID

**示例调用**：
```json
{
  "name": "get_field_schema",
  "arguments": {
    "fieldSchemaId": "string_field_schema"
  }
}
```

**使用场景**：
- 查看字段的详细定义
- 了解字段的验证规则
- 获取字段的显示格式
- 理解字段的行为约束

---

#### 7. `refresh_metadata_cache`

刷新服务端元数据缓存，用于在元数据更新后同步最新数据。

**参数**：无

**示例调用**：
```json
{
  "name": "refresh_metadata_cache",
  "arguments": {}
}
```

**使用场景**：
- 元数据更新后强制刷新缓存
- 确保获取最新的元数据
- 故障排查时清除缓存

---

#### 8. `get_all_dict_data`

获取系统中所有简单字典数据，包含字典编码、名称、值等信息。

**参数**：
- `dictBaseUrl` (string, 可选): 字典服务地址。如果不提供，则使用默认的 API 基础 URL

**示例调用**：
```json
{
  "name": "get_all_dict_data",
  "arguments": {
    "dictBaseUrl": "http://192.168.1.104:30337"
  }
}
```

**使用场景**：
- 查看系统中所有可用的字典数据
- 获取枚举字段的可选值
- 数据验证和筛选
- 了解业务数据的取值范围
- 生成下拉选项和选择列表

**注意事项**：
- 此工具会调用独立的字典服务接口
- 支持自定义字典服务地址
- 返回的数据包含完整的字典信息

---

### 工具使用示例

#### 示例 1：查看用户对象的字段列表

```
用户：查看 User 对象有哪些字段？
AI：[调用 get_object_fields，objectName="User"]
```

#### 示例 2：获取特定字段的详细信息

```
用户：获取 User.status 字段的可选值
AI：[调用 get_field_data_range，objectTypeName="User", fieldName="status"]
```

#### 示例 3：了解对象的完整元数据

```
用户：获取 Order 对象的完整元数据，包括引用对象
AI：[调用 get_object_type_metadata，objectTypeName="Order", withRefObject=true]
```

#### 示例 4：刷新缓存

```
用户：刷新元数据缓存
AI：[调用 refresh_metadata_cache]
```

#### 示例 5：获取字典数据

```
用户：获取系统中所有字典数据
AI：[调用 get_all_dict_data]

用户：获取指定服务器上的字典数据
AI：[调用 get_all_dict_data，dictBaseUrl="http://192.168.1.104:30337"]
```

## 开发

### 编译项目

```bash
npm run build
```

### 监听模式（开发时使用）

```bash
npm run watch
```

### 项目结构

```
src/
├── index.ts              # 入口文件
├── server.ts             # MCP 服务器核心
├── config/
│   └── npm-config.ts     # npm config 读取
├── tools/
│   ├── metadata-tool.ts  # 元数据工具
│   └── index.ts
├── services/
│   ├── http-client.ts    # HTTP 客户端
│   ├── auth-service.ts  # 认证服务（登录）
│   └── metadata-service.ts # 元数据服务
└── types/
    └── index.ts          # 类型定义
```

## 错误处理

服务器实现了完善的错误处理机制：

1. **认证失败**: 清晰提示用户配置 token
2. **网络错误**: 捕获并友好提示
3. **API 错误**: 返回 HTTP 状态码和错误信息
4. **参数错误**: 验证输入参数

## 故障排除

### 问题：认证配置未找到

**错误信息**：
```
认证配置未找到。
请配置以下之一：
1. Token: npm config set mcp-auth-token <your-token> 或设置环境变量 MCP_AUTH_TOKEN
2. 用户名密码: npm config set mcp-username <username> 和 npm config set mcp-password <password>
   或设置环境变量 MCP_USERNAME 和 MCP_PASSWORD
```

**解决方案**：

**方案一：使用 Token（推荐）**
```bash
npm config set mcp-auth-token "your-actual-token"
```

**方案二：使用用户名密码自动登录**
```bash
npm config set mcp-username "your-username"
npm config set mcp-password "your-password"
```

系统会自动使用用户名密码登录获取 `accessToken`。

### 问题：无法连接 API

**检查清单**：
1. API 服务是否运行在 `http://localhost:9631`
2. 网络连接是否正常
3. Token 是否有效

**调试步骤**：
```bash
# 检查 Token 配置
npm config get mcp-auth-token

# 检查用户名密码配置
npm config get mcp-username
npm config get mcp-password

# 测试 API 连接（使用 Token）
curl -H "Authorization: $(npm config get mcp-auth-token)" \
     -H "X-Request-Platform: ZSSY_PORTAL" \
     -H "X-Request-Tenant: ZSTAX" \
     http://localhost:9631/api/enterprise/sys/metadata/bundle

# 测试登录接口（获取新 Token）
curl -X POST http://localhost:9631/api/oauth/auth/login \
     -H "Content-Type: application/json" \
     -H "X-Request-Platform: ZSSY_PORTAL" \
     -d '{"username":"your-username","password":"your-password","smsCode":"123","captchaId":"","loginType":1,"platform":"ZSSY_PORTAL","clientType":"PC"}'
```

## 安全性

- ⚠️ **不要将认证信息提交到 Git**
  - 不要提交 `mcp-auth-token`、`mcp-username`、`mcp-password`
  - 使用 `.gitignore` 排除敏感配置
- ✅ **Token 存储在 npm 配置中，相对安全**
- ✅ **支持环境变量，适合 CI/CD 场景**
- ✅ **Token 过期后自动使用用户名密码重新登录**
- ⚠️ **密码建议使用加密存储或环境变量，避免明文配置**

## 许可证

MIT

## 贡献

欢迎提交 Issue 和 Pull Request！

## 相关链接

- [MCP 官方文档](https://modelcontextprotocol.io/)
- [MCP SDK 文档](https://github.com/modelcontextprotocol/typescript-sdk)
