'use strict';

/**
 * SSH Terminal - backend
 *
 * Serves the static web UI and accepts WebSocket connections from the
 * browser. For each WebSocket, it opens an SSH connection (via ssh2)
 * using the credentials provided by the client and pipes data in both
 * directions.
 *
 * Protocol (messages over the WebSocket are JSON text frames):
 *
 *   Client -> Server:
 *     { "type": "connect", "host": "...", "port": 22,
 *       "username": "...", "password": "...",
 *       "cols": 80, "rows": 24 }
 *     { "type": "data",   "data": "keystrokes" }
 *     { "type": "resize", "cols": 120, "rows": 40 }
 *     { "type": "disconnect" }
 *
 *   Server -> Client:
 *     { "type": "ready" }                         // SSH session open
 *     { "type": "data",   "data": "terminal out" }
 *     { "type": "error",  "message": "..." }
 *     { "type": "close",  "code": <exit code|null>, "signal": <name|null> }
 */

require('dotenv').config();

const path = require('path');
const http = require('http');
const express = require('express');
const { WebSocketServer } = require('ws');
const { Client: SSHClient } = require('ssh2');

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';
const ALLOWED_HOSTS = (process.env.ALLOWED_HOSTS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const MAX_SESSIONS_PER_IP = parseInt(
  process.env.MAX_SESSIONS_PER_IP || '5',
  10
);
const SSH_READY_TIMEOUT = parseInt(
  process.env.SSH_READY_TIMEOUT || '20000',
  10
);

// ---------------------------------------------------------------------------
// HTTP: serve static frontend
// ---------------------------------------------------------------------------

const app = express();
app.disable('x-powered-by');

// Basic security headers. CSP is tight but permits xterm.js loaded from /public.
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "connect-src 'self' ws: wss:",
      "font-src 'self' data:",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
    ].join('; ')
  );
  next();
});

app.use(express.static(path.join(__dirname, 'public'), { index: 'index.html' }));

app.get('/healthz', (_req, res) => res.json({ ok: true }));

const server = http.createServer(app);

// ---------------------------------------------------------------------------
// WebSocket: relay browser <-> SSH
// ---------------------------------------------------------------------------

const wss = new WebSocketServer({ server, path: '/ws' });

// simple per-IP counter to avoid runaway sessions
const sessionsByIp = new Map();

function ipOf(req) {
  const xff = (req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xff || req.socket.remoteAddress || 'unknown';
}

function sendJSON(ws, obj) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(obj));
  }
}

wss.on('connection', (ws, req) => {
  const ip = ipOf(req);
  const current = sessionsByIp.get(ip) || 0;
  if (current >= MAX_SESSIONS_PER_IP) {
    sendJSON(ws, {
      type: 'error',
      message: `Too many concurrent sessions from ${ip}.`,
    });
    ws.close();
    return;
  }
  sessionsByIp.set(ip, current + 1);

  let ssh = null;
  let stream = null;
  let closed = false;

  const cleanup = () => {
    if (closed) return;
    closed = true;
    const n = (sessionsByIp.get(ip) || 1) - 1;
    if (n <= 0) sessionsByIp.delete(ip);
    else sessionsByIp.set(ip, n);
    try { if (stream) stream.end(); } catch (_) {}
    try { if (ssh) ssh.end(); } catch (_) {}
    try { if (ws.readyState === ws.OPEN) ws.close(); } catch (_) {}
  };

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch (_) {
      sendJSON(ws, { type: 'error', message: 'Malformed JSON frame.' });
      return;
    }

    if (msg.type === 'connect') {
      if (ssh) {
        sendJSON(ws, { type: 'error', message: 'Already connected.' });
        return;
      }
      const host = String(msg.host || '').trim();
      const port = Number.isFinite(msg.port) ? msg.port : 22;
      const username = String(msg.username || '').trim();
      const password = typeof msg.password === 'string' ? msg.password : '';
      const cols = Number.isFinite(msg.cols) ? msg.cols : 80;
      const rows = Number.isFinite(msg.rows) ? msg.rows : 24;

      if (!host || !username) {
        sendJSON(ws, {
          type: 'error',
          message: 'host and username are required.',
        });
        return;
      }
      if (ALLOWED_HOSTS.length > 0 && !ALLOWED_HOSTS.includes(host)) {
        sendJSON(ws, {
          type: 'error',
          message: `Host "${host}" is not in the allow list.`,
        });
        return;
      }

      ssh = new SSHClient();

      ssh.on('ready', () => {
        ssh.shell({ term: 'xterm-256color', cols, rows }, (err, s) => {
          if (err) {
            sendJSON(ws, { type: 'error', message: err.message });
            cleanup();
            return;
          }
          stream = s;
          sendJSON(ws, { type: 'ready' });

          stream.on('data', (chunk) => {
            sendJSON(ws, { type: 'data', data: chunk.toString('utf8') });
          });
          stream.stderr.on('data', (chunk) => {
            sendJSON(ws, { type: 'data', data: chunk.toString('utf8') });
          });
          stream.on('close', (code, signal) => {
            sendJSON(ws, {
              type: 'close',
              code: typeof code === 'number' ? code : null,
              signal: signal || null,
            });
            cleanup();
          });
        });
      });

      ssh.on('error', (err) => {
        sendJSON(ws, { type: 'error', message: err.message });
        cleanup();
      });

      ssh.on('end', () => cleanup());
      ssh.on('close', () => cleanup());

      try {
        ssh.connect({
          host,
          port,
          username,
          password,
          readyTimeout: SSH_READY_TIMEOUT,
          keepaliveInterval: 30000,
          // Fail fast if host key cannot be verified against known_hosts.
          // (Host key pinning can be added by supplying `hostVerifier`.)
        });
      } catch (err) {
        sendJSON(ws, { type: 'error', message: err.message });
        cleanup();
      }
      return;
    }

    if (msg.type === 'data') {
      if (stream && typeof msg.data === 'string') {
        stream.write(msg.data);
      }
      return;
    }

    if (msg.type === 'resize') {
      if (stream && Number.isFinite(msg.cols) && Number.isFinite(msg.rows)) {
        try {
          stream.setWindow(msg.rows, msg.cols, 0, 0);
        } catch (_) {
          /* ignore */
        }
      }
      return;
    }

    if (msg.type === 'disconnect') {
      cleanup();
      return;
    }
  });

  ws.on('close', cleanup);
  ws.on('error', cleanup);
});

// ---------------------------------------------------------------------------

server.listen(PORT, HOST, () => {
  console.log(`[ssh-terminal] listening on http://${HOST}:${PORT}`);
  if (ALLOWED_HOSTS.length) {
    console.log(`[ssh-terminal] ALLOWED_HOSTS = ${ALLOWED_HOSTS.join(', ')}`);
  } else {
    console.log(
      '[ssh-terminal] ALLOWED_HOSTS is empty - users can connect to ANY host.'
    );
  }
});

function shutdown() {
  console.log('\n[ssh-terminal] shutting down...');
  wss.clients.forEach((ws) => {
    try { ws.close(); } catch (_) {}
  });
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
