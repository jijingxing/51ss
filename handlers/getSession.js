import { createResponse } from '../utils/response.js';

const API_BASE = "https://iapis.51school.com";
const MAC = "a185470f6b6b8af300b4b6bf593eae46";
const headers = {
  "accept": "application/json, text/plain, */*",
  "cache-control": "no-cache",
  "content-type": "application/x-www-form-urlencoded",
  "origin": `${API_BASE}`,
  "pragma": "no-cache",
  "sec-fetch-dest": "full",
  "sec-fetch-mode": "cors",
  "user-agent": "Minecraft/1.16.5 (Windows NT 10.0) Forge/36.0.36",
  "x-agent-with": "Minecraft",
  "x-requested-with": "Mixin"
};

export async function handleGetSession(request, env, ctx) {
  try {
    const jsonData = await request.json();
    const uin = jsonData.uin ?? null;
    
    if (!uin) {
      return new Response(JSON.stringify({ error: 'Missing uin' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 第一步：获取 cardNo
    let data = await fetch("https://iapis.51school.com/intfapp/checkcreditnumber.do", {
      headers: headers,
      body: `mac=${MAC}&creditNumber=%40${uin}`,
      method: "POST"
    }).then(res => res.json());

    const cardNo = data['cardNo'];
    if (!cardNo) {
      return new Response(JSON.stringify({ error: 'CardNo not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 第二步：获取用户信息 - 只取 headers，完全丢弃 body
    const response = await fetch("https://iapis.51school.com/intfapp/user/showruserinfo.do", {
      headers: headers,
      body: `mac=${MAC}&cardNo=${cardNo}`,
      method: "POST"
    });

    // 从 headers 中提取 cookies
    let cookies = {};
    const cookieHeader = response.headers.get('set-cookie');
    
    if (cookieHeader) {
      // 处理多个 cookie（有些服务器会用逗号分隔）
      const cookieParts = cookieHeader.split(',');
      for (const part of cookieParts) {
        const [cookiePair] = part.split(';');
        const [name, value] = cookiePair.split('=');
        if (name.trim() === 'geli-yschool' || name.trim() === 'geli-session') {
          cookies[name.trim()] = value.trim();
        }
      }
    }

    // 立即返回，完全不管 body
    return new Response(JSON.stringify({
      status: 200,
      data: {
        "geli-yschool": cookies['geli-yschool'] || '',
        "geli-session": cookies['geli-session'] || ''
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

    // 注意：这里不需要 ctx.waitUntil，因为：
    // 1. 不关心 body，完全丢弃
    // 2. 上游连接会被自动关闭
    // 3. 即使上游记录连接重置，也不影响业务

  } catch (error) {
    console.error('Error:', error);
    return new Response(JSON.stringify({ error: 'Network error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}