import { corsMiddleware, corsHeaders } from './middlewares/cors.js';
import { handleCheck } from './handlers/check.js';
import { handleGetSession } from './handlers/getSession.js';
import { errorResponse } from './utils/response.js';

// 路由配置
const routes = {
  'GET:/api/v0/check': handleCheck,
  'POST:/api/v0/getSession': handleGetSession,
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;

    // 处理所有 OPTIONS 请求 (CORS 预检)
    if (method === 'OPTIONS') {
      return corsMiddleware.handleOptions();
    }

    // 查找路由处理函数
    const routeKey = `${method}:${pathname}`;
    const handler = routes[routeKey];

    if (handler) {
      try {
        // 执行请求处理，传入 env 和 ctx
        const response = await handler(request, env, ctx);
        // 添加 CORS 头
        return corsMiddleware.addHeaders(response);
      } catch (error) {
        // 错误处理
        console.error('Handler error:', error);
        return corsMiddleware.addHeaders(
          errorResponse('Internal server error', 500)
        );
      }
    }

    // 检查路径是否存在但方法不匹配
    const pathExists = Object.keys(routes).some(key => key.endsWith(`:${pathname}`));
    if (pathExists) {
      return corsMiddleware.addHeaders(
        errorResponse(`Method ${method} not allowed for this endpoint`, 405)
      );
    }

    // 404 Not Found
    return corsMiddleware.addHeaders(
      errorResponse('Endpoint not found', 404)
    );
  },
};
