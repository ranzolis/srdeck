/* ============================================================
   Estado de jogo — Calavera (ficha fixa)
   Só o que muda durante a sessão é editável e persistido.
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;

  const KEY = "calavera-deck-v2";

  const DEFAULT = {
    schema: 2,
    play: {
      edge: 5,
      os: 0,
      osLog: [],
      physical: 0,
      stun: 0,
      matrix: 0,
      mode: "hotsim",
      noise: 0,
      ammo: 30,
      spareMags: 3,
      persona: { attack: 8, sleaze: 7, dp: 2, firewall: 1 },
      programs: [],
      lastInit: null,
      notes: ""
    },
    ui: {
      tab: "painel",
      reducedNeon: false,
      actionFilter: "all",
      actionQuery: "",
      programCatalogOpen: false
    }
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function normalize(state) {
    state = U.deepMerge(clone(DEFAULT), state || {});
    const p = state.play;
    p.edge = U.clamp(p.edge, 0, D.identity.edgeMax);
    p.os = U.clamp(p.os, 0, 99);
    p.physical = U.clamp(p.physical, 0, D.conditions.physical);
    p.stun = U.clamp(p.stun, 0, D.conditions.stun);
    p.matrix = U.clamp(p.matrix, 0, D.conditions.matrix);
    p.noise = U.clamp(p.noise, 0, 20);
    p.ammo = U.clamp(p.ammo, 0, 30);
    p.spareMags = U.clamp(p.spareMags, 0, 99);
    if (!p.persona || typeof p.persona !== "object") p.persona = clone(DEFAULT.play.persona);
    ["attack", "sleaze", "dp", "firewall"].forEach((k) => {
      p.persona[k] = U.clamp(p.persona[k], 0, 20);
    });
    if (!Array.isArray(p.osLog)) p.osLog = [];
    const validPrograms = (D.programs || []).map((prog) => prog.id);
    if (!Array.isArray(p.programs)) p.programs = [];
    p.programs = p.programs
      .filter((id, i, arr) => validPrograms.includes(id) && arr.indexOf(id) === i)
      .slice(0, D.matrix.deck.slots);
    if (!state.ui) state.ui = clone(DEFAULT.ui);
    state.ui.programCatalogOpen = !!state.ui.programCatalogOpen;
    return state;
  }

  const Store = {
    state: null,

    load() {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { saved = null; }
      this.state = normalize(saved);
      return this.state;
    },

    save() {
      try {
        localStorage.setItem(KEY, JSON.stringify(this.state));
      } catch (e) {
        console.warn("Não foi possível salvar o estado", e);
      }
    },

    update(mutator) {
      mutator(this.state);
      this.state = normalize(this.state);
      this.save();
      return this.state;
    },

    reset() {
      this.state = clone(DEFAULT);
      this.save();
      return this.state;
    },

    export() {
      return JSON.stringify(this.state, null, 2);
    },

    import(text) {
      const parsed = JSON.parse(text);
      this.state = normalize(parsed);
      this.save();
      return this.state;
    }
  };

  const MODES = {
    ar: { label: "AR", init: D.matrix.persona.arInit, note: "Realidade aumentada: você continua no mundo físico." },
    vr: { label: "VR FRIO", init: D.matrix.persona.vrInit, note: "VR frio: dano de Matrix vira Stun." },
    hotsim: { label: "VR HOT", init: D.matrix.persona.hotInit, note: "VR quente: dano de Matrix vira dano físico e dá bônus de iniciativa." }
  };

  function calc() {
    const p = Store.state.play;
    const persona = p.persona;
    const attackRating = U.num(persona.attack) + U.num(persona.sleaze);
    const defenseRating = U.num(persona.dp) + U.num(persona.firewall);
    const physicalRows = Math.ceil(U.num(p.physical) / 3);
    const stunRows = Math.ceil(U.num(p.stun) / 3);
    const matrixPenalty = Math.floor(U.num(p.matrix) / 3);
    const conditionPenalty = physicalRows + stunRows;

    return {
      edgeMax: D.identity.edgeMax,
      persona,
      attackRating,
      defenseRating,
      physicalRows,
      stunRows,
      matrixPenalty,
      conditionPenalty,
      matrixDefensePenalty: defenseRating - matrixPenalty,
      mode: MODES[p.mode] || MODES.hotsim,
      modeKey: MODES[p.mode] ? p.mode : "hotsim",
      matrixInit: (MODES[p.mode] || MODES.hotsim).init,
      quickMatrixInit: D.matrix.persona.quickInit,
      physicalInit: D.combat.physicalInit,
      ammo: U.num(p.ammo),
      spareMags: U.num(p.spareMags)
    };
  }

  window.SR.Store = Store;
  window.SR.Calc = { calc, MODES };
})();
