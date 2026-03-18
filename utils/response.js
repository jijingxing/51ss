// 创建响应 (不自动添加 CORS 头，由中间件处理)
export function createResponse(body, status = 200, headers = {}) {
  return new Response(body, {
    status,
    headers: {
      ...headers,
    },
  });
}

// JSON 响应
export function jsonResponse(data, status = 200, headers = {}) {
  return createResponse(
    JSON.stringify(data, null, 2),
    status,
    { 'Content-Type': 'application/json', ...headers }
  );
}

// 错误响应
export function errorResponse(message, status = 400, headers = {}) {
  return jsonResponse({ error: message }, status, headers);
}

// 文本响应
export function textResponse(text, status = 200, headers = {}) {
  return createResponse(text, status, { 
    'Content-Type': 'text/plain', 
    ...headers 
  });
}

// HTML 响应
export function htmlResponse(html, status = 200, headers = {}) {
  return createResponse(html, status, { 
    'Content-Type': 'text/html', 
    ...headers 
  });
}
