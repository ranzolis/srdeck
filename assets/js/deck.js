/* ============================================================
   Deck / cyberjack / commlink, configuração ASDF e programas
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;
  const Calc = window.SR.Calc;
  const Store = window.SR.Store;

  window.SR.Views = window.SR.Views || {};

  function options(list, selected, extra) {
    return list.map((item) =>
      '<option value="' + item.id + '"' + (item.id === selected ? " selected" : "") + ">" +
      U.esc(item.name) + (extra ? extra(item) : "") + "</option>"
    ).join("");
  }

  function ownedMark(id) {
    const own = Store.state.character.owned.find((o) => o.id === id);
    return own ? "" : " — não comprado";
  }

  function matrixBoxes(value, max) {
    let html = "";
    for (let i = 0; i < max; i++) {
      html += '<button class="cond-box ' + (i < value ? "filled matrix" : "") +
        '" data-matrix="' + i + '" aria-label="Dano de Matrix ' + (i + 1) + '"></button>';
    }
    return html;
  }

  /* ============================================================
     DECK
     ============================================================ */
  window.SR.Views.deck = {
    render(container) {
      const k = Calc.calc();
      const d = Store.state.deck;
      const cfg = k.cfg;
      const base = Calc.baseConfig();
      const deck = k.deck;
      const jack = k.jack;
      const comm = k.comm;

      const tile = (key, label, src, cls) =>
        '<div class="asdf-tile swap ' + cls + '" data-swap="' + key + '" title="Clique para trocar com outro atributo">' +
          '<div class="asdf-key">' + label + "</div>" +
          '<div class="asdf-val">' + U.num(cfg[key]) + "</div>" +
          '<div class="asdf-src">' + src + "</div>" +
        "</div>";

      container.innerHTML =
        '<div class="section-title"><h2>Deck &amp; Persona</h2><span class="line"></span></div>' +
        '<div class="grid-2">' +

          /* Seleção */
          '<section class="panel accent-neon">' +
            '<div class="panel-head"><div><div class="panel-kicker">Hardware</div>' +
            '<h2 class="panel-title"><span class="dot"></span>Equipamento de Matrix</h2></div></div>' +
            '<div class="stack">' +
              '<div class="field"><label>Cyberdeck</label><select id="selDeck" aria-label="Cyberdeck">' +
                options(D.DECKS, d.deckId, (x) => " · " + U.money(x.cost) + ownedMark(x.id)) +
              "</select></div>" +
              '<div class="field"><label>Cyberjack</label><select id="selJack" aria-label="Cyberjack">' +
                options(D.JACKS, d.cyberjackId, (x) => " · " + x.essence + " ESS · " + U.money(x.cost) + ownedMark(x.id)) +
              "</select></div>" +
              '<div class="field"><label>Commlink</label><select id="selComm" aria-label="Commlink">' +
                options(D.COMMLINKS, d.commlinkId, (x) => " · " + U.money(x.cost) + ownedMark(x.id)) +
              "</select></div>" +
            "</div>" +
            '<div class="metric-list mt-8">' +
              '<div class="metric"><span class="m-label">Device Rating do deck</span><span class="m-value neon">' + (deck ? deck.dr : "—") + "</span></div>" +
              '<div class="metric"><span class="m-label">Slots de programa</span><span class="m-value">' + (deck ? deck.slots : 0) + "</span></div>" +
              '<div class="metric"><span class="m-label">Cyberjack</span><span class="m-value">' + (jack ? "Rating " + jack.rating + " · +" + jack.init + " init" : "—") + "</span></div>" +
              '<div class="metric"><span class="m-label">Commlink (PAN)</span><span class="m-value">' + (comm ? "DR " + comm.dr : "—") + "</span></div>" +
            "</div>" +
          "</section>" +

          /* ASDF */
          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Persona</div>' +
            '<h2 class="panel-title"><span class="dot magenta"></span>Atributos ASDF</h2></div>' +
            '<button class="btn xs ghost" id="resetCfg">Valores base</button></div>' +
            '<div class="asdf">' +
              tile("attack", "ATTACK", "Deck", "") +
              tile("sleaze", "SLEAZE", "Deck", "") +
              tile("dp", "DATA PROC.", "Cyberjack", "magenta") +
              tile("firewall", "FIREWALL", "Cyberjack", "magenta") +
            "</div>" +
            '<p class="tiny dim mt-8">Clique em um atributo e depois em outro para trocar os valores (Reconfigure Matrix Attribute). Use Configurator para guardar uma troca.</p>' +
            '<div class="metric-list mt-8">' +
              '<div class="metric"><span class="m-label">Attack Rating (Attack + Sleaze)</span><span class="m-value neon">' + k.attackRating + "</span></div>" +
              '<div class="metric"><span class="m-label">Defense Rating (DP + Firewall + Armor)</span><span class="m-value">' + k.defenseRating + "</span></div>" +
              '<div class="metric"><span class="m-label">Data Processing efetivo</span><span class="m-value gold">' + k.dpEff + "</span></div>" +
              '<div class="metric"><span class="m-label">Matriz CM</span><span class="m-value">' + k.matrixCM + " caixas</span></div>" +
              '<div class="metric"><span class="m-label">Penalidade por dano</span><span class="m-value ' + (k.matrixPenalty < 0 ? "danger" : "dim") + '">' + (k.matrixPenalty || 0) + "</span></div>" +
            "</div>" +
            '<p class="metric-hint mb-0">Matriz CM = ⌈Device Rating / 2⌉ + 8 (p. 178). A cada 3 caixas, −1 dado em testes de Matrix.</p>' +
          "</section>" +

          /* Dano */
          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Integridade</div>' +
            '<h2 class="panel-title"><span class="dot"></span>Dano de Matrix</h2></div>' +
            '<span class="badge ' + (d.matrixDamage >= k.matrixCM ? "illegal" : "dim") + '">' +
              d.matrixDamage + " / " + k.matrixCM + "</span></div>" +
            '<div class="cond-track">' + matrixBoxes(d.matrixDamage, k.matrixCM) + "</div>" +
            '<p class="small muted mt-8">Quando o monitor enche, o deck é <strong>brickado</strong>. Se for headware, você sofre 8P (p. 284).</p>' +
            '<div class="btn-row">' +
              '<button class="btn sm ghost" data-matrix-add="1">+1 dano</button>' +
              '<button class="btn sm ghost" data-matrix-add="2">+2</button>' +
              '<button class="btn sm ghost" data-matrix-add="-1">−1</button>' +
              '<button class="btn sm danger" id="matrixReset">Reparar tudo</button>' +
            "</div>" +
            '<div class="greca mt-16"></div>' +
            '<div class="metric-list">' +
              '<div class="metric"><span class="m-label">Programa Biofeedback Filter</span><span class="m-value ' +
                (k.fx.filter ? "ok" : "dim") + '">' + (k.fx.filter ? "ativo" : "inativo") + "</span></div>" +
              '<div class="metric"><span class="m-label">Armadura da persona</span><span class="m-value">' + (k.fx.armor ? "+2 (Armor)" : "—") + "</span></div>" +
              '<div class="metric"><span class="m-label">Overwatch atual</span><span class="m-value danger">' + U.num(Store.state.play.os) + " / 40</span></div>" +
            "</div>" +
          "</section>" +

          /* PAN */
          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Rede pessoal</div>' +
            '<h2 class="panel-title"><span class="dot gold"></span>PAN</h2></div>' +
            '<span class="badge">' + (d.pan || []).length + " dispositivo(s)</span></div>" +
            '<ul class="list-clean">' + ((d.pan || []).map((item) =>
              '<li class="list-item"><span class="li-main">' + U.esc(item.name) +
              '<span class="li-sub">Device Rating ' + U.num(item.rating) + "</span></span>" +
              '<button class="btn xs danger" data-pan-del="' + U.esc(item.id) + '">remover</button></li>'
            ).join("") || '<li class="dim small">Nenhum dispositivo na PAN.</li>') + "</ul>" +
            '<div class="row gap-8 mt-8 wrap">' +
              '<input id="panName" aria-label="Nome do dispositivo" placeholder="Dispositivo" style="flex:1;min-width:120px">' +
              '<input id="panRating" aria-label="Device Rating" type="number" min="1" max="12" value="3" style="width:60px;text-align:center" title="Device Rating">' +
              '<button class="btn sm primary" id="panAdd">Adicionar</button>' +
            "</div>" +
          "</section>" +

        "</div>";

      /* listeners */
      const bindSelect = (id, key, cfgReset) => {
        const el = container.querySelector(id);
        if (!el) return;
        el.addEventListener("change", () => {
          Store.state.deck[key] = el.value;
          if (cfgReset) Store.state.deck.config = Calc.baseConfig();
          SR.Store.save();
          SR.App.refresh();
        });
      };
      bindSelect("#selDeck", "deckId", true);
      bindSelect("#selJack", "cyberjackId", true);
      bindSelect("#selComm", "commlinkId", false);

      let swap = null;
      container.querySelectorAll("[data-swap]").forEach((tileEl) => {
        tileEl.addEventListener("click", () => {
          const key = tileEl.dataset.swap;
          if (!swap) {
            swap = key;
            tileEl.classList.add("selected");
            return;
          }
          if (swap === key) { swap = null; tileEl.classList.remove("selected"); return; }
          const tmp = Store.state.deck.config[swap];
          Store.state.deck.config[swap] = Store.state.deck.config[key];
          Store.state.deck.config[key] = tmp;
          Store.state.deck.config = Calc.ensureConfig();
          SR.Store.save();
          SR.UI.toast("Reconfigurado", "Atributos " + swap.toUpperCase() + " e " + key.toUpperCase() + " trocados.");
          SR.App.refresh();
        });
      });

      const reset = container.querySelector("#resetCfg");
      if (reset) reset.addEventListener("click", () => {
        Store.state.deck.config = Calc.baseConfig();
        SR.Store.save();
        SR.App.refresh();
      });

      container.querySelectorAll("[data-matrix]").forEach((box) => {
        box.addEventListener("click", () => {
          const idx = Number(box.dataset.matrix);
          d.matrixDamage = (d.matrixDamage === idx + 1) ? idx : idx + 1;
          SR.App.refresh();
        });
      });
      container.querySelectorAll("[data-matrix-add]").forEach((btn) => {
        btn.addEventListener("click", () => {
          d.matrixDamage = Math.max(0, Math.min(k.matrixCM, d.matrixDamage + Number(btn.dataset.matrixAdd)));
          SR.App.refresh();
        });
      });
      const mReset = container.querySelector("#matrixReset");
      if (mReset) mReset.addEventListener("click", () => { d.matrixDamage = 0; SR.App.refresh(); });

      const panAdd = container.querySelector("#panAdd");
      if (panAdd) panAdd.addEventListener("click", () => {
        const name = container.querySelector("#panName").value.trim();
        const rating = U.clamp(container.querySelector("#panRating").value, 1, 12);
        if (!name) { SR.UI.toast("PAN", "Dê um nome ao dispositivo.", "gold"); return; }
        d.pan.push({ id: U.uid("pan"), name, rating });
        SR.App.refresh();
      });
      container.querySelectorAll("[data-pan-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          d.pan = d.pan.filter((x) => x.id !== btn.dataset.panDel);
          SR.App.refresh();
        });
      });

      // mantém cfg consistente
      Store.state.deck.config = cfg;
    }
  };

  /* ============================================================
     PROGRAMAS
     ============================================================ */
  window.SR.Views.programas = {
    render(container) {
      const k = Calc.calc();
      const d = Store.state.deck;
      const filter = Store.state.ui.programsFilter || "all";
      const slots = k.deck ? k.deck.slots : 0;
      const active = d.programIds || [];
      let list = D.PROGRAMS.slice();
      if (filter === "basic" || filter === "hacking") list = list.filter((p) => p.type === filter);

      container.innerHTML =
        '<div class="section-title"><h2>Programas</h2><span class="line"></span>' +
          '<span class="badge ' + (active.length > slots ? "illegal" : "minor") + '">' +
            active.length + " / " + slots + " slots</span></div>" +
        '<section class="panel accent-neon">' +
          '<div class="panel-head"><div><div class="panel-kicker">Software</div>' +
          '<h2 class="panel-title"><span class="dot"></span>Biblioteca de programas</h2></div>' +
          '<div class="filter-row">' +
            ["all", "basic", "hacking"].map((f) =>
              '<button class="chip ' + (filter === f ? "active" : "") + '" data-pfilter="' + f + '">' +
              (f === "all" ? "Todos" : f === "basic" ? "Básicos" : "Hacking") + "</button>").join("") +
          "</div></div>" +
          '<p class="small muted">Programas de hacking só rodam em decks. Programas básicos funcionam em decks e commlinks. Ativar/desativar é gratuito fora de combate.</p>' +
          '<div class="prog-grid">' + list.map((p) => {
            const on = active.includes(p.id);
            return '<div class="prog-card ' + (on ? "active " : "") + p.type + '">' +
              '<div class="prog-top"><div><h4>' + U.esc(p.name) + '</h4>' +
              '<span class="badge ' + (p.type === "hacking" ? "major" : "minor") + '">' +
                (p.type === "hacking" ? "Hacking" : "Básico") + "</span></div>" +
              '<label class="switch"><input type="checkbox" data-prog="' + p.id + '"' + (on ? " checked" : "") + ">" +
              '<span class="slider"></span></label></div>' +
              '<p>' + U.esc(p.desc) + "</p>" +
              '<div class="prog-foot"><span class="tiny dim">p. ' + p.page + "</span>" +
              '<span class="mono tiny ' + (on ? "neon" : "dim") + '">' + (on ? "ATIVO" : "inativo") + "</span></div>" +
            "</div>";
          }).join("") + "</div>" +
        "</section>";

      container.querySelectorAll("[data-pfilter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          Store.state.ui.programsFilter = btn.dataset.pfilter;
          SR.App.refresh();
        });
      });

      container.querySelectorAll("[data-prog]").forEach((input) => {
        input.addEventListener("change", () => {
          const id = input.dataset.prog;
          const idx = active.indexOf(id);
          if (idx >= 0) {
            active.splice(idx, 1);
          } else {
            if (active.length >= slots) {
              input.checked = false;
              SR.UI.toast("Slots cheios", "Desative um programa antes de ativar outro (deck com " + slots + " slots).", "gold");
              return;
            }
            active.push(id);
          }
          d.programIds = active;
          SR.App.refresh();
        });
      });
    }
  };
})();
