/*
 * Lost Crew storage layer — ONE small swappable module.
 *
 * Every game that saves data (Autopsy Q&A votes, Poster Seance candles,
 * Graveyard Guest Book entries) talks ONLY to window.LostCrewStore.
 * All methods return Promises so a real shared backend (Firebase, Supabase,
 * a tiny serverless API...) can be plugged in later without touching game code.
 *
 * Interface:
 *   get(key, fallback)        -> Promise<value>
 *   set(key, value)           -> Promise<void>
 *   increment(key, by=1)      -> Promise<number>   (counters: votes, candles)
 *   append(key, item, max)    -> Promise<array>    (lists: guest book)
 *   list(key)                 -> Promise<array>
 *
 * To swap: write an adapter object with the same five methods and call
 *   LostCrewStore.use(myAdapter)
 * before the game scripts run (e.g. in a <script> after this file).
 * Example sketch for Supabase is at the bottom of this file (commented out).
 */
(function (global) {
  'use strict';
  var PREFIX = 'lostcrew:';

  var localAdapter = {
    name: 'localStorage',
    _read: function (key, fallback) {
      try {
        var raw = global.localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    _write: function (key, value) {
      try { global.localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* private mode / full */ }
    },
    get: function (key, fallback) { return Promise.resolve(this._read(key, fallback)); },
    set: function (key, value) { this._write(key, value); return Promise.resolve(); },
    increment: function (key, by) {
      var n = Number(this._read(key, 0)) + (by == null ? 1 : by);
      this._write(key, n);
      return Promise.resolve(n);
    },
    append: function (key, item, max) {
      var arr = this._read(key, []);
      if (!Array.isArray(arr)) arr = [];
      arr.push(item);
      if (max && arr.length > max) arr = arr.slice(arr.length - max);
      this._write(key, arr);
      return Promise.resolve(arr);
    },
    list: function (key) {
      var arr = this._read(key, []);
      return Promise.resolve(Array.isArray(arr) ? arr : []);
    }
  };

  var active = localAdapter;
  var REQUIRED = ['get', 'set', 'increment', 'append', 'list'];

  global.LostCrewStore = {
    use: function (adapter) {
      REQUIRED.forEach(function (m) {
        if (typeof adapter[m] !== 'function') throw new Error('LostCrewStore adapter missing ' + m + '()');
      });
      active = adapter;
    },
    backend: function () { return active.name || 'custom'; },
    get: function (k, f) { return active.get(k, f); },
    set: function (k, v) { return active.set(k, v); },
    increment: function (k, by) { return active.increment(k, by); },
    append: function (k, item, max) { return active.append(k, item, max); },
    list: function (k) { return active.list(k); }
  };

  /* --- Example future adapter (NOT active; needs a real project + moderation) ---
  var supabaseAdapter = {
    name: 'supabase',
    get: async (k, f) => { const { data } = await sb.from('kv').select('v').eq('k', k).maybeSingle(); return data ? data.v : f; },
    set: async (k, v) => { await sb.from('kv').upsert({ k, v }); },
    increment: async (k, by = 1) => { const { data } = await sb.rpc('incr', { k, by }); return data; },
    append: async (k, item) => { await sb.from('entries').insert({ k, item }); return supabaseAdapter.list(k); },
    list: async (k) => { const { data } = await sb.from('entries').select('item').eq('k', k).order('id'); return (data || []).map(r => r.item); }
  };
  LostCrewStore.use(supabaseAdapter);
  ------------------------------------------------------------------------------- */
})(window);
