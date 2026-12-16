/* ============================================================
   Matrix — persona, modo de interface, ações e Overwatch
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;
  const Store = window.SR.Store;
  const C = window.SR.Comp;

  function initParts(str) {
    const m = String(str).match(/(\d+)\s*\+\s*(\d+)D6/i);
    return m ? { base: Number(m[1]), dice: Number(m[2]) } : { base: 0, dice: 1 };
  }

  function actionCard(a, custom) {
    const legal = a.legal !== false;
    return '<article class="action-card" data-legal="' + (legal ? "legal" : "illegal") +
      '" data-type="' + U.esc(a.type) + '" data-search="' + U.esc((a.name + " " + a.desc + " " + a.test).toLowerCase()) + '">' +
      '<div class="row between gap-8"><h3>' + U.esc(a.name) + "</h3>" +
        '<span class="badge ' + (legal ? "legal" : "illegal") + '">' + (legal ? "legal" : "ilegal") + "</span></div>" +
      '<div class="a-meta">' +
        '<span class="badge ' + (a.type === "Menor" ? "minor" : "major") + '">' + U.esc(a.type) + "</span>" +
        (custom ? '<span class="badge gold">ficha</span>' : "") +
        (a.linked && a.linked !== "—" ? '<span class="badge dim">' + U.esc(a.linked) + "</span>" : "") +
        (a.dv && a.dv !== "—" ? '<span class="badge attack">DV ' + U.esc(a.dv) + "</span>" : "") +
      "</div>" +
      '<div class="a-test">' + U.esc(a.test) + (a.pool ? " · pool " + a.pool : "") + "</div>" +
      '<p class="a-desc">' + U.esc(a.desc) + "</p>" +
      '<div class="a-foot"><span class="page-tag">' + U.esc(a.page) + "</span>" +
        (a.pool ? '<button class="btn sm primary" data-act-roll="' + U.esc(a.id || a.name) + '">Rolar</button>' : "") +
      "</div>" +
    "</article>";
  }

  const Matrix = {
    render(container) {
      const p = Store.state.play;
      const k = SR.Calc.calc();
      const mode = k.modeKey;

      const slots = D.matrix.deck.slots;
      const activeIds = p.programs || [];
      const activeSet = new Set(activeIds);
      const activePrograms = D.programs.filter((prog) => activeSet.has(prog.id));
      const atSlotLimit = activePrograms.length >= slots;
      const dpIsComm = k.persona.dp === D.matrix.comm.d && k.persona.firewall === D.matrix.comm.f;
      const dpIsJack = k.persona.dp === D.matrix.jack.d && k.persona.firewall === D.matrix.jack.f;
      const dpSourceLabel = dpIsComm ? "Erika Elite 2 / 1" : dpIsJack ? "Cyberjack 5 8 / 7" : "personalizado";

      const programCard = (prog) => {
        const on = activeSet.has(prog.id);
        const blocked = !on && atSlotLimit;
        return '<label class="prog-card' + (on ? " active" : "") + (blocked ? " disabled" : "") + '">' +
          '<div class="prog-top"><h4>' + U.esc(prog.name) + "</h4>" +
            '<span class="badge ' + (prog.type === "Básico" ? "minor" : "major") + '">' + U.esc(prog.type) + "</span></div>" +
          '<p>' + U.esc(prog.desc) + "</p>" +
          '<div class="prog-foot"><span class="page-tag">' + U.esc(prog.page) + "</span>" +
            '<span class="switch"><input type="checkbox" data-prog="' + U.esc(prog.id) + '"' +
              (on ? " checked" : "") + (blocked ? " disabled" : "") +
              ' aria-label="Ativar ' + U.esc(prog.name) + '"><span class="slider"></span></span></div>' +
        "</label>";
      };
      const basicPrograms = D.programs.filter((prog) => prog.type === "Básico").map(programCard).join("");
      const hackingPrograms = D.programs.filter((prog) => prog.type === "Hacking").map(programCard).join("");
      const activeProgramsHtml = activePrograms.length ?
        '<ul class="list-clean">' + activePrograms.map((prog) =>
          '<li class="list-item prog-active-row"><div class="li-main"><strong>' + U.esc(prog.name) + "</strong>" +
            '<span class="li-sub">' + U.esc(prog.desc) + "</span></div>" +
            '<button class="btn xs danger" data-prog-remove="' + U.esc(prog.id) + '">Remover</button></li>'
        ).join("") + "</ul>" :
        '<p class="tiny dim mb-0">Nenhum programa carregado. Abra o catálogo e ative os programas que a mesa autorizar.</p>';

      const modes = ["ar", "vr", "hotsim"].map((key) => {
        const m = SR.Calc.MODES[key];
        return '<button class="chip' + (mode === key ? " active" : "") + '" data-mode="' + key + '">' +
          U.esc(m.label) + "</button>";
      }).join("");

      const actions = D.matrixActions.map((a) => actionCard(a, false)).join("");
      const custom = D.customActions.map((a) => actionCard(a, true)).join("");

      const modeInit = initParts(k.mode.init);
      const quickInit = initParts(D.matrix.persona.quickInit);

      container.innerHTML =
        '<div class="section-title"><h2>Matrix</h2><span class="line"></span></div>' +

        '<section class="panel accent-neon mb-16">' +
          '<div class="panel-head"><div><div class="panel-kicker">Persona</div>' +
          '<h2 class="panel-title"><span class="dot"></span>Atributos &amp; defesa</h2></div>' +
          '<button class="btn sm" id="editPersona">Ajustar persona</button></div>' +

          '<div class="asdf">' +
            '<div class="asdf-tile"><div class="asdf-key">ATTACK</div><div class="asdf-val">' + k.persona.attack + '</div><div class="asdf-src">Shiawase Cyber-6</div></div>' +
            '<div class="asdf-tile magenta"><div class="asdf-key">SLEAZE</div><div class="asdf-val">' + k.persona.sleaze + '</div><div class="asdf-src">Shiawase Cyber-6</div></div>' +
            '<div class="asdf-tile"><div class="asdf-key">DATA PROC.</div><div class="asdf-val">' + k.persona.dp + '</div><div class="asdf-src">Erika Elite</div></div>' +
            '<div class="asdf-tile"><div class="asdf-key">FIREWALL</div><div class="asdf-val">' + k.persona.firewall + '</div><div class="asdf-src">Erika Elite</div></div>' +
          "</div>" +

          '<div class="greca mt-16"></div>' +
          '<div class="grid-3 mt-8">' +
            '<div><div class="panel-kicker">Attack Rating</div><div class="asdf-val">' + k.attackRating + '</div><p class="tiny dim mb-0">Attack + Sleaze</p></div>' +
            '<div><div class="panel-kicker">Defense Rating</div><div class="asdf-val">' + k.defenseRating + '</div><p class="tiny dim mb-0">Data Proc. + Firewall</p></div>' +
            '<div><div class="panel-kicker">Matrix CM</div><div class="asdf-val">' + D.matrix.persona.cm + '</div><p class="tiny dim mb-0">caixas de dano</p></div>' +
          "</div>" +

          '<div class="greca mt-16"></div>' +
          '<div class="row between wrap gap-8 mt-8">' +
            '<div class="row wrap gap-4">' + modes + "</div>" +
            '<span class="badge ' + (p.matrix >= 6 ? "illegal" : "neon") + '">dano Matrix ' + p.matrix + " / " + D.matrix.persona.cm + "</span>" +
          "</div>" +
          '<div class="dp-source mt-16">' +
            '<div class="row between wrap gap-8">' +
              '<span class="panel-kicker">Fonte de Data Processing / Firewall</span>' +
              '<span class="badge ' + (dpIsJack ? "neon" : dpIsComm ? "gold" : "dim") + '">' + U.esc(dpSourceLabel) + "</span>" +
            "</div>" +
            '<div class="row wrap gap-4 mt-8" role="group" aria-label="Fonte de Data Processing e Firewall">' +
              '<button class="chip' + (dpIsComm ? " active" : "") + '" data-dp-source="comm" aria-pressed="' + dpIsComm + '">Erika Elite · DP ' + D.matrix.comm.d + " / F " + D.matrix.comm.f + "</button>" +
              '<button class="chip' + (dpIsJack ? " active" : "") + '" data-dp-source="jack" aria-pressed="' + dpIsJack + '">Cyberjack 5 · DP ' + D.matrix.jack.d + " / F " + D.matrix.jack.f + "</button>" +
            "</div>" +
            '<p class="tiny dim mt-8 mb-0">A ficha impressa usa a Erika Elite (2/1). O cyberjack 5 dá 8/7; a escolha muda Defense Rating e Defense Pool Matrix. Ajustes manuais aparecem como “personalizado”.</p>' +
          "</div>" +
          '<div class="grid-2 mt-16">' +
            '<div><div class="panel-kicker">Iniciativa · ' + U.esc(k.mode.label) + '</div>' +
              '<div class="initiative-big"><span class="val">' + modeInit.base + '</span><span class="dice">+ ' + modeInit.dice + 'D6</span></div>' +
              '<button class="btn sm primary" data-init="mode">Rolar iniciativa</button></div>' +
            '<div><div class="panel-kicker">Iniciativa rápida da ficha</div>' +
              '<div class="initiative-big"><span class="val">' + quickInit.base + '</span><span class="dice">+ ' + quickInit.dice + 'D6</span></div>' +
              '<button class="btn sm" data-init="quick">Rolar 6 + 5D6</button></div>' +
          "</div>" +
          '<p class="tiny dim mt-8">' + U.esc(k.mode.note) + " A ficha traz 6 + 5D6 no bloco de combate e 6 + 3D6 na persona em VR hot-sim; use a linha que a mesa combinou." +
          "</p>" +
          '<div class="metric-list mt-8">' +
            C.metric("Matrix Perception", D.matrix.persona.perception, "neon") +
            C.metric("Defense Pool Matrix", D.combat.defensePool.matrix - k.matrixPenalty, k.matrixPenalty ? "danger" : "neon") +
            C.metric("Penalidade por dano", k.matrixPenalty ? "−" + k.matrixPenalty + " dados" : "nenhuma", k.matrixPenalty ? "danger" : "ok") +
            C.metric("Ruído atual", p.noise ? "−" + p.noise : "0") +
          "</div>" +
        "</section>" +

        '<section class="panel accent-gold mb-16" id="programsPanel">' +
          '<div class="panel-head"><div><div class="panel-kicker">' + U.esc(D.matrix.deck.name) + " · " + slots + ' slots</div>' +
          '<h2 class="panel-title"><span class="dot gold"></span>Programas em uso</h2></div>' +
          '<span class="badge ' + (atSlotLimit ? "illegal" : "gold") + '">' + activePrograms.length + " / " + slots + "</span></div>" +
          activeProgramsHtml +
          '<details class="acc mt-16" id="programCatalog"' + (Store.state.ui.programCatalogOpen ? " open" : "") + ">" +
            '<summary>Catálogo de programas · livro p. 184–185</summary>' +
            '<div class="acc-body">' +
              '<div class="panel-kicker">Básicos</div>' +
              '<div class="prog-grid mt-8">' + basicPrograms + "</div>" +
              '<div class="panel-kicker mt-16">Hacking</div>' +
              '<div class="prog-grid mt-8">' + hackingPrograms + "</div>" +
              '<p class="tiny dim mt-8 mb-0">Ativar um programa ocupa 1 dos ' + slots + ' slots do deck. Os efeitos são só referência; ajuste a persona manualmente se a mesa aplicar bônus como Armor ou Toolbox.</p>' +
            "</div>" +
          "</details>" +
        "</section>" +

        '<div class="grid-2 mb-16">' +
          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Equipamento</div>' +
            '<h2 class="panel-title"><span class="dot gold"></span>Deck &amp; cyberjack</h2></div></div>' +
            C.itemCard(D.matrix.deck.name,
              '<span class="badge attack">A ' + D.matrix.deck.attack + "</span> " +
              '<span class="badge sleaze">S ' + D.matrix.deck.sleaze + "</span> " +
              '<span class="badge">DR ' + D.matrix.deck.dr + "</span> " +
              '<span class="badge gold">' + D.matrix.deck.slots + " slots</span>",
              D.matrix.deck.desc, D.matrix.deck.page) +
            C.itemCard(D.matrix.jack.name,
              '<span class="badge neon">D ' + D.matrix.jack.d + "</span> " +
              '<span class="badge neon">F ' + D.matrix.jack.f + "</span>",
              D.matrix.jack.desc, D.matrix.jack.page) +
            C.itemCard(D.matrix.comm.name,
              '<span class="badge">DR ' + D.matrix.comm.dr + "</span> " +
              '<span class="badge">D ' + D.matrix.comm.d + "</span> " +
              '<span class="badge">F ' + D.matrix.comm.f + "</span>",
              D.matrix.comm.desc, D.matrix.comm.page) +
          "</section>" +

          '<section class="panel accent-gold">' +
            '<div class="panel-head"><div><div class="panel-kicker">Observações da ficha</div>' +
            '<h2 class="panel-title"><span class="dot gold"></span>Persona &amp; notas</h2></div></div>' +
            '<p class="small muted">' + U.esc(D.matrix.note) + "</p>" +
            '<div class="greca mt-16"></div>' +
            '<p class="small muted mt-8">' + U.esc(D.matrix.programsNote) + "</p>" +
            '<div class="metric-list mt-8">' +
              C.metric("Slots do deck", slots + " no total") +
              C.metric("Programas em uso", activePrograms.length + " / " + slots, activePrograms.length ? "gold" : "") +
              C.metric("OS máximo", "40", "gold") +
            "</div>" +
            '<div class="btn-row mt-16"><button class="btn sm" data-init="quick">Iniciativa 6 + 5D6</button>' +
            '<button class="btn sm danger" id="clearOS">Zerar OS</button></div>' +
          "</section>" +
        "</div>" +

        '<section class="panel mb-16">' +
          '<div class="panel-head"><div><div class="panel-kicker">Ações</div>' +
          '<h2 class="panel-title"><span class="dot magenta"></span>Ações de Matrix</h2></div>' +
          '<span class="badge">' + D.matrixActions.length + " do livro + 1 da ficha</span></div>" +
          '<div class="action-tools">' +
            '<div class="search-wrap"><svg class="s-ico" aria-hidden="true"><use href="#i-search"></use></svg>' +
              '<input type="search" id="actionSearch" placeholder="Buscar ação, teste ou descrição…" value="' + U.esc(Store.state.ui.actionQuery || "") + '"></div>' +
            '<div class="filter-row" id="actionFilters">' +
              ["all", "legal", "illegal", "Menor", "Maior"].map((f) =>
                '<button class="chip' + ((Store.state.ui.actionFilter || "all") === f ? " active" : "") +
                '" data-filter="' + f + '">' +
                (f === "all" ? "Todas" : f === "legal" ? "Legais" : f === "illegal" ? "Ilegais" : f) + "</button>"
              ).join("") +
            "</div>" +
          "</div>" +
          '<div class="action-grid" id="actionGrid">' + actions + custom + "</div>" +
          '<p class="tiny dim mt-8 mb-0">Ações ilegais podem adicionar OS no próprio modal de rolagem. A ação “IC Slicer (spec)” é uma anotação da ficha, não do livro básico.</p>' +
        "</section>" +

        '<section class="panel">' +
          '<div class="panel-head"><div><div class="panel-kicker">GOD</div>' +
          '<h2 class="panel-title"><span class="dot gold"></span>Overwatch &amp; log</h2></div>' +
          '<span class="badge ' + (p.os >= 30 ? "illegal" : "gold") + '">' + p.os + " / 40</span></div>" +
          '<div class="os-bar mb-8"><div class="os-bar-fill" style="width:' + Math.min(100, (p.os / 40) * 100) + '%"></div></div>' +
          '<div class="os-quick mb-8">' +
            '<button class="btn sm" data-os="1">+1</button>' +
            '<button class="btn sm" data-os="2">+2</button>' +
            '<button class="btn sm" data-os="3">+3</button>' +
            '<button class="btn sm ghost" data-os="-1">−1</button>' +
            '<button class="btn sm danger" data-os="reset">Zerar</button>' +
          "</div>" +
          ((p.osLog || []).length ?
            '<ul class="os-log">' + p.osLog.slice().reverse().map((entry) =>
              '<li><span>' + U.esc(entry.label || "Ação ilegal") + "</span>" +
              '<span class="delta">+' + entry.amount + "</span></li>"
            ).join("") + "</ul>" :
            '<p class="tiny dim mb-0">Nenhum OS registrado nesta sessão.</p>') +
        "</section>";

      /* ---- filtros ---- */
      const grid = container.querySelector("#actionGrid");
      const search = container.querySelector("#actionSearch");
      const filters = container.querySelector("#actionFilters");

      function applyFilter() {
        const q = (Store.state.ui.actionQuery || "").toLowerCase();
        const f = Store.state.ui.actionFilter || "all";
        grid.querySelectorAll(".action-card").forEach((card) => {
          const okQ = !q || (card.dataset.search || "").includes(q);
          const okF = f === "all" || card.dataset.legal === f || card.dataset.type === f;
          card.classList.toggle("hidden", !(okQ && okF));
        });
      }

      if (search) {
        search.addEventListener("input", () => {
          Store.state.ui.actionQuery = search.value;
          Store.save();
          applyFilter();
        });
      }

      if (filters) {
        filters.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-filter]");
          if (!btn) return;
          Store.state.ui.actionFilter = btn.dataset.filter;
          Store.save();
          filters.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === btn));
          applyFilter();
        });
      }

      applyFilter();

      /* ---- rolagens ---- */
      grid.querySelectorAll("[data-act-roll]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.actRoll;
          const action = D.matrixActions.concat(D.customActions).find((a) => (a.id || a.name) === id);
          if (!action) return;
          const penalty = k.matrixPenalty + U.num(Store.state.play.noise);
          SR.Roll.open({
            title: action.name,
            subtitle: action.test + " · " + action.type + " · " + action.page,
            parts: [{ label: action.test, value: action.pool }],
            penalty: penalty,
            note: action.desc,
            page: action.page,
            action: action,
            edgeBonus: 0
          });
        });
      });

      /* ---- modo / iniciativa / OS ---- */
      container.querySelectorAll("[data-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          Store.state.play.mode = btn.dataset.mode;
          Store.save();
          SR.App.refresh();
        });
      });

      /* ---- fonte de DP/F ---- */
      container.querySelectorAll("[data-dp-source]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const src = btn.dataset.dpSource === "jack" ? D.matrix.jack : D.matrix.comm;
          p.persona.dp = src.d;
          p.persona.firewall = src.f;
          Store.save();
          SR.App.refresh();
          SR.UI.toast("Persona", "DP/F agora vêm de " + src.name + " (" + src.d + "/" + src.f + ").",
            btn.dataset.dpSource === "jack" ? "neon" : "gold");
        });
      });

      /* ---- programas em uso ---- */
      container.querySelectorAll("[data-prog]").forEach((input) => {
        input.addEventListener("change", () => {
          const id = input.dataset.prog;
          const list = (Store.state.play.programs || []).slice();
          if (input.checked) {
            if (list.length >= slots && list.indexOf(id) < 0) {
              input.checked = false;
              SR.UI.toast("Slots cheios", "O deck já tem " + slots + " programas ativos.", "danger");
              return;
            }
            if (list.indexOf(id) < 0) list.push(id);
          } else {
            const idx = list.indexOf(id);
            if (idx >= 0) list.splice(idx, 1);
          }
          Store.state.play.programs = list;
          Store.save();
          SR.App.refresh();
        });
      });

      container.querySelectorAll("[data-prog-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
          Store.state.play.programs = (Store.state.play.programs || []).filter((id) => id !== btn.dataset.progRemove);
          Store.save();
          SR.App.refresh();
        });
      });

      const catalog = container.querySelector("#programCatalog");
      if (catalog) {
        catalog.addEventListener("toggle", () => {
          Store.state.ui.programCatalogOpen = catalog.open;
          Store.save();
        });
      }

      container.querySelectorAll("[data-init]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const quick = btn.dataset.init === "quick";
          const parts = initParts(quick ? D.matrix.persona.quickInit : k.mode.init);
          SR.Roll.initiative({
            title: quick ? "Iniciativa Matrix (ficha)" : "Iniciativa Matrix · " + k.mode.label,
            base: parts.base,
            dice: parts.dice,
            note: quick ? "Bloco de combate da ficha." : k.mode.note
          });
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

      const clear = container.querySelector("#clearOS");
      if (clear) clear.addEventListener("click", () => { SR.clearOS(); SR.App.refresh(); });

      /* ---- ajuste de persona ---- */
      const edit = container.querySelector("#editPersona");
      if (edit) edit.addEventListener("click", () => {
        const persona = Store.state.play.persona;
        const modal = SR.UI.modal(
          '<div class="modal-head"><div><h3>Ajustar persona</h3>' +
          '<p class="muted small mb-0">Valores padrão da ficha: A 8 · S 7 · DP 2 · F 1.</p></div>' +
          '<button class="modal-close" data-close aria-label="Fechar">×</button></div>' +
          '<div class="grid-2">' +
            '<div class="field"><label for="pAttack">Attack</label><input type="number" id="pAttack" min="0" max="20" value="' + persona.attack + '"></div>' +
            '<div class="field"><label for="pSleaze">Sleaze</label><input type="number" id="pSleaze" min="0" max="20" value="' + persona.sleaze + '"></div>' +
            '<div class="field"><label for="pDp">Data Processing</label><input type="number" id="pDp" min="0" max="20" value="' + persona.dp + '"></div>' +
            '<div class="field"><label for="pFirewall">Firewall</label><input type="number" id="pFirewall" min="0" max="20" value="' + persona.firewall + '"></div>' +
          "</div>" +
          '<p class="tiny dim mt-8">O cyberjack 5 fornece DP 8 / Firewall 7; a ficha usa DP 2 / Firewall 1 da Erika Elite. O app segue a ficha e permite trocar.</p>' +
          '<div class="modal-foot"><button class="btn ghost" data-close>Cancelar</button>' +
          '<button class="btn" id="personaDefault">Padrão da ficha</button>' +
          '<button class="btn primary" id="personaSave">Salvar</button></div>'
        );
        if (!modal) return;
        modal.querySelector("#personaDefault").addEventListener("click", () => {
          Store.state.play.persona = { attack: 8, sleaze: 7, dp: 2, firewall: 1 };
          Store.save();
          SR.UI.close();
          SR.App.refresh();
          SR.UI.toast("Persona", "Valores impressos na ficha restaurados.", "gold");
        });
        modal.querySelector("#personaSave").addEventListener("click", () => {
          Store.state.play.persona = {
            attack: U.clamp(modal.querySelector("#pAttack").value, 0, 20),
            sleaze: U.clamp(modal.querySelector("#pSleaze").value, 0, 20),
            dp: U.clamp(modal.querySelector("#pDp").value, 0, 20),
            firewall: U.clamp(modal.querySelector("#pFirewall").value, 0, 20)
          };
          Store.save();
          SR.UI.close();
          SR.App.refresh();
          SR.UI.toast("Persona", "Valores atualizados.", "magenta");
        });
      });
    }
  };

  window.SR.Views = window.SR.Views || {};
  window.SR.Views.matrix = Matrix;
})();
