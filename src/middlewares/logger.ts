import type { Context, Next } from 'hono';

export const logger = async (c: Context, next: Next) => {
  const start = Date.now();
  const method = c.req.method;
  const url = c.req.url;
  
  console.log(`➡️  ${method} ${url}`);
  
  await next();
  
  const end = Date.now();
  const status = c.res.status;
  const duration = end - start;
  
  const statusEmoji = status >= 400 ? '❌' : status >= 300 ? '⚠️' : '✅';
  console.log(`${statusEmoji} ${method} ${url} - ${status} (${duration}ms)`);
};