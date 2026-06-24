const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3456;
const API_KEY = 'sk-0f20f6969b5544768e853daabc770ebf';
const API_URL = 'https://api.deepseek.com/anthropic/v1/messages';

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }

  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(path.join(__dirname, 'index.html')).pipe(res);
    return;
  }

  if (req.method === 'POST' && req.url === '/chat') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      const { messages } = JSON.parse(body);
      const apiOpts = url.parse(API_URL);
      const proxyReq = https.request({
        hostname: apiOpts.hostname,
        path: apiOpts.path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01'
        }
      }, proxyRes => {
        res.writeHead(proxyRes.statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
        proxyRes.pipe(res);
      });
      proxyReq.on('error', err => {
        res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'API connection failed: ' + err.message }));
      });
      proxyReq.write(JSON.stringify({
        model: 'deepseek-v4-pro',
        max_tokens: 4096,
        messages
      }));
      proxyReq.end();
    });
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

process.on('uncaughtException', err => console.error('Uncaught:', err.message));

server.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
  console.log('READY');
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log('READY');
});
