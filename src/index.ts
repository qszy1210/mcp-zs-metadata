#!/usr/bin/env node
import { MCPServer } from './server.js';

/**
 * 应用入口
 * 遵循 KISS 原则：简单直接的启动逻辑
 */
async function main() {
  try {
    const server = new MCPServer();
    await server.start();

    // 保持进程运行
    // MCP 使用 stdio 通信，不需要额外逻辑
  } catch (error) {
    console.error('启动失败:', error);
    process.exit(1);
  }
}

main();
