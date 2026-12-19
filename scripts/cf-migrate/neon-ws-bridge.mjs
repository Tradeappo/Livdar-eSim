#!/usr/bin/env node
// Local TCP -> Neon WebSocket bridge, for environments where outbound Postgres (TCP 5432) is
// blocked but HTTPS (443, optionally through an HTTP CONNECT proxy) is allowed.
//
// Neon accepts the Postgres wire protocol inside a WebSocket at wss://<endpoint-host>/v2 (the
// transport its serverless driver uses). This bridge listens on 127.0.0.1 and pipes every local
// connection into one such WebSocket, so the standard tools (psql, pg_dump, pg_restore) work:
//
//   node scripts/cf-migrate/neon-ws-bridge.mjs 15432 ep-xxx.c-1.eu-central-1.aws.neon.tech &
//   psql "postgresql://ROLE:PASSWORD@127.0.0.1:15432/neondb?sslmode=disable"
//
// sslmode=disable is correct here: the hop to Neon is the TLS WebSocket (certificate verified);
// only the loopback hop inside this machine is plaintext. Listens on 127.0.0.1 only. Logs carry
// the endpoint host and byte counts, never credentials. Stop it with SIGTERM.

import net from 'node:net';
import tls from 'node:tls';
import { readFileSync, existsSync } from 'node:fs';
import WebSocket from 'ws';

const [port, host] = process.argv.slice(2);
if (!port || !/^[a-z0-9.-]+\.neon\.tech$/.test(host || '')) {
  console.error('usage: neon-ws-bridge.mjs LOCAL_PORT ENDPOINT_HOST (an ep-...neon.tech host, without -pooler for direct)');
  process.exit(2);
}

const proxy = process.env.HTTPS_PROXY || process.env.https_proxy || '';
const caFile = process.env.NODE_EXTRA_CA_CERTS || (existsSync('/root/.ccr/ca-bundle.crt') ? '/root/.ccr/ca-bundle.crt' : '');
const ca = caFile ? [...tls.rootCertificates, readFileSync(caFile, 'utf8')] : undefined;

// TLS socket to host:443, through the CONNECT proxy when one is configured.
function tunnel() {
  return new Promise((resolve, reject) => {
    if (!proxy) return resolve(tls.connect({ host, port: 443, servername: host, ca }));
    const p = new URL(proxy);
    const raw = net.connect(Number(p.port || 80), p.hostname);
    raw.once('error', reject);
    raw.once('connect', () => raw.write(`CONNECT ${host}:443 HTTP/1.1\r\nHost: ${host}:443\r\n\r\n`));
    let head = '';
    const onData = (d) => {
      head += d.toString('latin1');
      const end = head.indexOf('\r\n\r\n');
      if (end < 0) return;
      raw.off('data', onData);
      if (!/^HTTP\/1\.[01] 200/.test(head)) { raw.destroy(); return reject(new Error(`proxy refused CONNECT: ${head.split('\r\n')[0]}`)); }
      resolve(tls.connect({ socket: raw, servername: host, ca }));
    };
    raw.on('data', onData);
  });
}

let seq = 0;
const server = net.createServer(async (client) => {
  const id = ++seq; let up = 0; let down = 0;
  client.pause();
  let ws;
  try {
    const sock = await tunnel();
    ws = new WebSocket(`wss://${host}/v2`, { createConnection: () => sock, perMessageDeflate: false });
  } catch (e) { console.error(`[bridge ${id}] ${e.message}`); client.destroy(); return; }
  ws.binaryType = 'nodebuffer';
  ws.on('open', () => {
    client.on('data', (d) => { up += d.length; ws.send(d); });
    client.resume();
  });
  ws.on('message', (d) => { down += d.length; client.write(d); });
  const close = () => { client.destroy(); if (ws.readyState <= 1) ws.close(); };
  ws.on('close', () => { client.end(); console.error(`[bridge ${id}] closed (${up} B up, ${down} B down)`); });
  ws.on('error', (e) => { console.error(`[bridge ${id}] websocket error: ${e.message}`); close(); });
  client.on('end', close);
  client.on('error', close);
});

server.listen(Number(port), '127.0.0.1', () => console.error(`[bridge] 127.0.0.1:${port} -> wss://${host}/v2${proxy ? ' (via CONNECT proxy)' : ''}`));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(0));
