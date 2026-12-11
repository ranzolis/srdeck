/* ============================================================
   UI base (modais, toasts) + rolagem de dados
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;

  const modalRoot = () => document.getElementById("modalRoot");
  let escHandler = null;

  const UI = {
    toast(title, msg, kind) {
      const host = document.getElementById("toasts");
      if (!host) return;
      const el = document.createElement("div");
      el.className = "toast" + (kind ? " " + kind : "");
      el.innerHTML = (title ? "<strong>" + U.esc(title) + "</strong>" : "") +
        (msg ? "<span>" + U.esc(msg) + "</span>" : "");
      host.appendChild(el);
      setTimeout(() => {
        el.style.opacity = "0";
        el.style.transform = "translateX(14px)";
        el.style.transition = "opacity .25s, transform .25s";
        setTimeout(() => el.remove(), 300);
      }, 3400);
    },

    close() {
      const root = modalRoot();
      if (root) root.innerHTML = "";
      if (escHandler) { document.removeEventListener("keydown", escHandler); escHandler = null; }
    },

    modal(html, opts) {
      opts = opts || {};
      const root = modalRoot();
      if (!root) return null;
      root.innerHTML = '<div class="modal-backdrop"><div class="modal ' +
        (opts.wide ? "wide" : "") + '" role="dialog" aria-modal="true">' + html + "</div></div>";
      const backdrop = root.firstElementChild;
      const modal = backdrop.querySelector(".modal");
      const closeBtn = modal.querySelector("[data-close]");
      if (closeBtn) closeBtn.addEventListener("click", UI.close);
      backdrop.addEventListener("mousedown", (e) => { if (e.target === backdrop) UI.close(); });
      escHandler = (e) => { if (e.key === "Escape") UI.close(); };
      document.addEventListener("keydown", escHandler);
      return modal;
    },

    confirm(title, msg, onYes, yesLabel) {
      const m = UI.modal(
        '<div class="modal-head"><h3>' + U.esc(title) + '</h3>' +
        '<button class="modal-close" data-close aria-label="Fechar">×</button></div>' +
        '<p class="muted">' + U.esc(msg) + "</p>" +
        '<div class="modal-foot"><button class="btn ghost" data-close>Cancelar</button>' +
        '<button class="btn danger" id="confirm-yes">' + U.esc(yesLabel || "Confirmar") + "</button></div>"
      );
      if (!m) return;
      m.querySelector("#confirm-yes").addEventListener("click", () => {
        UI.close();
        onYes();
      });
    }
  };

  SR.UI = UI;

  /* ---------- Rolagem ---------- */

  let activeRoll = null;

  function actionParts(action) {
    const c = SR.Store.state.character;
    const k = SR.Calc.calc();
    const parts = [];
    const skill = D.SKILLS.find((s) => s.id === action.skill);
    if (action.skill && skill) {
      const rank = U.num(c.skills[action.skill]);
      parts.push({ label: skill.name + " (rank)", value: rank });
      const spec = (c.specializations || {})[action.skill];
      if (spec && rank > 0) parts.push({ label: "Especialização: " + spec, value: 2 });
    }
    if (action.attr && D.ATTRS[action.attr]) {
      parts.push({ label: D.ATTRS[action.attr].name, value: U.num(c.attributes[action.attr]) });
    }
    let penalty = k.noise;
    if (k.matrixPenalty < 0) penalty += Math.abs(k.matrixPenalty);
    return {
      parts,
      penalty,
      edgeBonus: k.edgeBonus,
      note: action.linked ? "Atributo ligado: " + action.linked : "",
      linked: action.linked
    };
  }

  const Roll = {
    actionParts,

    open(cfg) {
      cfg = Object.assign({
        title: "Teste de Matrix",
        subtitle: "",
        parts: [],
        penalty: 0,
        allowEdge: true,
        edgeBonus: 0,
        action: null,
        note: "",
        onDone: null
      }, cfg || {});

      const play = SR.Store.state.play;
      const maxEdge = Math.max(0, U.num(SR.Store.state.character.attributes.edge));
      let edgeUsed = 0;
      let adj = 0;
      let result = null;
      let rolled = false;
      let osAmount = 0;
      let osAdded = false;

      const container = UI.modal(
        '<div class="modal-head"><div><h3>' + U.esc(cfg.title) + "</h3>" +
        (cfg.subtitle ? '<p class="muted small mb-0">' + U.esc(cfg.subtitle) + "</p>" : "") +
        '</div><button class="modal-close" data-close aria-label="Fechar">×</button></div>' +
        '<div id="rollContent"></div>'
      );
      if (!container) return;
      const content = container.querySelector("#rollContent");

      function totalPool() {
        const base = cfg.parts.reduce((s, p) => s + U.num(p.value), 0);
        return Math.max(0, base + adj - U.num(cfg.penalty) + edgeUsed);
      }

      function paint() {
        const base = cfg.parts.reduce((s, p) => s + U.num(p.value), 0);
        const pool = totalPool();
        const partsHtml = cfg.parts.map((p) =>
          '<span class="roll-parts-item">' + U.esc(p.label) + " <span>" + U.signed(U.num(p.value)) + "</span></span>"
        ).join('<span class="dim"> · </span>');

        let body = '<div class="roll-parts mb-8">' + (partsHtml || '<span class="dim">Sem componentes</span>') + "</div>";

        body += '<div class="metric-list">';
        body += '<div class="metric"><span class="m-label">Base</span><span class="m-value">' + base + "</span></div>";
        if (adj) body += '<div class="metric"><span class="m-label">Ajuste manual</span><span class="m-value neon">' + U.signed(adj) + "</span></div>";
        if (cfg.penalty) body += '<div class="metric"><span class="m-label">Penalidades (ruído/dano)</span><span class="m-value danger">−' + U.num(cfg.penalty) + "</span></div>";
        if (edgeUsed) body += '<div class="metric"><span class="m-label">Edge gasto</span><span class="m-value gold">+' + edgeUsed + " dado(s)</span></div>";
        body += '<div class="metric"><span class="m-label strong">Pool total</span><span class="m-value neon big">' + pool + "D6</span></div>";
        body += "</div>";

        if (cfg.edgeBonus) {
          body += '<p class="tiny ' + (cfg.edgeBonus > 0 ? "ok" : "danger") + ' mt-8">' +
            (cfg.edgeBonus > 0 ? "Vantagem tática: +1 Edge disponível nesta ação (Attack Rating ≥ defesa +4)." :
              "Desvantagem tática: a defesa do alvo é ≥ 4 acima do seu Attack Rating (o alvo ganha Edge).") + "</p>";
        }
        if (cfg.linked) body += '<p class="tiny dim mt-8">Ação ligada a ' + U.esc(cfg.linked) + ".</p>";

        if (!result) {
          body += '<div class="row wrap between mt-16">';
          body += '<div class="row gap-8"><span class="tiny dim">Ajuste</span>' +
            '<button class="btn square sm" data-act="adj-" aria-label="Menos um dado">−</button>' +
            '<span class="mono">' + pool + "</span>" +
            '<button class="btn square sm" data-act="adj+" aria-label="Mais um dado">+</button></div>';
          if (cfg.allowEdge && maxEdge > 0) {
            body += '<div class="row gap-8"><span class="tiny dim">Edge ' + play.edge + "/" + maxEdge + "</span>" +
              '<button class="btn square sm" data-act="edge-" aria-label="Menos um Edge">−</button>' +
              '<span class="mono gold">+' + edgeUsed + "</span>" +
              '<button class="btn square sm gold" data-act="edge+" aria-label="Mais um Edge">+</button></div>';
          }
          body += "</div>";
          body += '<div class="btn-row mt-16"><button class="btn primary grow" id="rollBtn" style="flex:1">Rolar ' + pool + "D6</button>" +
            '<button class="btn ghost" data-act="reset">Limpar</button></div>';
        } else {
          const cls = result.critical ? "critical" : result.glitch ? "glitch" : "";
          body += '<div class="roll-result ' + cls + ' mt-16">';
          body += '<div class="row between"><span class="rr-main">' + result.hits + " hit" + (result.hits === 1 ? "" : "s") + "</span>" +
            '<span class="badge ' + (result.critical ? "illegal" : result.glitch ? "gold" : "legal") + '">' +
            (result.critical ? "CRITICAL GLITCH" : result.glitch ? "GLITCH" : "OK") + "</span></div>";
          body += '<div class="dice-row">' + result.dice.map((d) =>
            '<span class="die ' + (d >= 5 ? "hit" : d === 1 ? "one" : "") + '">' + d + "</span>"
          ).join("") + "</div>";
          body += '<p class="tiny dim mb-0">' + result.dice.length + " dados · " + result.ones + " uns · " + result.hits + " hits</p>";
          if (result.glitch) {
            body += '<p class="tiny danger mt-8 mb-0">' + (result.critical ?
              "Glitch crítico: algo dá muito errado além de falhar." :
              "Glitch: sucesso com complicação (ou falha ruim).") + "</p>";
          }
          body += "</div>";

          const illegal = cfg.action && cfg.action.legal === false;
          if (illegal) {
            osAmount = osAmount || result.hits;
            body += '<div class="panel" style="margin-top:12px;padding:12px;background:rgba(255,77,94,.06);box-shadow:none">' +
              '<div class="row between wrap gap-8"><span class="small">Ação ilegal: adicionar OS pelos hits do defensor</span>' +
              '<div class="row gap-6">' +
              (osAdded ? '<span class="badge illegal">OS +' + osAmount + " registrado</span>" :
                '<button class="btn square sm" data-act="os-">−</button>' +
                '<span class="mono danger" id="osAmount">' + osAmount + "</span>" +
                '<button class="btn square sm" data-act="os+">+</button>' +
                '<button class="btn sm danger" data-act="osAdd">+ OS</button>') +
              "</div></div></div>";
          }

          body += '<div class="btn-row mt-16">' +
            '<button class="btn primary" data-act="again" style="flex:1">Rolar de novo</button>' +
            '<button class="btn ghost" data-close>Fechar</button></div>';
        }

        content.innerHTML = body;

        const rb = content.querySelector("#rollBtn");
        if (rb) rb.addEventListener("click", doRoll);
        if (cfg.onDone && result) {
          // callback disparado uma vez por rolagem
          if (!content.dataset.done) {
            content.dataset.done = "1";
            cfg.onDone(result);
          }
        } else {
          delete content.dataset.done;
        }
      }

      function doRoll() {
        const pool = totalPool();
        if (edgeUsed > 0) {
          play.edge = Math.max(0, play.edge - edgeUsed);
          edgeUsed = 0;
        }
        result = U.rollPool(pool);
        rolled = true;
        SR.Store.save();
        SR.App && SR.App.updateHeader && SR.App.updateHeader();
        paint();
      }

      content.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-act]");
        if (!btn) return;
        const act = btn.dataset.act;
        if (act === "adj+") { adj++; paint(); }
        else if (act === "adj-") { adj--; paint(); }
        else if (act === "edge+") { if (edgeUsed < maxEdge && edgeUsed < 6) { edgeUsed++; paint(); } }
        else if (act === "edge-") { if (edgeUsed > 0) { edgeUsed--; paint(); } }
        else if (act === "reset") { adj = 0; edgeUsed = 0; result = null; paint(); }
        else if (act === "again") { result = null; rolled = false; paint(); }
        else if (act === "os+") { osAmount++; paint(); }
        else if (act === "os-") { osAmount = Math.max(0, osAmount - 1); paint(); }
        else if (act === "osAdd") {
          if (osAdded) return;
          if (SR.addOS) SR.addOS(osAmount, cfg.title);
          osAdded = true;
          SR.UI.toast("Overwatch", "+" + osAmount + " de OS registrado.", "danger");
          if (SR.App && SR.App.refresh) SR.App.refresh();
          paint();
        }
      });

      // Edge disponível atualizado em tempo real
      if (cfg.edgeBonus > 0) {
        // bônus informativo; jogador pode usar Edge normalmente
      }

      activeRoll = { paint };
      paint();
    },

    quick(pool, title, opts) {
      Roll.open(Object.assign({
        title: title || "Teste",
        parts: [{ label: "Pool", value: pool }]
      }, opts || {}));
    }
  };

  SR.Roll = Roll;
})();
