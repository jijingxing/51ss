import { createResponse } from '../utils/response.js';

export async function handleCheck(request, env, ctx) {
  // 可以根据需要返回不同格式
  const accept = request.headers.get('Accept') || '';
  
  // 健康状态数据
  const healthData = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'worker-api-service',
    version: 'v0',
    environment: env.ENVIRONMENT || 'development',
    checks: {
      worker: 'healthy',
      memory: process.memoryUsage ? 'ok' : 'unknown',
    },
  };

  // 如果请求纯文本，返回 text/plain
  if (accept.includes('text/plain')) {
    return createResponse(
      `OK - Worker API Service\nTimestamp: ${healthData.timestamp}`,
      200,
      { 'Content-Type': 'text/plain' }
    );
  }
  
  // 如果请求 HTML，返回简单的 HTML 页面
  if (accept.includes('text/html')) {
    const html = `
      <!DOCTYPE html>
      <html>
        <head><title>Health Check</title></head>
        <body>
          <h1>✅ Service is healthy</h1>
          <p>Timestamp: ${healthData.timestamp}</p>
          <p>Service: ${healthData.service}</p>
          <p>Environment: ${healthData.environment}</p>
        </body>
      </html>
    `;
    return createResponse(html, 200, { 'Content-Type': 'text/html' });
  }

  // 默认返回 JSON
  return createResponse(healthData, 200, { 
    'Content-Type': 'application/json' 
  });
}
