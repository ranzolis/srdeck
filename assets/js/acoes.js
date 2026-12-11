/* ============================================================
   Ações de Matrix + Referência rápida
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;
  const Calc = window.SR.Calc;
  const Store = window.SR.Store;

  window.SR.Views = window.SR.Views || {};

  function actionMeta(a, info) {
    const pool = info.parts.reduce((s, p) => s + U.num(p.value), 0) - info.penalty;
    return Math.max(0, pool);
  }

  function card(a) {
    const info = window.SR.Roll.actionParts(a);
    const pool = actionMeta(a, info);
    const hasTest = !!(a.skill && a.attr) && !a.deckerUnavailable;
    const tags = [
      '<span class="badge ' + (a.legal ? "legal" : "illegal") + '">' + (a.legal ? "Legal" : "Ilegal") + "</span>",
      '<span class="badge ' + (a.type === "Major" ? "major" : "minor") + '">' + a.type + "</span>",
      a.access && a.access !== "—" ? '<span class="badge dim">' + U.esc(a.access) + "</span>" : "",
      a.linked ? '<span class="badge ' + (a.linked === "Attack" ? "attack" : "sleaze") + '">' + a.linked + "</span>" : "",
      a.deckerUnavailable ? '<span class="badge gold">Technomancer</span>' : "",
      a.minorForDecker ? '<span class="badge minor">Minor p/ decker</span>' : ""
    ].filter(Boolean).join("");

    return '<article class="action-card" data-action="' + a.id + '">' +
      '<div class="row between gap-8"><h4>' + U.esc(a.name) + '</h4><span class="pool-chip">' +
        (hasTest ? pool + "D" : "sem teste") + "</span></div>" +
      '<div class="a-meta">' + tags + "</div>" +
      '<p class="a-desc">' + U.esc(a.desc) + "</p>" +
      '<div class="a-test">' + U.esc(a.test) + "</div>" +
      '<div class="a-foot"><span class="tiny dim">p. ' + a.page + "</span>" +
        (hasTest ? '<button class="btn sm primary" data-roll="' + a.id + '">Rolar</button>' :
          '<button class="btn sm ghost" data-info="' + a.id + '">Detalhes</button>') +
      "</div></article>";
  }

  window.SR.Views.acoes = {
    render(container) {
      const state = Store.state;
      const filter = state.ui.actionsFilter || "all";
      const query = state.ui.actionsQuery || "";

      const filters = [
        ["all", "Todas"], ["legal", "Legais"], ["illegal", "Ilegais"],
        ["Minor", "Menores"], ["Major", "Maiores"], ["attack", "Attack"], ["sleaze", "Sleaze"]
      ];

      container.innerHTML =
        '<div class="section-title"><h2>Ações de Matrix</h2><span class="line"></span>' +
          '<span class="badge">' + D.ACTIONS.length + " ações</span></div>" +
        '<section class="panel">' +
          '<div class="action-tools">' +
            '<div class="row wrap gap-8">' +
              '<div class="search-wrap"><svg class="s-ico"><use href="#i-search"></use></svg>' +
                '<input id="actionSearch" aria-label="Buscar ações de Matrix" placeholder="Buscar ação, perícia, descrição…" value="' + U.esc(query) + '"></div>' +
            "</div>" +
            '<div class="filter-row">' + filters.map(([id, label]) =>
              '<button class="chip ' + (filter === id ? "active" : "") + '" data-filter="' + id + '">' + label + "</button>"
            ).join("") + "</div>" +
          "</div>" +
          '<div class="action-grid" id="actionList"></div>' +
        "</section>" +
        '<p class="tiny dim mt-8">Pools calculados com perícia + atributo, bônus de especialização, ruído efetivo e penalidade por dano do deck. Ajuste manualmente no modal de rolagem.</p>';

      const list = container.querySelector("#actionList");

      function match(a) {
        if (filter === "legal" && !a.legal) return false;
        if (filter === "illegal" && a.legal) return false;
        if (filter === "Minor" && a.type !== "Minor") return false;
        if (filter === "Major" && a.type !== "Major") return false;
        if (filter === "attack" && a.linked !== "Attack") return false;
        if (filter === "sleaze" && a.linked !== "Sleaze") return false;
        if (!query) return true;
        const q = query.toLowerCase();
        const skill = a.skill ? (D.SKILLS.find((s) => s.id === a.skill) || {}).name : "";
        return (a.name + " " + a.desc + " " + a.test + " " + (skill || "") + " " + (a.access || "")).toLowerCase().indexOf(q) >= 0;
      }

      function paint() {
        const items = D.ACTIONS.filter(match);
        list.innerHTML = items.length ? items.map(card).join("") :
          '<p class="dim">Nenhuma ação encontrada. Tente outro filtro.</p>';
        list.querySelectorAll("[data-roll]").forEach((btn) => {
          btn.addEventListener("click", () => rollAction(btn.dataset.roll));
        });
        list.querySelectorAll("[data-info]").forEach((btn) => {
          btn.addEventListener("click", () => infoAction(btn.dataset.info));
        });
      }

      function rollAction(id) {
        const a = Calc.getAction(id);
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
      }

      function infoAction(id) {
        const a = Calc.getAction(id);
        if (!a) return;
        window.SR.UI.modal(
          '<div class="modal-head"><h3>' + U.esc(a.name) + '</h3>' +
          '<button class="modal-close" data-close>×</button></div>' +
          '<div class="a-meta mb-8"><span class="badge ' + (a.legal ? "legal" : "illegal") + '">' +
            (a.legal ? "Legal" : "Ilegal") + '</span><span class="badge ' + (a.type === "Major" ? "major" : "minor") + '">' +
            a.type + '</span><span class="badge dim">p. ' + a.page + "</span></div>" +
          '<p class="small muted">' + U.esc(a.desc) + "</p>" +
          '<p class="mono small neon">' + U.esc(a.test) + "</p>" +
          '<div class="modal-foot"><button class="btn ghost" data-close>Fechar</button></div>'
        );
      }

      container.querySelector("#actionSearch").addEventListener("input", (e) => {
        Store.state.ui.actionsQuery = e.target.value;
        paint();
      });
      container.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          Store.state.ui.actionsFilter = btn.dataset.filter;
          container.querySelectorAll("[data-filter]").forEach((b) => b.classList.toggle("active", b === btn));
          paint();
        });
      });

      paint();
    }
  };

  /* ============================================================
     REFERÊNCIA
     ============================================================ */
  const REF_TABS = [
    ["regras", "Regras rápidas"],
    ["programas", "Programas"],
    ["equipamento", "Equipamento"],
    ["ic", "IC"],
    ["ruido", "Ruído"],
    ["qualidades", "Qualidades"],
    ["pericias", "Perícias"],
    ["opcional", "Opcional"]
  ];

  function table(headers, rows, cls) {
    return '<div class="table-wrap"><table class="data ' + (cls || "") + '"><thead><tr>' +
      headers.map((h) => "<th>" + h + "</th>").join("") + "</tr></thead><tbody>" +
      rows.map((r) => "<tr>" + r.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("") +
      "</tbody></table></div>";
  }

  function refBody(tab) {
    if (tab === "regras") {
      return '<div class="grid-2">' +
        '<section class="panel"><h3 class="small neon">Overwatch Score</h3>' +
          '<ul style="padding-left:18px;margin:0;color:var(--muted);font-size:.85rem">' +
            "<li>Ações ilegais somam OS. O GM registra os hits do defensor (ou net hits, conforme a ação).</li>" +
            "<li>Ao chegar a <strong>40</strong>, a convergência chega: o host descobre você e envia caçadores (p. 178).</li>" +
            "<li><strong>Baby Monitor</strong> mostra o OS de graça; <strong>Check Overwatch Score</strong> é uma ação Maior.</li>" +
            "<li>Reboot de dispositivo ou jack out zeram o OS, mas custam tempo e podem causar dumpshock.</li>" +
          "</ul></section>" +
        '<section class="panel"><h3 class="small magenta">Iniciativa & ações</h3>' +
          '<ul style="padding-left:18px;margin:0;color:var(--muted);font-size:.85rem">' +
            "<li>AR: REA + INT + 1D6. Cold-sim: INT + DP + 3D6. Hot-sim: INT + DP + 4D6 (p. 178).</li>" +
            "<li>O bônus de iniciativa do cyberjack aparece diferente nas p. 177 e 284. O app usa p. 284 por padrão; troque em Config.</li>" +
            "<li>Cada turno: 1 Ação Maior e 1 Ação Menor. A Maior pode virar uma Menor extra (p. 41).</li>" +
            "<li>Deckers/cyberjacks fazem Matrix Perception como ação <strong>Menor</strong> (p. 178).</li>" +
            "<li>Dano de Matrix vai para o Matrix Condition Monitor do deck.</li>" +
          "</ul></section>" +
        '<section class="panel"><h3 class="small gold">Dano de Matrix</h3>' +
          '<ul style="padding-left:18px;margin:0;color:var(--muted);font-size:.85rem">' +
            "<li>Monitor = ⌈Device Rating / 2⌉ + 8 (p. 178).</li>" +
            "<li>A cada 3 caixas cheias, −1 dado em testes de Matrix.</li>" +
            "<li>Cheio = deck brickado. Headware deck causa 8P em quem está plugado (p. 284).</li>" +
            "<li>Biofeedback: cold-sim causa Stun; hot-sim causa dano Físico (p. 180).</li>" +
          "</ul></section>" +
        '<section class="panel"><h3 class="small">Attack / Defense Rating</h3>' +
          '<ul style="padding-left:18px;margin:0;color:var(--muted);font-size:.85rem">' +
            "<li><strong>Attack Rating</strong> = Attack + Sleaze.</li>" +
            "<li><strong>Defense Rating</strong> = Data Processing + Firewall (+2 com Armor).</li>" +
            "<li>4+ de diferença concede 1 Edge a quem está por cima (p. 178–179).</li>" +
            "<li>Exploit reduz o Defense Rating do alvo em 2; Armor aumenta o seu em 2.</li>" +
          "</ul></section>" +
        '<section class="panel span-2"><h3 class="small">Interface</h3>' +
          '<div class="grid-3">' +
            '<div><strong>AR</strong><p class="small muted mb-0">Realidade aumentada. Sem bônus de iniciativa; sofre penalidades físicas normais.</p></div>' +
            '<div><strong>Cold-sim VR</strong><p class="small muted mb-0">3D6 de iniciativa. Dano de Matrix vira Stun. Pode usar Edge.</p></div>' +
            '<div><strong>Hot-sim VR</strong><p class="small muted mb-0">4D6 de iniciativa, +1 Edge em testes de Matrix, mas dano vira Físico e o OS sobe mais rápido.</p></div>' +
          "</div></section>" +
        "</div>";
    }

    if (tab === "programas") {
      return table(["Programa", "Tipo", "Efeito", "Pág."],
        D.PROGRAMS.map((p) => [
          "<strong>" + U.esc(p.name) + "</strong>",
          '<span class="badge ' + (p.type === "hacking" ? "major" : "minor") + '">' + (p.type === "hacking" ? "Hacking" : "Básico") + "</span>",
          U.esc(p.desc), p.page
        ]));
    }

    if (tab === "equipamento") {
      return '<h3 class="small neon">Cyberdecks</h3>' +
        table(["Deck", "DR", "Attack", "Sleaze", "Slots", "Disp.", "Custo"],
          D.DECKS.map((d) => [ "<strong>" + U.esc(d.name) + "</strong>", d.dr, d.attack, d.sleaze, d.slots, d.availText, U.money(d.cost) ])) +
        '<h3 class="small magenta mt-16">Cyberjacks</h3>' +
        table(["Cyberjack", "Rating", "DP", "Firewall", "Init", "Essência", "Disp.", "Custo"],
          D.JACKS.map((j) => [ U.esc(j.name), j.rating, j.dp, j.firewall, "+" + j.init, j.essence, j.availText, U.money(j.cost) ])) +
        '<h3 class="small gold mt-16">Commlinks</h3>' +
        table(["Commlink", "DR", "DP", "Firewall", "Slots", "Disp.", "Custo"],
          D.COMMLINKS.map((c) => [ U.esc(c.name), c.dr, c.dp, c.firewall, c.slots, c.availText, U.money(c.cost) ]));
    }

    if (tab === "ic") {
      return '<p class="small muted">IC usa os atributos do host e age no início do turno. O host lança 1 IC por rodada e mantém até seu Rating em IC (p. 176–177).</p>' +
        table(["IC", "Defesa", "Efeito"], D.IC.map((i) => [ "<strong>" + U.esc(i.name) + "</strong>", U.esc(i.defense), U.esc(i.effect) ]));
    }

    if (tab === "ruido") {
      return '<p class="small muted">Ruído reduz o pool de testes de Matrix. Signal Scrubber reduz o ruído efetivo em 2.</p>' +
        table(["Situação", "Ruído"], D.NOISE.map((n) => [ U.esc(n.situation), '<span class="mono">' + U.esc(n.value) + "</span>" ]));
    }

    if (tab === "qualidades") {
      return '<h3 class="small neon">Positivas</h3>' +
        table(["Qualidade", "Karma", "Efeito"], D.QUALITIES.positive.map((q) => [
          "<strong>" + U.esc(q.name) + "</strong>", (q.leveled ? q.cost + "/nível" : q.cost), U.esc(q.desc)
        ])) +
        '<h3 class="small gold mt-16">Negativas</h3>' +
        table(["Qualidade", "Karma", "Efeito"], D.QUALITIES.negative.map((q) => [
          "<strong>" + U.esc(q.name) + "</strong>", "+" + (q.leveled ? q.cost + "/nível" : q.cost), U.esc(q.desc)
        ]));
    }

    if (tab === "pericias") {
      return table(["Perícia", "Atributo", "Categoria"], D.SKILLS.map((s) => [
        "<strong>" + U.esc(s.name) + "</strong>", D.ATTRS[s.attr].name, s.cat
      ]));
    }

    if (tab === "opcional") {
      const notes = (Store.state.ui && Store.state.ui.houseRules) || "";
      return '<h3 class="small neon">Suplementos e regras da casa</h3>' +
        '<p class="small muted">O app usa por padrão apenas o <strong>livro básico (SR6)</strong>. Use este espaço para anotar regras opcionais, ajustes de suplementos ou decisões da sua mesa. O texto é salvo neste navegador e pode ser editado em <strong>Config</strong>.</p>' +
        '<div class="panel" style="box-shadow:none;background:rgba(11,7,18,.55)">' +
          '<p class="small" style="white-space:pre-wrap;margin:0;color:var(--muted)">' +
            (notes ? U.esc(notes) : '<span class="dim">Sem anotações. Ex.: “usamos a iniciativa do cyberjack da p. 177”, “programas de suplemento liberados”, “Edge máximo 7”.</span>') +
          "</p>" +
        "</div>";
    }

    return "";
  }

  window.SR.Views.referencia = {
    render(container) {
      const tab = Store.state.ui.referenceTab || "regras";
      container.innerHTML =
        '<div class="section-title"><h2>Referência</h2><span class="line"></span>' +
          '<span class="badge dim">livro básico SR6</span></div>' +
        '<div class="ref-tabs">' + REF_TABS.map(([id, label]) =>
          '<button class="chip ' + (tab === id ? "active" : "") + '" data-ref="' + id + '">' + label + "</button>"
        ).join("") + "</div>" +
        '<section class="panel" id="refBody">' + refBody(tab) + "</section>" +
        '<p class="tiny dim mt-8">Resumos próprios em pt-BR. Nomes de regras e programas mantidos no original para facilitar a consulta. Sempre confira a página indicada no livro.</p>';

      container.querySelectorAll("[data-ref]").forEach((btn) => {
        btn.addEventListener("click", () => {
          Store.state.ui.referenceTab = btn.dataset.ref;
          SR.App.refresh();
        });
      });
    }
  };
})();
