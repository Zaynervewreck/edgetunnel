import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const worker = readFileSync(new URL('../_worker.js', import.meta.url), 'utf8');

test('HTTPS upstream rejects IP hostnames', () => {
  assert.match(worker, /function requireStrictHTTPSProxyHostname\(hostname\)/);
  assert.match(worker, /isIPHostname\(hostname\).*不能使用 IP 地址/);
});

test('HTTPS upstream uses Cloudflare native TLS transport', () => {
  assert.match(worker, /secureTransport: 'on'/);
  assert.match(
    worker,
    /requireStrictHTTPSProxyHostname\(ctx代理参数\.hostname\);\s*newSocket = await httpConnect\([^;]+true/,
  );
});

test('insecure TLS mode is not enabled', () => {
  assert.doesNotMatch(worker, /insecure\s*:\s*true/);
});

test('legacy custom TLS connector is removed', () => {
  assert.doesNotMatch(worker, /httpsConnect\s*\(/);
});
