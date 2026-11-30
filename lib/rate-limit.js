'use strict';

/**
 * Small dependency-free fixed-window limiter for the guidance endpoint.
 * Each process keeps only a bounded number of client windows in memory.
 */
function createRateLimiter({ limit = 30, windowMs = 60_000, maxClients = 10_000 } = {}) {
  const clients = new Map();

  function prune(now) {
    for (const [key, entry] of clients) {
      if (now >= entry.resetAt) clients.delete(key);
    }
    while (clients.size > maxClients) clients.delete(clients.keys().next().value);
  }

  return function check(clientId, now = Date.now()) {
    if (!clientId) return { allowed: true, remaining: limit, retryAfter: 0 };
    prune(now);
    let entry = clients.get(clientId);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      clients.set(clientId, entry);
    }
    entry.count += 1;
    const allowed = entry.count <= limit;
    return {
      allowed,
      remaining: Math.max(0, limit - entry.count),
      retryAfter: allowed ? 0 : Math.max(1, Math.ceil((entry.resetAt - now) / 1000))
    };
  };
}

function clientIdFromRequest(req) {
  const forwarded = req?.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim().slice(0, 100);
  const real = req?.headers?.['x-real-ip'];
  if (typeof real === 'string' && real.trim()) return real.trim().slice(0, 100);
  return req?.socket?.remoteAddress || '';
}

module.exports = { createRateLimiter, clientIdFromRequest };
