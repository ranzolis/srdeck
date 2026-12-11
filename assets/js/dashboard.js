/* ============================================================
   Painel de jogo — OS, Edge, condições, iniciativa e ações
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;
  const Calc = window.SR.Calc;
  const Store = window.SR.Store;

  window.SR.Views = window.SR.Views || {};

  const MODE_LABEL = { ar: "AR", cold: "COLD-SIM", hotsim: "HOT-SIM" };

  function osColor(os) {
    if (os >= 40) return "var(--danger)";
    if (os >= 30) return "var(--magenta)";
    if (os >= 20) return "var(--gold)";
    return "var(--neon)";
  }

  function boxes(value, max, kind) {
    let html = "";
    for (let i = 0; i < max; i++) {
      html += '<button class="cond-box ' + (i < value ? "filled " + kind : "") +
        '" data-cond="' + kind + '" data-index="' + i + '" aria-label="' + kind + " " + (i + 1) + '"></button>';
    }
    return html;
  }

  function edgePips(edge, max) {
    let html = "";
    for (let i = 0; i < max; i++) {
      html += '<button class="edge-pip ' + (i < edge ? "on" : "") + '" data-edge="' + i + '" aria-label="Edge ' + (i + 1) + '"></button>';
    }
    return html;
  }

  const QUICK = ["matrix-perception", "data-spike", "brute-force", "probe", "hide", "trace-icon"];

  window.SR.Views.painel = {
    render(container) {
      const k = Calc.calc();
      const c = Store.state.character;
      const p = Store.state.play;
      const os = U.num(p.os);
      const maxEdge = U.num(c.attributes.edge);
      const edge = U.num(p.edge);
      const deg = Math.min(360, (os / 40) * 360);

      const activePrograms = (Store.state.deck.programIds || [])
        .map((id) => Calc.getProgram(id)).filter(Boolean);

      const quickHtml = QUICK.map((id) => {
        const a = Calc.getAction(id);
        if (!a) return "";
        const info = window.SR.Roll.actionParts(a);
        const pool = info.parts.reduce((s, x) => s + U.num(x.value), 0) - info.penalty;
        return '<button class="chip" data-quick="' + a.id + '" title="' + U.esc(a.test) + '">' +
          U.esc(a.name) + ' <span class="mono ' + (a.legal ? "ok" : "danger") + '">' + Math.max(0, pool) + "D</span></button>";
      }).join("");

      container.innerHTML =
        '<div class="dashboard">' +

        /* ---------- OS ---------- */
        '<section class="panel accent-magenta">' +
          '<div class="panel-head"><div><div class="panel-kicker">Overwatch</div>' +
          '<h2 class="panel-title"><span class="dot magenta"></span>Overwatch Score</h2></div>' +
          '<span class="badge ' + (os >= 40 ? "illegal" : os >= 30 ? "gold" : "dim") + '">' +
          (os >= 40 ? "CONVERGÊNCIA" : os >= 30 ? "PERTO" : "ESTÁVEL") + "</span></div>" +
          '<div class="os-card">' +
            '<div class="os-ring" style="--os-deg:' + deg + "deg;--os-color:" + osColor(os) + '">' +
              '<div class="os-ring-inner"><div class="os-value">' + os + '</div>' +
              '<div class="os-max">/ 40</div><div class="os-caption">Score</div></div>' +
            "</div>" +
            '<div class="os-meta">' +
              '<div class="os-bar"><div class="os-bar-fill" style="width:' + Math.min(100, (os / 40) * 100) + '%"></div></div>' +
              '<p class="small muted mb-0">O GM soma OS a cada ação ilegal. Ao chegar a <strong>40</strong>, a convergência encontra você (p. 178).</p>' +
              '<div class="os-quick">' +
                '<button class="btn sm danger" data-os="1">+1</button>' +
                '<button class="btn sm danger" data-os="2">+2</button>' +
                '<button class="btn sm danger" data-os="4">+4</button>' +
                '<button class="btn sm ghost" data-os="-1">−1</button>' +
                '<button class="btn sm ghost" data-os="reset">Zerar</button>' +
              "</div>" +
              '<ul class="os-log">' + ((p.osLog || []).slice(-5).reverse().map((l) =>
                '<li><span>' + U.esc(l.label || "OS") + '</span><span class="delta">+' + U.num(l.amount) + "</span></li>"
              ).join("") || '<li><span class="dim">Sem registros</span></li>') + "</ul>" +
            "</div>" +
          "</div>" +
        "</section>" +

        /* ---------- Edge ---------- */
        '<section class="panel accent-gold">' +
          '<div class="panel-head"><div><div class="panel-kicker">Sorte &amp; tática</div>' +
          '<h2 class="panel-title"><span class="dot gold"></span>Edge</h2></div>' +
          '<span class="badge gold">' + edge + " / " + maxEdge + "</span></div>" +
          '<div class="row between wrap gap-12">' +
            '<div class="edge-pips" style="gap:5px">' + edgePips(edge, maxEdge) + "</div>" +
            '<div class="row gap-8">' +
              '<button class="btn sm" data-edge-dec>−1</button>' +
              '<button class="btn sm gold" data-edge-inc>+1</button>' +
            "</div>" +
          "</div>" +
          '<div class="metric-list mt-8">' +
            '<div class="metric"><span class="m-label">Attack Rating</span><span class="m-value neon">' + k.attackRating + "</span></div>" +
            '<div class="metric"><span class="m-label">Defense Rating</span><span class="m-value">' + k.defenseRating + "</span></div>" +
            '<div class="metric"><span class="m-label">Defesa do alvo</span>' +
              '<input type="number" id="targetDef" aria-label="Defesa do alvo" value="' + U.num(p.targetDefense) + '" min="0" max="30" style="width:64px;text-align:center;padding:3px 5px" title="Defense Rating do alvo">' +
            "</div>" +
            '<div class="metric"><span class="m-label">Delta tático</span><span class="m-value ' +
              (k.edgeBonus > 0 ? "ok" : k.edgeBonus < 0 ? "danger" : "dim") + '">' +
              (k.edgeBonus > 0 ? "Você ganha Edge" : k.edgeBonus < 0 ? "Alvo ganha Edge" : "Neutro") + "</span></div>" +
          "</div>" +
          '<p class="metric-hint mb-0">Diferença de 4+ entre Attack Rating e Defense Rating concede 1 Edge.</p>' +
        "</section>" +

        /* ---------- Condições ---------- */
        '<section class="panel">' +
          '<div class="panel-head"><div><div class="panel-kicker">Estado</div>' +
          '<h2 class="panel-title"><span class="dot"></span>Monitores de condição</h2></div></div>' +
          '<div class="stack">' +
            '<div class="cond-block"><div class="cond-head"><span class="cond-name">Físico</span>' +
              '<span class="cond-count">' + U.num(p.physical) + " / " + k.physicalCM + "</span></div>" +
              '<div class="cond-track">' + boxes(U.num(p.physical), k.physicalCM, "phys") + "</div></div>" +
            '<div class="cond-block"><div class="cond-head"><span class="cond-name">Atordoamento</span>' +
              '<span class="cond-count">' + U.num(p.stun) + " / " + k.stunCM + "</span></div>" +
              '<div class="cond-track">' + boxes(U.num(p.stun), k.stunCM, "stun") + "</div></div>" +
            '<div class="cond-block"><div class="cond-head"><span class="cond-name">Dano de Matrix (deck)</span>' +
              '<span class="cond-count">' + U.num(Store.state.deck.matrixDamage) + " / " + k.matrixCM + "</span></div>" +
              '<div class="cond-track">' + boxes(U.num(Store.state.deck.matrixDamage), k.matrixCM, "matrix") + "</div>" +
              '<p class="tiny dim mb-0 mt-8">A cada 3 caixas cheias, −1 dado em testes de Matrix (p. 178).</p></div>' +
          "</div>" +
        "</section>" +

        /* ---------- Iniciativa ---------- */
        '<section class="panel accent-neon">' +
          '<div class="panel-head"><div><div class="panel-kicker">Combate</div>' +
          '<h2 class="panel-title"><span class="dot"></span>Iniciativa &amp; ações</h2></div>' +
          '<span class="badge ' + (p.mode === "hotsim" ? "major" : p.mode === "ar" ? "dim" : "minor") + '">' +
            MODE_LABEL[p.mode] + "</span></div>" +
          '<div class="initiative-big"><span class="val">' + k.initBase + '</span>' +
            '<span class="dice">+ ' + k.initDice + 'D6</span>' +
            '<span class="lbl">' + (p.lastInit ? "último: " + p.lastInit.total : "role") + "</span></div>" +
          '<div class="row wrap gap-8">' +
            '<button class="btn primary sm" id="rollInit">Rolar iniciativa</button>' +
            (["ar", "cold", "hotsim"].map((m) => '<button class="chip ' + (p.mode === m ? "active" : "") +
              '" data-mode="' + m + '">' + MODE_LABEL[m] + "</button>").join("")) +
          "</div>" +
          '<p class="tiny dim mt-8 mb-0">Cyberjack +' + k.jackInit + " · fonte " +
            (p.jackInitMode === "matrix" ? "p. 177" : "p. 284") + " (ajuste em Config).</p>" +
          '<div class="greca mt-16"></div>' +
          '<div class="action-econ mt-8">' +
            '<div class="econ-pill"><span>Menor</span><div class="pips"><span class="econ-pip ' + (p.minorUsed ? "on" : "") +
              '"></span></div></div>' +
            '<div class="econ-pill"><span>Maior</span><div class="pips"><span class="econ-pip major ' + (p.majorUsed ? "on" : "") +
              '"></span></div></div>' +
            '<button class="btn xs ghost" data-econ="minor">Alternar menor</button>' +
            '<button class="btn xs ghost" data-econ="major">Alternar maior</button>' +
            '<button class="btn xs ghost" data-econ="reset">Nova rodada</button>' +
          "</div>" +
          '<p class="tiny dim mb-0 mt-8">Cada turno: 1 Ação Maior + 1 Ação Menor. Você pode trocar a Maior por uma Menor extra (p. 41).</p>' +
        "</section>" +

        /* ---------- Programas ---------- */
        '<section class="panel">' +
          '<div class="panel-head"><div><div class="panel-kicker">Rodando</div>' +
          '<h2 class="panel-title"><span class="dot"></span>Programas ativos</h2></div>' +
          '<span class="badge">' + activePrograms.length + " / " + (k.deck ? k.deck.slots : 0) + "</span></div>" +
          '<div class="row wrap gap-8">' + (activePrograms.length ? activePrograms.map((pr) =>
            '<span class="badge ' + (pr.type === "hacking" ? "major" : "minor") + '">' + U.esc(pr.name) + "</span>"
          ).join("") : '<span class="dim small">Nenhum programa ativo. Vá em Programas.</span>') + "</div>" +
          '<div class="metric-list mt-8">' +
            '<div class="metric"><span class="m-label">Ruído efetivo</span><span class="m-value ' + (k.noise > 0 ? "danger" : "dim") + '">' + k.noise + "</span></div>" +
            '<div class="metric"><span class="m-label">Penalidade do deck</span><span class="m-value ' + (k.matrixPenalty < 0 ? "danger" : "dim") + '">' + (k.matrixPenalty || 0) + "</span></div>" +
            '<div class="metric"><span class="m-label">DP efetivo (Toolbox)</span><span class="m-value neon">' + k.dpEff + "</span></div>" +
          "</div>" +
          '<div class="row gap-8 mt-8"><span class="tiny dim">Ruído</span>' +
            '<input type="number" id="noiseInput" aria-label="Ruído efetivo" value="' + U.num(p.noise) + '" min="0" max="20" style="width:64px;text-align:center;padding:3px 5px">' +
            '<span class="tiny dim">(manual + ambiente)</span></div>' +
        "</section>" +

        /* ---------- Ações rápidas ---------- */
        '<section class="panel">' +
          '<div class="panel-head"><div><div class="panel-kicker">Atalhos</div>' +
          '<h2 class="panel-title"><span class="dot magenta"></span>Ações rápidas</h2></div>' +
          '<button class="btn xs ghost" data-goto="acoes">Ver todas</button></div>' +
          '<div class="row wrap gap-8">' + quickHtml + "</div>" +
          '<div class="greca mt-16"></div>' +
          '<div class="metric-list">' +
            '<div class="metric"><span class="m-label">Personagem</span><span class="m-value">' + U.esc(c.name) + "</span></div>" +
            '<div class="metric"><span class="m-label">Deck</span><span class="m-value neon">' + (k.deck ? U.esc(k.deck.name) : "—") + "</span></div>" +
            '<div class="metric"><span class="m-label">Cyberjack</span><span class="m-value">' + (k.jack ? "Rating " + k.jack.rating : "—") + "</span></div>" +
            '<div class="metric"><span class="m-label">Commlink</span><span class="m-value">' + (k.comm ? U.esc(k.comm.name) : "—") + "</span></div>" +
          "</div>" +
        "</section>" +

        "</div>";

      /* ---------- listeners ---------- */
      container.querySelectorAll("[data-os]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const v = btn.dataset.os;
          if (v === "reset") { SR.App.clearOS(); }
          else { SR.addOS(Number(v), "Manual"); }
          SR.App.refresh();
        });
      });

      container.querySelectorAll("[data-edge]").forEach((pip) => {
        pip.addEventListener("click", () => {
          const idx = Number(pip.dataset.edge);
          p.edge = (p.edge === idx + 1) ? idx : idx + 1;
          SR.App.refresh();
        });
      });
      const plus = container.querySelector("[data-edge-dec]");   // -1 edge
      const minus = container.querySelector("[data-edge-inc]"); // +1 edge
      if (plus) plus.addEventListener("click", () => { p.edge = Math.max(0, p.edge - 1); SR.App.refresh(); });
      if (minus) minus.addEventListener("click", () => { p.edge = Math.min(maxEdge, p.edge + 1); SR.App.refresh(); });

      container.querySelectorAll("[data-cond]").forEach((box) => {
        box.addEventListener("click", () => {
          const idx = Number(box.dataset.index);
          const kind = box.dataset.cond;
          if (kind === "phys") p.physical = (p.physical === idx + 1) ? idx : idx + 1;
          if (kind === "stun") p.stun = (p.stun === idx + 1) ? idx : idx + 1;
          if (kind === "matrix") Store.state.deck.matrixDamage = (Store.state.deck.matrixDamage === idx + 1) ? idx : idx + 1;
          SR.App.refresh();
        });
      });

      const targetDef = container.querySelector("#targetDef");
      if (targetDef) targetDef.addEventListener("change", () => {
        p.targetDefense = Math.max(0, Number(targetDef.value) || 0);
        SR.App.updateHeader(); SR.App.refresh();
      });
      const noiseInput = container.querySelector("#noiseInput");
      if (noiseInput) noiseInput.addEventListener("change", () => {
        p.noise = Math.max(0, Number(noiseInput.value) || 0);
        SR.App.refresh();
      });

      const rollInit = container.querySelector("#rollInit");
      if (rollInit) rollInit.addEventListener("click", () => {
        const dice = [];
        for (let i = 0; i < k.initDice; i++) dice.push(1 + Math.floor(Math.random() * 6));
        const bonus = dice.reduce((s, d) => s + d, 0);
        const total = k.initBase + bonus;
        p.lastInit = { total, base: k.initBase, dice, mode: k.mode };
        p.minorUsed = 0; p.majorUsed = 0;
        SR.Store.save();
        SR.UI.toast("Iniciativa", k.initBase + " + [" + dice.join(" + ") + "] = " + total);
        SR.App.refresh();
      });

      container.querySelectorAll("[data-mode]").forEach((btn) => {
        btn.addEventListener("click", () => { p.mode = btn.dataset.mode; SR.App.refresh(); });
      });

      container.querySelectorAll("[data-econ]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const v = btn.dataset.econ;
          if (v === "minor") p.minorUsed = p.minorUsed ? 0 : 1;
          if (v === "major") p.majorUsed = p.majorUsed ? 0 : 1;
          if (v === "reset") { p.minorUsed = 0; p.majorUsed = 0; }
          SR.App.refresh();
        });
      });

      container.querySelectorAll("[data-quick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const a = Calc.getAction(btn.dataset.quick);
          if (!a) return;
          const info = window.SR.Roll.actionParts(a);
          window.SR.Roll.open({
            title: a.name,
            subtitle: a.test,
            parts: info.parts,
            penalty: info.penalty,
            edgeBonus: info.edgeBonus,
            action: a,
            note: info.note
          });
        });
      });

      const goto = container.querySelector("[data-goto]");
      if (goto) goto.addEventListener("click", () => SR.App.go(goto.dataset.goto));
    }
  };
})();
