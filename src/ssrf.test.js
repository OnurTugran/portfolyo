import test from 'node:test';
import assert from 'node:assert/strict';
import { ipVariants, naiveBlocks, safeBlocks } from './ssrf.js';

test('iç adresin gizli yazımları zayıf filtreyi geçer, doğru filtre hepsini yakalar', () => {
  for (const ip of ['169.254.169.254', '127.0.0.1', '10.0.0.8', '172.16.0.1', '172.31.255.255', '192.168.0.1', '0.0.0.0']) {
    const [plain, ...hidden] = ipVariants(ip).map(([, host]) => host);
    assert.ok(naiveBlocks(plain), ip);
    for (const host of hidden) assert.ok(!naiveBlocks(host), host);
    for (const host of [plain, ...hidden]) assert.ok(safeBlocks(host), host);
  }
});

test('dış adresler engellenmez', () => {
  for (const ip of ['8.8.8.8', '172.32.0.1', '100.0.0.1', '192.169.0.1'])
    for (const [, host] of ipVariants(ip)) assert.ok(!naiveBlocks(host) && !safeBlocks(host), host);
});

test('geçersiz girdi reddedilir', () => {
  for (const bad of ['', '1.2.3', '256.1.1.1', '010.0.0.1', 'a.b.c.d', '1.2.3.4/x', '1..2.3']) assert.equal(ipVariants(bad), null, bad);
});
