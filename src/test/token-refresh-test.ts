/**
 * Token 自动刷新机制测试
 *
 * 测试流程：
 * 1. 通过用户名密码获取 token
 * 2. 手动将 token 改为非法值
 * 3. 再次访问时，验证系统自动刷新 token 并访问成功
 *
 * 运行方式：
 * MCP_USERNAME=your_username MCP_PASSWORD=your_password MCP_API_BASEURL=http://your-api-url npm run test:token-refresh
 */

import { MetadataService } from '../services/metadata-service.js';
import { NpmConfigReader } from '../config/npm-config.js';

class TokenRefreshTest {
  private metadataService: MetadataService;

  constructor() {
    this.metadataService = new MetadataService();
  }

  /**
   * 检查必要的配置
   */
  private checkConfig(): void {
    const username = process.env.MCP_USERNAME;
    const password = process.env.MCP_PASSWORD;
    const apiBaseUrl = process.env.MCP_API_BASEURL;

    console.log('\n配置信息:');
    console.log(`  MCP_API_BASEURL: ${apiBaseUrl || '(未设置，使用默认值 http://localhost:9631)'}`);
    console.log(`  MCP_USERNAME: ${username ? '已设置' : '❌ 未设置'}`);
    console.log(`  MCP_PASSWORD: ${password ? '已设置' : '❌ 未设置'}`);
    console.log(`  MCP_PLATFORM: ${process.env.MCP_PLATFORM || '(未设置，使用默认值 ZSSY_PORTAL)'}`);
    console.log(`  MCP_TENANT: ${process.env.MCP_TENANT || '(未设置，使用默认值 ZSTAX)'}`);

    if (!username || !password) {
      console.log('\n' + '='.repeat(60));
      console.log('⚠️  缺少必要配置！');
      console.log('');
      console.log('请设置以下环境变量后重新运行:');
      console.log('');
      console.log('  MCP_USERNAME=<用户名> \\');
      console.log('  MCP_PASSWORD=<密码> \\');
      console.log('  MCP_API_BASEURL=<API地址> \\');
      console.log('  npm run test:token-refresh');
      console.log('='.repeat(60));
      process.exit(1);
    }
  }

  /**
   * 运行测试
   */
  async run(): Promise<void> {
    console.log('='.repeat(60));
    console.log('Token 自动刷新机制测试');
    console.log('='.repeat(60));

    // 检查配置
    this.checkConfig();

    try {
      // Step 1: 首次访问，通过用户名密码获取 token
      console.log('\n[Step 1] 首次访问，获取有效 token...');
      await this.testFirstAccess();

      // Step 2: 破坏 token，设置为非法值
      console.log('\n[Step 2] 破坏 token，设置为非法值...');
      this.corruptToken();

      // Step 3: 再次访问，验证自动刷新 token
      console.log('\n[Step 3] 再次访问，验证自动刷新 token...');
      await this.testAutoRefresh();

      console.log('\n' + '='.repeat(60));
      console.log('✅ 测试通过！Token 自动刷新机制工作正常');
      console.log('='.repeat(60));
    } catch (error) {
      console.error('\n' + '='.repeat(60));
      console.error('❌ 测试失败！');
      console.error('错误信息:', error instanceof Error ? error.message : error);
      console.error('='.repeat(60));
      process.exit(1);
    }
  }

  /**
   * 首次访问测试
   */
  private async testFirstAccess(): Promise<void> {
    // 清除所有缓存，确保从头开始
    NpmConfigReader.clearCachedToken();

    // 重新创建 service 实例，确保没有旧 token
    this.metadataService = new MetadataService();

    console.log('  - 清除缓存 token');
    console.log('  - 尝试访问元数据 API...');

    // 尝试获取元数据（会触发登录）
    const result = await this.metadataService.getMetadataBundle({ version: '' });

    if (result) {
      console.log('  - ✓ 首次访问成功');
      console.log(`  - 返回数据: ${JSON.stringify(result).substring(0, 100)}...`);
    } else {
      throw new Error('首次访问返回空结果');
    }

    // 验证 token 已被缓存
    const cachedToken = NpmConfigReader.getAuthTokenSync();
    if (cachedToken) {
      console.log(`  - ✓ Token 已缓存: ${cachedToken.substring(0, 20)}...`);
    } else {
      throw new Error('Token 未被正确缓存');
    }
  }

  /**
   * 破坏 token
   */
  private corruptToken(): void {
    const invalidToken = 'invalid_token_for_test_' + Date.now();

    // 设置一个无效的 token
    NpmConfigReader.setCachedToken(invalidToken);

    // 重新创建 service 实例，使其读取被破坏的 token
    this.metadataService = new MetadataService();

    console.log(`  - ✓ Token 已被替换为非法值: ${invalidToken}`);
  }

  /**
   * 测试自动刷新
   */
  private async testAutoRefresh(): Promise<void> {
    console.log('  - 使用非法 token 访问 API（预期触发 401 错误）...');
    console.log('  - 系统应自动检测并刷新 token...');

    // 尝试访问（应该触发 401，然后自动刷新 token 并重试）
    const result = await this.metadataService.getMetadataBundle({ version: '' });

    if (result) {
      console.log('  - ✓ 访问成功（token 已自动刷新）');
      console.log(`  - 返回数据: ${JSON.stringify(result).substring(0, 100)}...`);
    } else {
      throw new Error('自动刷新后访问返回空结果');
    }

    // 验证 token 已更新
    const newToken = NpmConfigReader.getAuthTokenSync();
    if (newToken && !newToken.startsWith('invalid_token_for_test_')) {
      console.log(`  - ✓ Token 已更新为有效值: ${newToken.substring(0, 20)}...`);
    } else {
      throw new Error('Token 未被正确更新');
    }
  }
}

// 运行测试
const test = new TokenRefreshTest();
test.run().catch(console.error);
