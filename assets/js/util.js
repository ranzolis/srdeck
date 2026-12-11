/* Utilidades gerais do Calavera Deck */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clamp(n, min, max) {
    n = Number(n);
    if (Number.isNaN(n)) n = min;
    return Math.max(min, Math.min(max, n));
  }

  function num(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : (fallback || 0);
  }

  function uid(prefix) {
    return (prefix || "id") + "-" + Math.random().toString(36).slice(2, 9);
  }

  function money(value) {
    const n = Math.round(Number(value) || 0);
    return n.toLocaleString("pt-BR") + "¥";
  }

  function signed(n) {
    n = Number(n) || 0;
    return (n >= 0 ? "+" : "") + n;
  }

  function ceilHalf(n) {
    return Math.ceil((Number(n) || 0) / 2);
  }

  function rollPool(pool) {
    pool = Math.max(0, Math.floor(Number(pool) || 0));
    const dice = [];
    for (let i = 0; i < pool; i++) dice.push(1 + Math.floor(Math.random() * 6));
    return analyzeDice(dice);
  }

  function analyzeDice(dice) {
    const hits = dice.filter((d) => d >= 5).length;
    const ones = dice.filter((d) => d === 1).length;
    const glitch = ones >= Math.ceil(dice.length / 2) && dice.length > 0;
    const critical = glitch && hits === 0;
    return {
      dice,
      hits,
      ones,
      glitch,
      critical,
      text: critical ? "CRITICAL GLITCH" : glitch ? "GLITCH" : hits > 0 ? hits + " hit(s)" : "Sem hits"
    };
  }

  function deepMerge(base, extra) {
    if (Array.isArray(base)) return Array.isArray(extra) ? extra : base.slice();
    if (base && typeof base === "object") {
      const out = {};
      Object.keys(base).forEach((k) => { out[k] = deepMerge(base[k], extra ? extra[k] : undefined); });
      if (extra && typeof extra === "object" && !Array.isArray(extra)) {
        Object.keys(extra).forEach((k) => { if (!(k in out)) out[k] = extra[k]; });
      }
      return out;
    }
    return extra === undefined ? base : extra;
  }

  function download(filename, text) {
    const blob = new Blob([text], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 200);
  }

  function debounce(fn, ms) {
    let t;
    return function () {
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(null, args), ms);
    };
  }

  window.SR = window.SR || {};
  window.SR.U = {
    $, $$, esc, clamp, num, uid, money, signed, ceilHalf, rollPool, analyzeDice,
    deepMerge, download, debounce
  };
})();
