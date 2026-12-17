const { readFileSync } = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');

const adapter = readFileSync(path.resolve(__dirname, '../apps/godot-client/project/src/runtime/WebCampaignSaveFlush.gd'), 'utf8');
const script = adapter.match(/const REQUEST_FLUSH := """\r?\n([\s\S]*?)\r?\n"""/)[1];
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

test('rapid checkpoint requests and a periodic engine flush serialize', async () => {
  const h = harness();
  h.request();
  await tick();
  assert.equal(h.calls.length, 1);
  assert.equal(h.listeners.has('beforeunload'), true);
  h.request();
  h.request();
  const periodic = h.fs.sync();
  await tick();
  assert.equal(h.calls.length, 1);
  h.calls[0](null);
  await tick();
  assert.equal(h.calls.length, 2);
  assert.equal(h.listeners.has('beforeunload'), true);
  h.calls[1](null);
  await periodic;
  await tick();
  assert.equal(h.calls.length, 3);
  h.calls[2](null);
  await tick();
  assert.equal(h.listeners.has('beforeunload'), false);
  assert.deepEqual(h.warnings, []);
});

test('an unsuccessful flush stays guarded until a later flush succeeds', async () => {
  const h = harness();
  h.request();
  await tick();
  h.calls[0](new Error('synthetic storage failure'));
  await tick();
  assert.equal(h.listeners.has('beforeunload'), true);
  assert.equal(h.warnings.length, 1);
  h.request();
  await tick();
  h.calls[1](null);
  await tick();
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
