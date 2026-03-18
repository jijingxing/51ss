// CORS 配置
export const corsConfig = {
  allowedOrigins: '*', // 可改为 ['https://example.com', 'https://api.example.com']
  allowedMethods: 'GET, POST, PUT, DELETE, OPTIONS',
  allowedHeaders: 'Content-Type, Authorization, X-Requested-With',
  maxAge: '86400',
};

// 生成 CORS 头
export function getCorsHeaders(origin = '*') {
  return {
    'Access-Control-Allow-Origin': corsConfig.allowedOrigins === '*' 
      ? '*' 
      : (origin || '*'),
    'Access-Control-Allow-Methods': corsConfig.allowedMethods,
    'Access-Control-Allow-Headers': corsConfig.allowedHeaders,
    'Access-Control-Max-Age': corsConfig.maxAge,
    'Access-Control-Allow-Credentials': 'true',
    'Vary': 'Origin',
  };
}

// CORS 中间件
export const corsMiddleware = {
  // 处理 OPTIONS 预检请求
  handleOptions(request) {
    const origin = request?.headers?.get('Origin') || '*';
    return new Response(null, {
      status: 204,
      headers: getCorsHeaders(origin),
    });
  },

  // 为响应添加 CORS 头
  addHeaders(response, request) {
    const origin = request?.headers?.get('Origin') || '*';
    const newHeaders = new Headers(response.headers);
    
    Object.entries(getCorsHeaders(origin)).forEach(([key, value]) => {
      newHeaders.set(key, value);
    });

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders,
    });
  },
};

// 在 cors.js 末尾添加
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  'Access-Control-Max-Age': '86400',
  'Access-Control-Allow-Credentials': 'true',
};

// 或者从 getCorsHeaders 派生
// export const corsHeaders = getCorsHeaders();
