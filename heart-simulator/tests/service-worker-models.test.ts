import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/**
 * The service worker keeps 3D models across releases (cache first). A rebuilt model keeps its path and changes its
 * ?v= version (atlasData.layerUrl), so the worker must fetch the new version and drop the old one: otherwise a
 * returning device would keep showing the old anatomy for ever.
 */
type Res = { ok: boolean; type: string; body: string; clone: () => Res };
type Listener = (event: Record<string, unknown>) => void;

function worker() {
  const stores = new Map<string, Map<string, Res>>();
  const fetched: string[] = [];
  const failing = new Set<string>();
  const cacheOf = (name: string) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name)!;
    const key = (r: string | { url: string }) => (typeof r === 'string' ? r : r.url);
    return {
      match: async (r: string | { url: string }) => store.get(key(r)),
      put: async (r: string | { url: string }, res: Res) => { store.set(key(r), res); },
      keys: async () => Array.from(store.keys()).map((url) => ({ url })),
      delete: async (r: string | { url: string }) => store.delete(key(r)),
      add: async () => undefined,
    };
  };
  const listeners: Record<string, Listener> = {};
  const origin = 'https://app.test';
  const context = {
    self: {
      location: { href: `${origin}/sw.js?v=build1`, origin },
      addEventListener: (type: string, fn: Listener) => { listeners[type] = fn; },
      clients: { claim: async () => undefined },
    },
    caches: { open: async (name: string) => cacheOf(name), keys: async () => Array.from(stores.keys()), delete: async (name: string) => stores.delete(name) },
    fetch: async (r: string | { url: string }) => {
      const url = typeof r === 'string' ? r : r.url;
      fetched.push(url);
      const res: Res = { ok: !failing.has(url), type: 'basic', body: url, clone: () => res };
      return res;
    },
    URL, Promise, setTimeout, Response: { error: () => ({ ok: false, type: 'error' }) },
  };
  vm.runInNewContext(readFileSync(path.join(__dirname, '..', 'public', 'sw.js'), 'utf8'), context);
  const get = async (pathAndQuery: string): Promise<Res> => {
    let answer: Promise<Res> | undefined;
    listeners.fetch({
      request: { method: 'GET', url: origin + pathAndQuery, mode: 'cors', headers: { get: () => null, has: () => false } },
      respondWith: (p: Promise<Res>) => { answer = p; },
    });
    if (!answer) throw new Error(`the worker did not answer ${pathAndQuery}`);
    const res = await answer;
    await new Promise((resolve) => setTimeout(resolve, 0)); // let the clean-up that follows a store finish
    return res;
  };
  const post = async (urls: string[]) => {
    let work: Promise<unknown> = Promise.resolve();
    listeners.message({ data: { type: 'CACHE_URLS', urls }, waitUntil: (p: Promise<unknown>) => { work = p; } });
    await work;
  };
  const models = () => Array.from((stores.get('cardiosim-models-v1') ?? new Map()).keys()).map((u) => u.replace(origin, '')).sort();
  return { get, post, models, fetched, failing, origin };
}

describe('service worker: 3D models', () => {
  it('fetches a model once and then serves it from the device', async () => {
    const w = worker();
    await w.get('/models/body/respiratory.glb?v=aaaa1111');
    const again = await w.get('/models/body/respiratory.glb?v=aaaa1111');
    expect(w.fetched).toHaveLength(1);
    expect(again.body).toContain('v=aaaa1111');
  });

  it('a rebuilt model (new ?v=) is fetched, and the older copy of that file is removed', async () => {
    const w = worker();
    await w.get('/models/body/respiratory.glb?v=aaaa1111');
    await w.get('/models/body/nervous.glb?v=aaaa1111');
    await w.get('/models/heart.glb');
    const fresh = await w.get('/models/body/respiratory.glb?v=bbbb2222');
    expect(fresh.body).toContain('v=bbbb2222');
    expect(w.models()).toEqual(['/models/body/nervous.glb?v=aaaa1111', '/models/body/respiratory.glb?v=bbbb2222', '/models/heart.glb']);
  });

  it('keeps the old copy when the new one cannot be fetched', async () => {
    const w = worker();
    await w.get('/models/body/skeletal.glb?v=aaaa1111');
    w.failing.add(`${w.origin}/models/body/skeletal.glb?v=bbbb2222`);
    const res = await w.get('/models/body/skeletal.glb?v=bbbb2222');
    expect(res.ok).toBe(false);
    expect(w.models()).toEqual(['/models/body/skeletal.glb?v=aaaa1111']);
  });

  it('models the page reports after its first load are stored the same way', async () => {
    const w = worker();
    await w.get('/models/body/muscular.glb?v=aaaa1111');
    await w.post(['/models/body/muscular.glb?v=bbbb2222', '/models/body/renal.glb?v=bbbb2222']);
    expect(w.models()).toEqual(['/models/body/muscular.glb?v=bbbb2222', '/models/body/renal.glb?v=bbbb2222']);
  });
});
