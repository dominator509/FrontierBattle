import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { test } from 'vitest';

const adapter = readFileSync(new URL('../apps/godot-client/project/src/runtime/WebCampaignSaveGuard.gd', import.meta.url), 'utf8');
const script = adapter.match(/const MARK_PENDING := """\r?\n([\s\S]*?)\r?\n"""/)[1];
const tick = () => new Promise(resolve => setImmediate(resolve));

function harness({ available = true } = {}) {
  const listeners = new Map();
  const calls = [];
  const warnings = [];
  const fs = { _syncing: false, is_persistent: () => true };
  fs.sync = () => {
    assert.equal(fs._syncing, false, 'transactions must never overlap');
    fs._syncing = true;
    return new Promise(resolve => {
      calls.push(error => {
        fs._syncing = false;
        resolve(error);
      });
    });
  };
  const state = {
    Module: {},
    console: { warn: message => warnings.push(message) },
    queueMicrotask,
    setTimeout,
    addEventListener: (name, handler) => listeners.set(name, handler),
    removeEventListener: (name, handler) => {
      assert.equal(listeners.get(name), handler);
      listeners.delete(name);
    },
  };
  if (available) Object.assign(state, { GodotFS: fs, GodotOS: {} });
  const ctx = vm.createContext(state);
  return { fs, calls, warnings, listeners, request: () => vm.runInContext(script, ctx) };
}

test('the guard waits for the latest engine flush without issuing its own', async () => {
  const h = harness();
  h.request();
  assert.equal(h.calls.length, 0);
  const firstFlush = h.fs.sync();
  assert.equal(h.calls.length, 1);
  h.request();
  h.request();
  assert.equal(h.fs.sync(), firstFlush);
  assert.equal(h.calls.length, 1);
  h.calls[0](null);
  await firstFlush;
  assert.equal(h.listeners.has('beforeunload'), true);
  const latestFlush = h.fs.sync();
  h.calls[1](null);
  await latestFlush;
  assert.equal(h.listeners.has('beforeunload'), false);
  assert.deepEqual(h.warnings, []);
});

test('an unsuccessful flush stays guarded until a later engine flush succeeds', async () => {
  const h = harness();
  h.request();
  const first = h.fs.sync();
  h.calls[0](new Error('synthetic storage failure'));
  await first;
  assert.equal(h.listeners.has('beforeunload'), true);
  assert.equal(h.warnings.length, 1);
  const retry = h.fs.sync();
  h.calls[1](null);
  await retry;
  assert.equal(h.listeners.has('beforeunload'), false);
});

test('an incompatible Web template keeps the pending-navigation guard', async () => {
  const h = harness({ available: false });
  h.request();
  await tick();
  assert.equal(h.listeners.has('beforeunload'), true);
  assert.equal(h.calls.length, 0);
  assert.equal(h.warnings.length, 1);
});
