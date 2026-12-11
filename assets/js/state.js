/* Estado, persistência e cálculos derivados */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;

  const KEY = "calavera-deck-v1";

  const DEFAULT = {
    schema: 1,
    character: {
      name: "Calavera",
      handle: "Calavera",
      metatype: "Humano",
      concept: "Decker de rua com máscara de caveira do Dia dos Mortos.",
      role: "Decker",
      age: "",
      pronouns: "",
      notes: "Máscara de caveira, motivos astecas, obsidiana e neon. Mantra: “la muerte es solo el próximo firewall”.",
      priorities: { metatype: "D", attributes: "C", skills: "A", magic: "E", resources: "B" },
      adjustments: { edge: 4 },
      attributes: {
        body: 2, agility: 2, reaction: 2, strength: 1,
        willpower: 2, logic: 6, intuition: 3, charisma: 2,
        edge: 5, magic: 0, resonance: 0
      },
      skills: {
        astral: 0, athletics: 3, biotech: 0, "close-combat": 0, con: 2,
        conjuring: 0, cracking: 6, electronics: 5, enchanting: 0,
        engineering: 0, "exotic-weapons": 0, firearms: 3, influence: 3,
        outdoors: 0, perception: 4, piloting: 0, sorcery: 0, stealth: 4, tasking: 0
      },
      specializations: { cracking: "Hacking", electronics: "Computer" },
      qualities: [
        { id: "analytical-mind", level: 1 },
        { id: "high-pain-tolerance", level: 1 },
        { id: "quick-healer", level: 1 },
        { id: "code-of-honor", level: 1 },
        { id: "distinctive-style", level: 1 }
      ],
      karmaExpenses: [],
      karmaNuyen: 0,
      owned: [
        { id: "renraku-kitsune", qty: 1 },
        { id: "cj4", qty: 1 },
        { id: "headware-deck", qty: 1 },
        { id: "transys-avalon", qty: 1 },
        { id: "armor-jacket", qty: 1 },
        { id: "helmet", qty: 1 },
        { id: "ares-predator", qty: 1 },
        { id: "combat-knife", qty: 1 },
        { id: "medkit-r3", qty: 1 },
        { id: "fake-sin-r4", qty: 1 },
        { id: "fake-license-r4", qty: 1 },
        { id: "trodes", qty: 1 },
        { id: "ar-gloves", qty: 1 },
        { id: "backpack", qty: 1 },
        { id: "stim-patch-r3", qty: 2 },
        { id: "lifestyle-middle", qty: 1 },
        { id: "docwagon-gold", qty: 1 },
        { id: "goggles-r4", qty: 1 },
        { id: "earbuds-r3", qty: 1 },
        { id: "jammer-r4", qty: 1 },
        { id: "white-noise-r4", qty: 1 },
        { id: "trauma-patch", qty: 1 },
        { id: "datajack", qty: 1 },
        { id: "smartlink", qty: 1 },
        { id: "cybereyes-r2", qty: 1 },
        { id: "biomonitor", qty: 1 },
        { id: "grapple-gun", qty: 1 },
        { id: "survival-kit", qty: 1 },
        { id: "subvocal-mic", qty: 1 },
        { id: "micro-transceiver", qty: 1 },
        { id: "flashlight", qty: 1 },
        { id: "armor-clothing", qty: 1 },
        { id: "medkit-supplies", qty: 1 }
      ],
      contacts: [
        { id: "c1", name: "Fixer: \"La Catrina\"", connection: 2, loyalty: 2, notes: "Contatos em Aztechnology e no submundo." },
        { id: "c2", name: "Street Doc: Ixchel", connection: 2, loyalty: 2, notes: "Clínica clandestina em Puyallup." },
        { id: "c3", name: "Decker: Nadja", connection: 2, loyalty: 2, notes: "Alia de Matrix; deve um favor." }
      ],
      knowledge: [
        { id: "k1", name: "Matrix corporativa", rating: 3, type: "knowledge" },
        { id: "k2", name: "Mitologia asteca", rating: 1, type: "knowledge" },
        { id: "k3", name: "Espanhol", rating: 2, type: "language" }
      ],
      nativeLanguage: "Português",
      created: true
    },
    deck: {
      deckId: "renraku-kitsune",
      cyberjackId: "cj4",
      commlinkId: "transys-avalon",
      config: { attack: 7, sleaze: 6, dp: 7, firewall: 6 },
      programIds: ["baby-monitor", "toolbox", "armor", "exploit", "stealth"],
      matrixDamage: 0,
      pan: [
        { id: "p1", name: "Ares Predator VI (smartlink)", rating: 3 },
        { id: "p2", name: "Cybereyes", rating: 2 },
        { id: "p3", name: "Medkit", rating: 3 }
      ]
    },
    play: {
      edge: 5,
      stun: 0,
      physical: 0,
      os: 0,
      osLog: [],
      noise: 0,
      mode: "hotsim",
      jackInitMode: "gear",
      minorUsed: 0,
      majorUsed: 0,
      lastInit: null,
      targetDefense: 12,
      log: []
    },
    ui: {
      tab: "painel",
      wizardStep: 0,
      wizardOpen: false,
      actionsFilter: "all",
      actionsQuery: "",
      referenceTab: "regras",
      houseRules: "",
      reducedNeon: false
    }
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  const Store = {
    state: null,
    load() {
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { saved = null; }
      this.state = U.deepMerge(clone(DEFAULT), saved || {});
      if (!this.state.play) this.state.play = clone(DEFAULT.play);
      if (!this.state.ui) this.state.ui = clone(DEFAULT.ui);
      if (!Array.isArray(this.state.deck.pan)) this.state.deck.pan = [];
      if (!Array.isArray(this.state.play.osLog)) this.state.play.osLog = [];
      return this.state;
    },
    save() {
      try {
        localStorage.setItem(KEY, JSON.stringify(this.state));
      } catch (e) {
        console.warn("Não foi possível salvar", e);
      }
    },
    reset() {
      this.state = clone(DEFAULT);
      this.save();
    },
    export() {
      return JSON.stringify(this.state, null, 2);
    },
    import(text) {
      const parsed = JSON.parse(text);
      this.state = U.deepMerge(clone(DEFAULT), parsed);
      this.save();
      return this.state;
    }
  };

  function priority(cat) { return D.PRIORITIES[Store.state.character.priorities[cat]] || D.PRIORITIES.E; }
  function metatypeInfo() { return D.METATYPES[Store.state.character.metatype] || D.METATYPES.Humano; }
  function getDeck() { return D.DECKS.find((d) => d.id === Store.state.deck.deckId) || null; }
  function getJack() { return D.JACKS.find((j) => j.id === Store.state.deck.cyberjackId) || null; }
  function getCommlink() { return D.COMMLINKS.find((c) => c.id === Store.state.deck.commlinkId) || null; }
  function getProgram(id) { return D.PROGRAMS.find((p) => p.id === id) || null; }
  function getAction(id) { return D.ACTIONS.find((a) => a.id === id) || null; }

  function ownedItem(id) {
    return Store.state.character.owned.find((o) => o.id === id) || null;
  }

  function effects() {
    const map = {};
    Store.state.deck.programIds.forEach((id) => {
      const p = getProgram(id);
      if (p) map[p.effect] = true;
    });
    return map;
  }

  function qualityLevel(id) {
    let total = 0;
    Store.state.character.qualities.forEach((q) => {
      if (q.id === id) total += q.level || 1;
    });
    return total;
  }

  function baseConfig() {
    const deck = getDeck();
    const jack = getJack();
    return {
      attack: deck ? deck.attack : 0,
      sleaze: deck ? deck.sleaze : 0,
      dp: jack ? jack.dp : 0,
      firewall: jack ? jack.firewall : 0
    };
  }

  function ensureConfig() {
    const cfg = Store.state.deck.config;
    const base = baseConfig();
    if (!cfg || cfg.attack == null || cfg.sleaze == null || cfg.dp == null || cfg.firewall == null) {
      Store.state.deck.config = base;
    }
    return Store.state.deck.config;
  }

  function calc() {
    const c = Store.state.character;
    const p = Store.state.play;
    const deck = getDeck();
    const jack = getJack();
    const comm = getCommlink();
    const cfg = ensureConfig();
    const fx = effects();

    const dpEff = cfg.dp + (fx.dp ? 1 : 0);
    const noise = Math.max(0, U.num(p.noise) - (fx.noise ? 2 : 0));
    const attackRating = cfg.attack + cfg.sleaze;
    const defenseRating = dpEff + cfg.firewall + (fx.armor ? 2 : 0);
    const targetDefense = U.num(p.targetDefense);
    const edgeDelta = attackRating - targetDefense;
    const edgeBonus = edgeDelta >= 4 ? 1 : edgeDelta <= -4 ? -1 : 0;

    const matrixCM = deck ? U.ceilHalf(deck.dr) + 8 : 0;
    const matrixPenalty = -Math.floor(U.num(Store.state.deck.matrixDamage) / 3);

    const builtTough = qualityLevel("built-tough");
    const toughness = qualityLevel("toughness") ? 1 : 0;
    const glassJaw = qualityLevel("glass-jaw");
    const physicalCM = 8 + U.ceilHalf(c.attributes.body) + builtTough + toughness;
    const stunCM = Math.max(1, 8 + U.ceilHalf(c.attributes.willpower) - glassJaw);

    const mode = p.mode || "hotsim";
    const jackInit = jack ? (p.jackInitMode === "matrix" ? (jack.rating <= 3 ? 1 : 2) : jack.init) : 0;
    let initBase, initDice;
    if (mode === "ar") {
      initBase = c.attributes.reaction + c.attributes.intuition;
      initDice = 1;
    } else if (mode === "cold") {
      initBase = c.attributes.intuition + dpEff + jackInit;
      initDice = 3;
    } else {
      initBase = c.attributes.intuition + dpEff + jackInit;
      initDice = 4;
    }

    // Armadura física: melhor armadura + capacete (se não for full body).
    let armorBest = 0;
    let hasFull = false;
    c.owned.forEach((o) => {
      const g = D.GEAR.find((x) => x.id === o.id);
      if (g && g.cat === "Armadura" && g.armor) {
        if (g.id === "full-body-armor") hasFull = true;
        armorBest = Math.max(armorBest, g.armor);
      }
    });
    let helmet = 0;
    if (!hasFull && ownedItem("helmet")) helmet = 2;
    const armorRating = armorBest + helmet;

    // Essência
    let essenceUsed = 0;
    c.owned.forEach((o) => {
      const j = D.JACKS.find((x) => x.id === o.id);
      const g = D.GEAR.find((x) => x.id === o.id);
      if (j) essenceUsed += j.essence * (o.qty || 1);
      if (g && g.essence) essenceUsed += g.essence * (o.qty || 1);
    });
    essenceUsed = Math.round(essenceUsed * 100) / 100;

    // Nuyen
    const nuyenPool = priority("resources").resources + U.num(c.karmaNuyen) * 2000;
    let nuyenSpent = 0;
    c.owned.forEach((o) => {
      const item = shopItem(o.id);
      if (item) nuyenSpent += item.cost * (o.qty || 1);
    });

    // Karma
    const positive = c.qualities.reduce((sum, q) => {
      const qd = qualityDef(q.id);
      const isPos = qd && D.QUALITIES.positive.some((x) => x.id === qd.id);
      return sum + (isPos ? qd.cost * (q.level || 1) : 0);
    }, 0);
    const negative = c.qualities.reduce((sum, q) => {
      const qd = qualityDef(q.id);
      const isNeg = qd && D.QUALITIES.negative.some((x) => x.id === qd.id);
      return sum + (isNeg ? qd.cost * (q.level || 1) : 0);
    }, 0);
    const negativeCredit = Math.min(20, negative);
    const karmaSpentManual = (c.karmaExpenses || []).reduce((s, k) => s + U.num(k.cost), 0);
    const karmaTotal = 50 + negativeCredit - positive - karmaSpentManual - U.num(c.karmaNuyen);

    // Pontos de criação
    const attrSpent = ["body", "agility", "reaction", "strength", "willpower", "logic", "intuition", "charisma"]
      .reduce((s, k) => s + Math.max(0, U.num(c.attributes[k]) - 1), 0);
    const attrPool = priority("attributes").attributes;
    const adjustSpent = Object.values(c.adjustments || {}).reduce((s, n) => s + U.num(n), 0);
    const adjustPool = priority("metatype").meta;
    const skillSpent = Object.keys(c.skills).reduce((s, k) => s + U.num(c.skills[k]), 0) +
      Object.keys(c.specializations || {}).filter((k) => c.specializations[k] && U.num(c.skills[k]) > 0).length;
    const skillPool = priority("skills").skills;
    const contactSpent = (c.contacts || []).reduce((s, x) => s + U.num(x.connection) + U.num(x.loyalty), 0);
    const contactPool = c.attributes.charisma * 6;
    const knowledgeSpent = (c.knowledge || []).reduce((s, x) => s + U.num(x.rating), 0);
    const knowledgePool = c.attributes.logic;
    const qualityCount = c.qualities.length;
    const netQualityKarma = positive - negative;

    return {
      deck, jack, comm, cfg, fx, matrixCM, matrixPenalty, physicalCM, stunCM,
      dpEff, noise, attackRating, defenseRating, targetDefense, edgeDelta, edgeBonus,
      initBase, initDice, mode, jackInit,
      armorRating, physicalDR: c.attributes.body + armorRating,
      essenceUsed, essenceMax: 6, essenceLeft: Math.round((6 - essenceUsed) * 100) / 100,
      nuyenPool, nuyenSpent, nuyenLeft: nuyenPool - nuyenSpent,
      karmaTotal, positive, negative, negativeCredit, karmaSpentManual,
      attrSpent, attrPool, adjustSpent, adjustPool, skillSpent, skillPool,
      contactSpent, contactPool, knowledgeSpent, knowledgePool, qualityCount, netQualityKarma
    };
  }

  function qualityDef(id) {
    return D.QUALITIES.positive.find((q) => q.id === id) ||
      D.QUALITIES.negative.find((q) => q.id === id) || null;
  }

  function shopItem(id) {
    const deck = D.DECKS.find((d) => d.id === id);
    if (deck) return { id: deck.id, name: deck.name, cat: "Cyberdeck", cost: deck.cost, avail: deck.avail, availText: deck.availText };
    const jack = D.JACKS.find((j) => j.id === id);
    if (jack) return { id: jack.id, name: jack.name, cat: "Cyberjack", cost: jack.cost, avail: jack.avail, availText: jack.availText, essence: jack.essence };
    const comm = D.COMMLINKS.find((c) => c.id === id);
    if (comm) return { id: comm.id, name: comm.name, cat: "Commlink", cost: comm.cost, avail: comm.avail, availText: comm.availText };
    const gear = D.GEAR.find((g) => g.id === id);
    if (gear) return gear;
    return null;
  }

  function validation() {
    const c = Store.state.character;
    const k = calc();
    const errors = [];
    const warnings = [];

    const p = c.priorities;
    const rows = ["A", "B", "C", "D", "E"];
    const used = {};
    Object.keys(p).forEach((cat) => {
      const row = p[cat];
      if (used[row]) errors.push("Prioridade " + row + " usada em duas categorias.");
      used[row] = true;
    });
    rows.forEach((r) => { if (!used[r]) errors.push("A prioridade " + r + " não foi usada."); });

    const meta = metatypeInfo();
    if (!D.PRIORITIES[p.metatype].metaOptions.includes(c.metatype)) {
      errors.push("O metatipo " + c.metatype + " não está disponível na prioridade " + p.metatype + ".");
    }
    if (k.attrSpent > k.attrPool) errors.push("Pontos de atributo acima do limite (" + k.attrSpent + "/" + k.attrPool + ").");
    if (k.attrSpent < k.attrPool) warnings.push("Você ainda tem " + (k.attrPool - k.attrSpent) + " ponto(s) de atributo para gastar.");
    if (k.adjustSpent > k.adjustPool) errors.push("Pontos de ajuste acima do limite (" + k.adjustSpent + "/" + k.adjustPool + ").");
    if (k.adjustSpent < k.adjustPool) warnings.push("Você ainda tem " + (k.adjustPool - k.adjustSpent) + " ponto(s) de ajuste para gastar.");

    Object.keys(c.attributes).forEach((key) => {
      if (["magic", "resonance"].includes(key)) return;
      const max = key === "edge" ? meta.maxima.edge : meta.maxima[key];
      if (max && c.attributes[key] > max) errors.push("Atributo " + key + " acima do máximo " + max + ".");
    });
    const atMax = ["body", "agility", "reaction", "strength", "willpower", "logic", "intuition", "charisma"]
      .filter((key) => c.attributes[key] >= 6);
    if (atMax.length > 1) errors.push("Só um atributo pode começar no máximo (6).");
    if (c.attributes.edge < 1) errors.push("Edge precisa ser pelo menos 1.");

    if (k.skillSpent > k.skillPool) errors.push("Pontos de perícia acima do limite (" + k.skillSpent + "/" + k.skillPool + ").");
    if (k.skillSpent < k.skillPool) warnings.push("Você ainda tem " + (k.skillPool - k.skillSpent) + " ponto(s) de perícia para gastar.");
    const skillsAt6 = D.SKILLS.filter((s) => U.num(c.skills[s.id]) >= 6);
    if (skillsAt6.length > 1) errors.push("Só uma perícia pode começar no máximo (6).");
    Object.keys(c.specializations || {}).forEach((sid) => {
      if (c.specializations[sid] && U.num(c.skills[sid]) < 1) {
        errors.push("Especialização em " + sid + " exige ao menos 1 rank na perícia.");
      }
    });

    if (k.qualityCount > 6) errors.push("Máximo de 6 qualidades na criação.");
    if (k.negative > 20) errors.push("Qualidades negativas dão no máximo 20 Karma.");
    if (k.netQualityKarma > 20) errors.push("O bônus líquido de qualidades não pode passar de 20 Karma.");
    if (k.karmaTotal < 0) errors.push("Você gastou mais Karma do que tinha (" + k.karmaTotal + ").");

    if (k.nuyenSpent > k.nuyenPool) errors.push("Você gastou mais nuyen do que tinha (" + U.money(k.nuyenSpent) + " de " + U.money(k.nuyenPool) + ").");
    if (k.nuyenLeft > 5000) warnings.push("Sobraram " + U.money(k.nuyenLeft) + ". Na criação, o máximo de nuyen inicial é 5.000¥ — gaste o restante.");
    if (k.nuyenLeft < 0) errors.push("Nuyen insuficiente.");
    if (k.essenceUsed > 6) errors.push("Essência acima de 6,0.");
    if (k.essenceLeft < 0) errors.push("Essência negativa.");
    const illegal = c.owned.filter((o) => {
      const item = shopItem(o.id);
      return item && item.avail > 6;
    });
    if (illegal.length) warnings.push("Itens com Disponibilidade acima de 6 não podem ser comprados na criação: " + illegal.map((o) => shopItem(o.id).name).join(", ") + ".");

    if (k.contactSpent > k.contactPool) errors.push("Pontos de contato acima do limite (" + k.contactSpent + "/" + k.contactPool + ").");
    (c.contacts || []).forEach((ct) => {
      if (U.num(ct.connection) > c.attributes.charisma || U.num(ct.loyalty) > c.attributes.charisma) {
        errors.push("Contato " + ct.name + ": Connection/Loyalty não pode passar do Carisma (" + c.attributes.charisma + ").");
      }
    });
    if (k.contactSpent < k.contactPool) warnings.push("Você ainda tem " + (k.contactPool - k.contactSpent) + " ponto(s) de contato para gastar.");
    if (k.knowledgeSpent > k.knowledgePool) errors.push("Perícias de conhecimento acima do limite (" + k.knowledgeSpent + "/" + k.knowledgePool + ").");

    if (!c.name) errors.push("O personagem precisa de um nome.");
    return { errors, warnings };
  }

  window.SR.Store = Store;
  window.SR.Calc = {
    priority, metatypeInfo, getDeck, getJack, getCommlink, getProgram, getAction,
    ownedItem, effects, qualityLevel, calc, qualityDef, shopItem, validation, baseConfig, ensureConfig
  };
})();
