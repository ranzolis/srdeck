/* ============================================================
   UI base (modais, toasts) + rolagem de dados
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;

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

  const Roll = {
    open(cfg) {
      cfg = Object.assign({
        title: "Teste",
        subtitle: "",
        parts: [],
        penalty: 0,
        note: "",
        page: "",
        allowEdge: true,
        edgeBonus: 0,
        action: null,
        onDone: null
      }, cfg || {});

      const play = SR.Store.state.play;
      const maxEdge = SR.Calc.calc().edgeMax;
      let edgeSpent = 0;
      let adj = 0;
      let result = null;
      let osAmount = 2;
      let osAdded = false;

      const container = UI.modal(
        '<div class="modal-head"><div><h3>' + U.esc(cfg.title) + "</h3>" +
        (cfg.subtitle ? '<p class="muted small mb-0">' + U.esc(cfg.subtitle) + "</p>" : "") +
        '</div><button class="modal-close" data-close aria-label="Fechar">×</button></div>' +
        '<div id="rollContent"></div>'
      );
      if (!container) return;
      const content = container.querySelector("#rollContent");

      const base = () => cfg.parts.reduce((s, p) => s + U.num(p.value), 0);
      const totalPool = () => Math.max(0, base() + adj - U.num(cfg.penalty) + edgeSpent);

      function paint() {
        const pool = totalPool();
        const partsHtml = cfg.parts.map((p) =>
          '<span class="roll-parts-item">' + U.esc(p.label) + " <span>" + U.signed(U.num(p.value)) + "</span></span>"
        ).join('<span class="dim"> · </span>');

        let body = '<div class="roll-parts mb-8">' + (partsHtml || '<span class="dim">Sem componentes</span>') + "</div>";

        body += '<div class="metric-list">';
        body += '<div class="metric"><span class="m-label">Base</span><span class="m-value">' + base() + "</span></div>";
        if (adj) body += '<div class="metric"><span class="m-label">Ajuste manual</span><span class="m-value neon">' + U.signed(adj) + "</span></div>";
        if (cfg.penalty) body += '<div class="metric"><span class="m-label">Penalidades (dano/ruído)</span><span class="m-value danger">−' + U.num(cfg.penalty) + "</span></div>";
        if (edgeSpent) body += '<div class="metric"><span class="m-label">Edge convertido em dados</span><span class="m-value gold">+' + edgeSpent + "</span></div>";
        body += '<div class="metric"><span class="m-label strong">Pool total</span><span class="m-value neon big">' + pool + "D6</span></div>";
        body += "</div>";

        if (cfg.edgeBonus) {
          body += '<p class="tiny ' + (cfg.edgeBonus > 0 ? "ok" : "danger") + ' mt-8">' +
            (cfg.edgeBonus > 0 ? "Vantagem tática: +1 Edge disponível nesta ação (Attack Rating ≥ defesa +4)." :
              "Desvantagem tática: a defesa do alvo é ≥ 4 acima do seu Attack Rating (o alvo ganha Edge).") + "</p>";
        }
        if (cfg.note) body += '<p class="tiny dim mt-8">' + U.esc(cfg.note) + "</p>";
        if (cfg.page) body += '<p class="tiny dim mt-8">Referência: ' + U.esc(cfg.page) + "</p>";

        if (!result) {
          body += '<div class="row wrap between mt-16">';
          body += '<div class="row gap-8"><span class="tiny dim">Ajuste</span>' +
            '<button class="btn square sm" data-act="adj-" aria-label="Menos um dado">−</button>' +
            '<span class="mono">' + pool + "</span>" +
            '<button class="btn square sm" data-act="adj+" aria-label="Mais um dado">+</button></div>';
          if (cfg.allowEdge && maxEdge > 0) {
            body += '<div class="row gap-8"><span class="tiny dim">Edge ' + play.edge + "/" + maxEdge + "</span>" +
              '<button class="btn square sm" data-act="edge-" aria-label="Menos um Edge">−</button>' +
              '<span class="mono gold">+' + edgeSpent + "</span>" +
              '<button class="btn square sm gold" data-act="edge+" aria-label="Mais um Edge">+</button></div>';
          }
          body += "</div>";
          body += '<p class="tiny dim mt-8">1 Edge = +1 dado nesta rolagem (atalho de mesa; o livro permite outros usos de Edge).</p>';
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
            body += '<div class="panel" style="margin-top:12px;padding:12px;background:rgba(255,77,94,.06);box-shadow:none">' +
              '<div class="row between wrap gap-8"><span class="small">Ação ilegal: OS ganho pelos hits do defensor</span>' +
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
        if (cfg.onDone && result && !content.dataset.done) {
          content.dataset.done = "1";
          cfg.onDone(result);
        }
      }

      function doRoll() {
        const pool = totalPool();
        if (edgeSpent > 0) {
          play.edge = Math.max(0, play.edge - edgeSpent);
          edgeSpent = 0;
        }
        result = U.rollPool(pool);
        SR.Store.save();
        if (SR.App && SR.App.refresh) SR.App.refresh();
        else if (SR.App && SR.App.updateHeader) SR.App.updateHeader();
        paint();
      }

      content.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-act]");
        if (!btn) return;
        const act = btn.dataset.act;
        if (act === "adj+") { adj++; paint(); }
        else if (act === "adj-") { adj--; paint(); }
        else if (act === "edge+") {
          const available = Math.max(0, U.num(play.edge) - edgeSpent);
          if (available > 0 && edgeSpent < 6) { edgeSpent++; paint(); }
        }
        else if (act === "edge-") { if (edgeSpent > 0) edgeSpent--; paint(); }
        else if (act === "reset") { adj = 0; edgeSpent = 0; result = null; paint(); }
        else if (act === "again") { result = null; paint(); }
        else if (act === "os+") { osAmount++; paint(); }
        else if (act === "os-") { osAmount = Math.max(0, osAmount - 1); paint(); }
        else if (act === "osAdd") {
          if (osAdded) return;
          if (SR.addOS) SR.addOS(osAmount, cfg.title);
          osAdded = true;
          UI.toast("Overwatch", "+" + osAmount + " de OS registrado.", "danger");
          if (SR.App && SR.App.refresh) SR.App.refresh();
          paint();
        }
      });

      paint();
    },

    quick(pool, title, opts) {
      Roll.open(Object.assign({
        title: title || "Teste",
        parts: [{ label: "Pool", value: pool }]
      }, opts || {}));
    },

    /* Iniciativa = base + soma dos dados (não conta hits). */
    initiative(cfg) {
      cfg = Object.assign({ base: 0, dice: 1, title: "Iniciativa", note: "" }, cfg || {});
      let dice = [];
      let total = 0;

      const container = UI.modal(
        '<div class="modal-head"><div><h3>' + U.esc(cfg.title) + "</h3>" +
        '<p class="muted small mb-0">' + cfg.base + " + " + cfg.dice + "D6</p></div>" +
        '<button class="modal-close" data-close aria-label="Fechar">×</button></div>' +
        '<div id="initContent"></div>'
      );
      if (!container) return;
      const content = container.querySelector("#initContent");

      function roll() {
        dice = [];
        for (let i = 0; i < cfg.dice; i++) dice.push(1 + Math.floor(Math.random() * 6));
        const sum = dice.reduce((a, b) => a + b, 0);
        total = cfg.base + sum;

        const ones = dice.filter((d) => d === 1).length;
        const glitch = ones >= Math.ceil(dice.length / 2) && dice.length > 0;

        content.innerHTML =
          '<div class="initiative-big"><span class="val">' + total + '</span>' +
            '<span class="dice">' + cfg.base + " + " + sum + "</span>" +
            '<span class="lbl">total</span></div>' +
          '<div class="dice-row">' + dice.map((d) => '<span class="die">' + d + "</span>").join("") + "</div>" +
          '<p class="tiny dim">Dados: ' + dice.join(" + ") + " = " + sum + " · " + dice.length + "D6</p>" +
          (glitch ? '<p class="tiny danger">Glitch na iniciativa: o GM decide a complicação.</p>' : "") +
          (cfg.note ? '<p class="tiny dim mt-8">' + U.esc(cfg.note) + "</p>" : "") +
          '<div class="btn-row mt-16"><button class="btn primary" id="initAgain" style="flex:1">Rolar de novo</button>' +
          '<button class="btn ghost" data-close>Fechar</button></div>';

        const again = content.querySelector("#initAgain");
        if (again) again.addEventListener("click", roll);
        if (cfg.onDone) cfg.onDone(total, dice);
      }

      roll();
    }
  };

  SR.Roll = Roll;
})();
