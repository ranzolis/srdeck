/* ============================================================
   Componentes compartilhados + Painel de jogo
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;
  const Store = window.SR.Store;

  /* ---------- Helpers de mark-up ---------- */

  function pageTag(page) {
    return page ? '<span class="page-tag">' + U.esc(page) + "</span>" : "";
  }

  function condBlock(label, kind, value, max, extra) {
    let boxes = "";
    for (let i = 0; i < max; i++) {
      boxes += '<button class="cond-box' + (i < value ? " filled " + kind : "") +
        '" data-cond="' + kind + '" data-index="' + i +
        '" aria-label="' + U.esc(label) + " caixa " + (i + 1) + '"></button>';
    }
    return '<div class="cond-block">' +
      '<div class="cond-head"><span class="cond-name">' + U.esc(label) + "</span>" +
      '<span class="cond-count">' + value + " / " + max + "</span></div>" +
      '<div class="cond-track">' + boxes + "</div>" +
      (extra ? '<p class="tiny dim mt-8 mb-0">' + extra + "</p>" : "") +
      "</div>";
  }

  function metric(label, value, cls) {
    return '<div class="metric"><span class="m-label">' + U.esc(label) + "</span>" +
      '<span class="m-value' + (cls ? " " + cls : "") + '">' + value + "</span></div>";
  }

  function itemCard(title, meta, desc, page, extra) {
    return '<article class="item-card">' +
      '<div class="item-head"><div><h3>' + U.esc(title) + "</h3>" +
      (meta ? '<div class="item-meta">' + meta + "</div>" : "") + "</div>" +
      pageTag(page) + "</div>" +
      (desc ? '<p class="item-desc">' + U.esc(desc) + "</p>" : "") +
      (extra || "") +
      "</article>";
  }

  function quickBtn(label, pool, desc, page) {
    return '<button class="quick-btn" data-quick="' + U.esc(label) + '" data-pool="' + pool + '">' +
      '<span class="qb-name">' + U.esc(label) + "</span>" +
      '<span class="qb-pool">' + pool + "D6</span>" +
      (desc ? '<span class="qb-desc">' + U.esc(desc) + "</span>" : "") +
      (page ? '<span class="qb-page">' + U.esc(page) + "</span>" : "") +
      "</button>";
  }

  SR.Comp = { pageTag, condBlock, metric, itemCard, quickBtn };

  /* ---------- Painel ---------- */

  const Painel = {
    render(container) {
      const p = Store.state.play;
      const k = SR.Calc.calc();
      const id = D.identity;

      const edgePips = Array.from({ length: id.edgeMax }, (_, i) =>
        '<button class="edge-pip' + (i < p.edge ? " on" : "") + '" data-edge="' + (i + 1) +
        '" aria-label="Definir Edge ' + (i + 1) + '"></button>'
      ).join("");

      const osDeg = Math.min(360, (p.os / 40) * 360);
      const osColor = p.os >= 30 ? "var(--danger)" : p.os >= 20 ? "var(--gold)" : "var(--neon)";
      const osLog = (p.osLog || []).slice(-5).reverse().map((entry) =>
        '<li><span>' + U.esc(entry.label || "Ação ilegal") + "</span>" +
        '<span class="delta">+' + entry.amount + "</span></li>"
      ).join("");

      container.innerHTML =
        '<div class="section-title"><h2>Painel de jogo</h2><span class="line"></span></div>' +
        '<div class="dashboard">' +

          /* coluna esquerda */
          '<div class="stack dashboard-col">' +

            '<section class="panel accent-neon panel-ident">' +
              '<div class="identity">' +
                '<div class="identity-avatar"><svg aria-hidden="true"><use href="#i-skull"></use></svg></div>' +
                '<div class="grow"><h2>' + U.esc(id.alias) + '</h2>' +
                  '<div class="handle">' + U.esc(id.metatype) + " · " + U.esc(id.magic) + " · " + U.esc(id.sex) + '</div>' +
                  '<p class="meta mb-8">' + U.esc(id.concept) + "</p>" +
                  '<div class="row wrap gap-4">' +
                    '<span class="badge gold">Edge ' + p.edge + "/" + id.edgeMax + "</span>" +
                    '<span class="badge neon">Essência ' + id.essence.toFixed(2) + "</span>" +
                    '<span class="badge">Karma ' + id.karma + "</span>" +
                    '<span class="badge gold">' + U.money(id.nuyen) + "</span>" +
                  "</div>" +
                "</div>" +
              "</div>" +
              '<div class="greca mt-16"></div>' +
              '<div class="grid-3 metric-rows mt-8">' +
                '<div><div class="panel-kicker">Idade / porte</div><p class="small muted mb-0">' + U.esc(id.age) + " · " + U.esc(id.height) + " · " + U.esc(id.weight) + "</p></div>" +
                '<div><div class="panel-kicker">Heat / Reputação</div><p class="small muted mb-0">' + id.heat + " · " + id.reputation + "</p></div>" +
                '<div><div class="panel-kicker">Estilo</div><p class="small muted mb-0">' + U.esc(D.lifestyle.name) + " · " + U.esc(D.sin.name) + " R" + D.sin.rating + "</p></div>" +
              "</div>" +
            "</section>" +

            '<section class="panel accent-magenta panel-health">' +
              '<div class="panel-head"><div><div class="panel-kicker">Saúde</div>' +
              '<h2 class="panel-title"><span class="dot magenta"></span>Monitores de condição</h2></div>' +
              '<span class="badge ' + (k.conditionPenalty ? "illegal" : "legal") + '">' + (k.conditionPenalty ? "−" + k.conditionPenalty + " dados" : "sem penalidade") + "</span></div>" +
              '<div class="stack gap-8">' +
                condBlock("Físico", "physical", p.physical, D.conditions.physical, "Caixa cheia = −1 por linha; resistência a dano não sofre a penalidade (p. 38).") +
                condBlock("Stun", "stun", p.stun, D.conditions.stun, "Ao encher, o dano restante vira físico (p. 38).") +
                condBlock("Matrix", "matrix", p.matrix, D.conditions.matrix, "Persona/deck: a cada 3 caixas cheias, −1 em testes de Matrix.") +
              "</div>" +
              '<div class="greca mt-16"></div>' +
              '<div class="metric-list mt-8">' +
                metric("Cura física", D.conditions.healingPhysical, "neon") +
                metric("Cura de Stun", D.conditions.healingStun, "gold") +
                metric("Resistência física", D.conditions.resistPhysical) +
                metric("Resistência a dreno", D.conditions.drainResist) +
              "</div>" +
            "</section>" +

            '<section class="panel panel-rolls">' +
              '<div class="panel-head"><div><div class="panel-kicker">Rolagens rápidas</div>' +
              '<h2 class="panel-title"><span class="dot"></span>Perícias &amp; defesa</h2></div>' +
              '<span class="badge">penalidade −' + k.conditionPenalty + "</span></div>" +
              '<div class="quick-grid">' +
                quickBtn("Cracking", 12, "Hackear, atacar, esconder", "p. 94") +
                quickBtn("Electronics", 11, "Matrix legal e hardware", "p. 95") +
                quickBtn("Firearms", 6, "Fichetti Security 600", "p. 96") +
                quickBtn("Perception", 7, "Notar detalhes", "p. 97") +
                quickBtn("Stealth", 8, "Furtividade", "p. 97") +
                quickBtn("Defesa", 8, "REA + INT + Wired", "p. 108") +
                quickBtn("Resistir dano", 2, "BOD 2 + armadura", "p. 109") +
                quickBtn("Unarmed", 3, "Close Combat sem treino", "p. 110") +
              "</div>" +
            "</section>" +

          "</div>" +

          /* coluna direita */
          '<div class="stack dashboard-col">' +

            '<section class="panel accent-gold panel-os">' +
              '<div class="panel-head"><div><div class="panel-kicker">GOD</div>' +
              '<h2 class="panel-title"><span class="dot gold"></span>Overwatch Score</h2></div>' +
              '<span class="badge ' + (p.os >= 30 ? "illegal" : p.os >= 20 ? "gold" : "legal") + '">' +
                (p.os >= 40 ? "CONVERGÊNCIA" : p.os >= 30 ? "caçadores" : p.os >= 20 ? "atenção" : "limpo") + "</span></div>" +
              '<div class="os-card">' +
                '<div class="os-ring" style="--os-deg:' + osDeg + 'deg;--os-color:' + osColor + '">' +
                  '<div class="os-ring-inner"><div class="os-value">' + p.os + '</div><div class="os-max">/ 40</div>' +
                  '<div class="os-caption">Overwatch</div></div>' +
                "</div>" +
                '<div class="os-meta">' +
                  '<div class="os-bar"><div class="os-bar-fill" style="width:' + Math.min(100, (p.os / 40) * 100) + '%"></div></div>' +
                  '<div class="os-quick">' +
                    '<button class="btn sm" data-os="1">+1</button>' +
                    '<button class="btn sm" data-os="2">+2</button>' +
                    '<button class="btn sm" data-os="3">+3</button>' +
                    '<button class="btn sm ghost" data-os="-1">−1</button>' +
                    '<button class="btn sm danger" data-os="reset">Zerar</button>' +
                  "</div>" +
                  '<p class="tiny dim mb-0">Ações ilegais somam OS. Em 40, a convergência chega (p. 176).</p>' +
                  (osLog ? '<ul class="os-log">' + osLog + "</ul>" : "") +
                "</div>" +
              "</div>" +
            "</section>" +

            '<section class="panel accent-neon panel-init">' +
              '<div class="panel-head"><div><div class="panel-kicker">Combate</div>' +
              '<h2 class="panel-title"><span class="dot"></span>Iniciativa &amp; defesa</h2></div></div>' +
              '<div class="init-duo">' +
                '<div>' +
                  '<div class="initiative-big"><span class="val">8</span><span class="dice">+ 2D6</span></div>' +
                  '<div class="tiny dim mb-8">FÍSICA · REA 3 + INT 4 + 1</div>' +
                  '<button class="btn sm primary" data-roll-init="physical">Rolar iniciativa</button>' +
                "</div>" +
                '<div>' +
                  '<div class="initiative-big"><span class="val">6</span><span class="dice">+ 5D6</span></div>' +
                  '<div class="tiny dim mb-8">MATRIX · bloco da ficha</div>' +
                  '<button class="btn sm primary" data-roll-init="matrix">Rolar iniciativa</button>' +
                "</div>" +
              "</div>" +
              '<div class="greca mt-16"></div>' +
              '<div class="metric-list mt-8">' +
                metric("Defense Pool físico", D.combat.defensePool.physical, "neon") +
                metric("Defense Pool Matrix", D.combat.defensePool.matrix - k.matrixPenalty, k.matrixPenalty ? "danger" : "neon") +
                metric("Attack Rating", k.attackRating, "gold") +
                metric("Defense Rating", k.defenseRating, "neon") +
                metric("Ações menores", "3 físicas · 6 Matrix") +
                metric("Movimento", D.combat.movement.ground + " (solo)") +
              "</div>" +
              '<div class="btn-row mt-8"><button class="btn sm" data-goto-programs>Programas em uso · ' +
                (p.programs || []).length + " / " + D.matrix.deck.slots + "</button></div>" +
              (p.lastInit ? '<p class="tiny dim mt-8 mb-0">Última iniciativa: <span class="mono gold">' + p.lastInit + "</span></p>" : "") +
            "</section>" +

            '<section class="panel panel-edge">' +
              '<div class="panel-head"><div><div class="panel-kicker">Sorte</div>' +
              '<h2 class="panel-title"><span class="dot gold"></span>Edge</h2></div>' +
              '<span class="badge gold">' + p.edge + " / " + id.edgeMax + "</span></div>" +
              '<div class="edge-pips mt-8" id="edgePips">' + edgePips + "</div>" +
              '<p class="tiny dim mt-8">Clique num ponto para ajustar. Edge extra pode ser convertido em +1 dado nas rolagens.</p>' +
              '<div class="metric-list mt-8">' +
                metric("Analytical Mind", "Edge em testes de Lógica", "gold") +
                metric("Hardening", "Edge em resistência de Matrix", "gold") +
              "</div>" +
            "</section>" +

            '<section class="panel panel-notes">' +
              '<div class="panel-head"><div><div class="panel-kicker">Mesa</div>' +
              '<h2 class="panel-title"><span class="dot"></span>Notas da sessão</h2></div></div>' +
              '<textarea id="sessionNotes" rows="4" placeholder="Marks, alvos, combinados com o GM, nomes de NPCs…">' + U.esc(p.notes) + "</textarea>" +
            "</section>" +

          "</div>" +
        "</div>";

      /* ---- eventos ---- */
      container.querySelectorAll("[data-cond]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.dataset.cond;
          const n = Number(btn.dataset.index) + 1;
          const current = U.num(Store.state.play[key]);
          Store.state.play[key] = current >= n ? n - 1 : n;
          Store.save();
          SR.App.refresh();
        });
      });

      container.querySelectorAll("[data-os]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const val = btn.dataset.os;
          if (val === "reset") SR.clearOS();
          else SR.addOS(Number(val), "Ajuste manual");
          SR.App.refresh();
        });
      });

      container.querySelectorAll("[data-edge]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const n = Number(btn.dataset.edge);
          Store.state.play.edge = U.num(Store.state.play.edge) >= n ? n - 1 : n;
          Store.save();
          SR.App.refresh();
        });
      });

      container.querySelectorAll("[data-quick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const pool = Number(btn.dataset.pool);
          SR.Roll.open({
            title: btn.dataset.quick,
            subtitle: "Rolagem rápida do painel",
            parts: [{ label: btn.dataset.quick, value: pool }],
            penalty: SR.Calc.calc().conditionPenalty,
            note: "Penalidade de condição já aplicada. Ajuste e Edge ficam no modal."
          });
        });
      });

      container.querySelectorAll("[data-roll-init]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const matrix = btn.dataset.rollInit === "matrix";
          SR.Roll.initiative({
            title: matrix ? "Iniciativa Matrix" : "Iniciativa física",
            base: matrix ? 6 : 8,
            dice: matrix ? 5 : 2,
            note: matrix ?
              "Bloco de combate da ficha. A persona detalhada também lista 6 + 3D6 em VR hot-sim (p. 178)." :
              "REA 3 + INT 4 + 1 do Wired Reflexes, com 2D6.",
            onDone: (total) => {
              Store.state.play.lastInit = (matrix ? "Matrix " : "Física ") + total;
              Store.save();
              SR.App.refresh();
            }
          });
        });
      });

      const programsBtn = container.querySelector("[data-goto-programs]");
      if (programsBtn) {
        programsBtn.addEventListener("click", () => {
          SR.App.go("matrix");
          setTimeout(() => {
            const panel = document.getElementById("programsPanel");
            if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 180);
        });
      }

      const notes = container.querySelector("#sessionNotes");
      if (notes) {
        notes.addEventListener("input", () => {
          Store.state.play.notes = notes.value;
          Store.save();
        });
      }
    }
  };

  window.SR.Views = window.SR.Views || {};
  window.SR.Views.painel = Painel;
})();
