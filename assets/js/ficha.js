/* ============================================================
   Ficha do personagem + assistente de criação (SR6)
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;
  const Calc = window.SR.Calc;
  const Store = window.SR.Store;

  window.SR.Views = window.SR.Views || {};

  const STEPS = [
    "Conceito",
    "Prioridades",
    "Metatipo",
    "Atributos",
    "Perícias",
    "Qualidades",
    "Karma & Nuyen",
    "Equipamento",
    "Contatos & Revisão"
  ];

  const PHYS = ["body", "agility", "reaction", "strength"];
  const MENT = ["willpower", "logic", "intuition", "charisma"];

  const GEAR_CATS = ["Cyberdeck", "Cyberjack", "Commlink", "Ciberware", "Armadura", "Arma", "Eletrônica", "Biotech", "Documentos", "Estilo de vida", "Utilidades"];

  function setPath(obj, path, value) {
    const parts = path.split(".");
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const key = parts[i];
      if (cur[key] == null) cur[key] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      cur = cur[key];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function getPath(obj, path) {
    return path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
  }

  function qualityRows(pos) {
    return (pos ? D.QUALITIES.positive : D.QUALITIES.negative).map((q) => {
      const owned = Store.state.character.qualities.find((x) => x.id === q.id);
      const cost = q.cost * (owned ? (owned.level || 1) : 1);
      return '<label class="qual-card ' + (pos ? "" : "neg") + '">' +
        '<input type="checkbox" data-qual="' + q.id + '"' + (owned ? " checked" : "") + ">" +
        "<span><span class=\"qc-name\">" + U.esc(q.name) + "</span> " +
        '<span class="qc-cost">' + (pos ? "−" : "+") + cost + " Karma</span>" +
        '<span class="qc-desc">' + U.esc(q.desc) + "</span>" +
        (q.leveled && owned ? '<select data-qlevel="' + q.id + '" style="margin-top:4px">' +
          [1, 2, 3, 4, 5, 6].map((n) => '<option value="' + n + '"' + ((owned.level || 1) === n ? " selected" : "") + ">Nível " + n + "</option>").join("") +
          "</select>" : "") +
        "</span></label>";
    }).join("");
  }

  function validationHtml() {
    const v = Calc.validation();
    const items = [
      ...v.errors.map((e) => '<div class="v-item error"><span>✕</span><span>' + U.esc(e) + "</span></div>"),
      ...v.warnings.map((w) => '<div class="v-item warn"><span>!</span><span>' + U.esc(w) + "</span></div>")
    ];
    if (!items.length) items.push('<div class="v-item ok"><span>✓</span><span>Ficha válida. Bons runs.</span></div>');
    return '<div class="validation">' + items.join("") + "</div>";
  }

  /* ============================================================
     FICHA
     ============================================================ */
  function renderSheet(container) {
    const c = Store.state.character;
    const k = Calc.calc();
    const meta = Calc.metatypeInfo();

    const attrs = Object.keys(D.ATTRS).filter((a) => !["magic", "resonance"].includes(a));
    const attrHtml = attrs.map((key) => {
      const val = U.num(c.attributes[key]);
      const max = meta.maxima[key] || 6;
      return '<div class="attr-tile"><div class="attr-name">' + U.esc(D.ATTRS[key].name) + "</div>" +
        '<div class="attr-val ' + (val <= 1 ? "low" : val >= max ? "high" : "") + '">' + val + "</div>" +
        '<div class="tiny dim">/ ' + max + "</div></div>";
    }).join("");

    const skills = D.SKILLS.slice().sort((a, b) => a.cat.localeCompare(b.cat) || a.name.localeCompare(b.name));
    const skillHtml = skills.map((s) => {
      const rank = U.num(c.skills[s.id]);
      const spec = (c.specializations || {})[s.id];
      return '<div class="skill-row ' + (rank ? "" : "zero") + '"><span class="s-name">' +
        U.esc(s.name) + (spec ? ' <span class="s-spec">(' + U.esc(spec) + ")</span>" : "") +
        '</span><span class="s-rank">' + rank + "</span></div>";
    }).join("");

    const qualities = c.qualities.map((q) => {
      const qd = Calc.qualityDef(q.id);
      if (!qd) return "";
      const pos = D.QUALITIES.positive.some((x) => x.id === q.id);
      return '<li class="list-item"><span class="li-main">' + U.esc(qd.name) +
        (q.level > 1 ? " " + q.level : "") +
        '<span class="li-sub">' + U.esc(qd.desc) + "</span></span>" +
        '<span class="li-val ' + (pos ? "danger" : "ok") + '">' + (pos ? "−" : "+") + qd.cost * (q.level || 1) + "</span></li>";
    }).join("");

    const ownedByCat = {};
    c.owned.forEach((o) => {
      const item = Calc.shopItem(o.id);
      if (!item) return;
      const cat = item.cat || "Utilidades";
      (ownedByCat[cat] = ownedByCat[cat] || []).push({ item, qty: o.qty || 1 });
    });
    const gearHtml = GEAR_CATS.filter((cat) => ownedByCat[cat]).map((cat) =>
      '<div class="mb-8"><h4 class="tiny neon" style="letter-spacing:.12em;margin-bottom:4px">' + U.esc(cat) + "</h4>" +
      '<ul class="list-clean">' + ownedByCat[cat].map(({ item, qty }) =>
        '<li class="list-item"><span class="li-main">' + U.esc(item.name) + (qty > 1 ? " ×" + qty : "") +
        (item.availText ? '<span class="li-sub">Disp. ' + U.esc(item.availText) + (item.essence ? " · " + item.essence + " ESS" : "") + "</span>" : "") +
        '</span><span class="li-val">' + U.money(item.cost * qty) + "</span></li>"
      ).join("") + "</ul></div>"
    ).join("");

    container.innerHTML =
      '<div class="section-title"><h2>Ficha — ' + U.esc(c.name) + '</h2><span class="line"></span>' +
        '<div class="btn-row">' +
          '<button class="btn sm primary" data-open-wizard>Criar / Editar</button>' +
          '<button class="btn sm ghost" data-export>Exportar</button>' +
          '<button class="btn sm ghost" data-print>Imprimir</button>' +
        "</div></div>" +
      '<div class="sheet">' +

        /* coluna esquerda */
        "<div class=\"stack gap-16\">" +
          '<section class="panel accent-neon">' +
            '<div class="identity">' +
              '<div class="identity-avatar"><svg><use href="#i-skull"></use></svg></div>' +
              '<div><h2>' + U.esc(c.name) + '</h2>' +
              '<div class="handle">// ' + U.esc(c.handle || c.name) + "</div>" +
              '<div class="meta">' + U.esc(c.metatype) + " · " + U.esc(c.role || "Decker") + "</div>" +
              '<div class="meta">' + U.esc(c.concept || "") + "</div></div>" +
            "</div>" +
            '<p class="small muted mt-8 mb-0">' + U.esc(c.notes || "") + "</p>" +
            '<div class="greca mt-16"></div>' +
            '<div class="point-summary">' +
              '<div class="point-card"><div class="pc-label">Essência</div><div class="pc-value ' + (k.essenceLeft < 0 ? "over" : "") + '">' + k.essenceLeft.toFixed(2) + "</div></div>" +
              '<div class="point-card"><div class="pc-label">Nuyen restante</div><div class="pc-value ' + (k.nuyenLeft < 0 ? "over" : "") + '">' + U.money(k.nuyenLeft) + "</div></div>" +
              '<div class="point-card"><div class="pc-label">Karma restante</div><div class="pc-value ' + (k.karmaTotal < 0 ? "over" : "") + '">' + k.karmaTotal + "</div></div>" +
              '<div class="point-card"><div class="pc-label">Armadura</div><div class="pc-value">' + k.armorRating + "</div></div>" +
            "</div>" +
          "</section>" +

          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Atributos</div>' +
            '<h2 class="panel-title"><span class="dot"></span>Corpo &amp; Mente</h2></div>' +
            '<span class="badge">' + k.attrSpent + " / " + k.attrPool + " pts</span></div>" +
            '<div class="attr-grid">' + attrHtml + "</div>" +
          "</section>" +

          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Perícias</div>' +
            '<h2 class="panel-title"><span class="dot magenta"></span>Habilidades</h2></div>' +
            '<span class="badge">' + k.skillSpent + " / " + k.skillPool + "</span></div>" +
            '<div class="skill-grid">' + skillHtml + "</div>" +
          "</section>" +
        "</div>" +

        /* coluna direita */
        '<div class="stack gap-16">' +
          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Combate</div>' +
            '<h2 class="panel-title"><span class="dot"></span>Condição &amp; iniciativa</h2></div></div>' +
            '<div class="metric-list">' +
              '<div class="metric"><span class="m-label">Monitor Físico</span><span class="m-value">' + k.physicalCM + "</span></div>" +
              '<div class="metric"><span class="m-label">Monitor de Atordoamento</span><span class="m-value gold">' + k.stunCM + "</span></div>" +
              '<div class="metric"><span class="m-label">Monitor de Matrix</span><span class="m-value neon">' + k.matrixCM + "</span></div>" +
              '<div class="metric"><span class="m-label">Defense Rating físico</span><span class="m-value">' + k.physicalDR + "</span></div>" +
              '<div class="metric"><span class="m-label">Iniciativa Matrix</span><span class="m-value">' + k.initBase + " + " + k.initDice + "D6</span></div>" +
              '<div class="metric"><span class="m-label">Attack / Defense</span><span class="m-value neon">' + k.attackRating + " / " + k.defenseRating + "</span></div>" +
            "</div>" +
          "</section>" +

          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Karma</div>' +
            '<h2 class="panel-title"><span class="dot gold"></span>Qualidades</h2></div>' +
            '<span class="badge ' + (k.netQualityKarma > 20 ? "illegal" : "dim") + '">' + (k.netQualityKarma > 0 ? "+" : "") + k.netQualityKarma + " líquido</span></div>" +
            '<ul class="list-clean">' + (qualities || '<li class="dim small">Nenhuma qualidade.</li>') + "</ul>" +
          "</section>" +

          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Equipamento</div>' +
            '<h2 class="panel-title"><span class="dot"></span>Posses</h2></div>' +
            '<span class="badge gold">' + U.money(k.nuyenSpent) + "</span></div>" +
            '<div style="max-height:420px;overflow:auto">' + (gearHtml || '<p class="dim small">Nada comprado ainda.</p>') + "</div>" +
          "</section>" +

          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Rede</div>' +
            '<h2 class="panel-title"><span class="dot magenta"></span>Contatos &amp; conhecimento</h2></div></div>' +
            '<ul class="list-clean">' + ((c.contacts || []).map((ct) =>
              '<li class="list-item"><span class="li-main">' + U.esc(ct.name) +
              '<span class="li-sub">Conexão ' + ct.connection + " · Lealdade " + ct.loyalty + (ct.notes ? " · " + U.esc(ct.notes) : "") + "</span></span></li>"
            ).join("") || '<li class="dim small">Sem contatos.</li>') + "</ul>" +
            '<div class="greca mt-8"></div>' +
            '<ul class="list-clean">' + ((c.knowledge || []).map((kn) =>
              '<li class="list-item"><span class="li-main">' + U.esc(kn.name) +
              '<span class="li-sub">' + (kn.type === "language" ? "Idioma" : "Conhecimento") + "</span></span>" +
              '<span class="li-val">' + kn.rating + "</span></li>"
            ).join("") || '<li class="dim small">Sem conhecimentos.</li>') + "</ul>" +
          "</section>" +

          '<section class="panel accent-gold">' +
            '<div class="panel-head"><div><div class="panel-kicker">Validação</div>' +
            '<h2 class="panel-title"><span class="dot gold"></span>Checagem da ficha</h2></div></div>' +
            validationHtml() +
          "</section>" +
        "</div>" +

      "</div>";

    const ow = container.querySelector("[data-open-wizard]");
    if (ow) ow.addEventListener("click", () => {
      Store.state.ui.wizardOpen = true;
      Store.state.ui.wizardStep = 0;
      SR.App.refresh();
    });
    const ex = container.querySelector("[data-export]");
    if (ex) ex.addEventListener("click", () => SR.App.exportState());
    const pr = container.querySelector("[data-print]");
    if (pr) pr.addEventListener("click", () => window.print());
  }

  /* ============================================================
     WIZARD
     ============================================================ */
  const wizard = {
    step: 0
  };

  function pointCards(k) {
    return '<div class="point-summary">' +
      '<div class="point-card"><div class="pc-label">Atributos</div><div class="pc-value ' +
        (k.attrSpent > k.attrPool ? "over" : k.attrSpent === k.attrPool ? "done" : "") + '">' + k.attrSpent + " / " + k.attrPool + "</div></div>" +
      '<div class="point-card"><div class="pc-label">Perícias</div><div class="pc-value ' +
        (k.skillSpent > k.skillPool ? "over" : k.skillSpent === k.skillPool ? "done" : "") + '">' + k.skillSpent + " / " + k.skillPool + "</div></div>" +
      '<div class="point-card"><div class="pc-label">Ajuste (metatipo)</div><div class="pc-value ' +
        (k.adjustSpent > k.adjustPool ? "over" : k.adjustSpent === k.adjustPool ? "done" : "") + '">' + k.adjustSpent + " / " + k.adjustPool + "</div></div>" +
      '<div class="point-card"><div class="pc-label">Karma</div><div class="pc-value ' +
        (k.karmaTotal < 0 ? "over" : "") + '">' + k.karmaTotal + "</div></div>" +
      '<div class="point-card"><div class="pc-label">Nuyen</div><div class="pc-value ' +
        (k.nuyenLeft < 0 ? "over" : k.nuyenLeft > 5000 ? "over" : "") + '">' + U.money(k.nuyenLeft) + "</div></div>" +
      '<div class="point-card"><div class="pc-label">Essência</div><div class="pc-value ' +
        (k.essenceLeft < 0 ? "over" : "") + '">' + k.essenceLeft.toFixed(2) + "</div></div>" +
    "</div>";
  }

  function stepHeader(title, desc) {
    return '<div class="wizard-head"><h3>' + U.esc(title) + "</h3><p>" + U.esc(desc) + "</p></div>";
  }

  function priorityText(cat, letter) {
    const p = D.PRIORITIES[letter];
    if (!p) return "";
    if (cat === "metatype") return p.meta + " pts · " + p.metaOptions.join(", ");
    if (cat === "attributes") return p.attributes + " pts";
    if (cat === "skills") return p.skills + " pts";
    if (cat === "magic") return p.magic === "Mundano" ? "Mundano" : "Magia " + p.magic;
    if (cat === "resources") return U.money(p.resources);
    return "";
  }

  const CATS = [
    ["metatype", "Metatipo"],
    ["attributes", "Atributos"],
    ["skills", "Perícias"],
    ["magic", "Magia / Ressonância"],
    ["resources", "Recursos"]
  ];

  const stepBody = {
    0(c) {
      return stepHeader("Conceito", "Quem é Calavera? O nome, a máscara e a história que o resto da mesa vai ver.") +
        '<div class="wizard-grid">' +
          '<div class="field"><label>Nome</label><input aria-label="Nome" data-bind="character.name" value="' + U.esc(c.name) + '"></div>' +
          '<div class="field"><label>Handle</label><input aria-label="Handle" data-bind="character.handle" value="' + U.esc(c.handle) + '"></div>' +
          '<div class="field"><label>Metatipo</label><select aria-label="Metatipo" data-bind="character.metatype" data-refresh="1">' +
            Object.keys(D.METATYPES).map((m) => '<option' + (m === c.metatype ? " selected" : "") + ">" + m + "</option>").join("") +
          "</select></div>" +
          '<div class="field"><label>Papel</label><input aria-label="Papel" data-bind="character.role" value="' + U.esc(c.role) + '"></div>' +
          '<div class="field"><label>Idade</label><input aria-label="Idade" data-bind="character.age" value="' + U.esc(c.age) + '"></div>' +
          '<div class="field"><label>Pronomes</label><input aria-label="Pronomes" data-bind="character.pronouns" value="' + U.esc(c.pronouns) + '"></div>' +
          '<div class="field" style="grid-column:1/-1"><label>Conceito</label><input aria-label="Conceito" data-bind="character.concept" value="' + U.esc(c.concept) + '"></div>' +
          '<div class="field" style="grid-column:1/-1"><label>História / notas</label><textarea aria-label="História e notas" data-bind="character.notes">' + U.esc(c.notes) + "</textarea></div>" +
          '<div class="field"><label>Idioma nativo</label><input aria-label="Idioma nativo" data-bind="character.nativeLanguage" value="' + U.esc(c.nativeLanguage) + '"></div>' +
        "</div>" +
        '<p class="tiny dim mt-8">A máscara de caveira e os motivos astecas são só estilo — não mudam regras. Use como gancho de roleplay.</p>';
    },

    1(c) {
      const used = {};
      const rows = CATS.map(([key, label]) => {
        const cur = c.priorities[key];
        const opts = ["A", "B", "C", "D", "E"].map((l) =>
          '<option value="' + l + '"' + (l === cur ? " selected" : "") + ">" + l + "</option>").join("");
        used[cur] = (used[cur] || 0) + 1;
        return '<tr><td style="text-align:left">' + label + '</td><td><select class="priority-select" aria-label="Prioridade de ' + label + '" data-prio="' + key + '" data-refresh="1">' + opts + "</select></td>" +
          '<td style="text-align:left" class="highlight">' + U.esc(priorityText(key, cur)) + "</td></tr>";
      }).join("");
      const dupes = Object.keys(used).filter((l) => used[l] > 1);
      return stepHeader("Prioridades", "Distribua A, B, C, D e E entre as cinco categorias. Cada letra só pode ser usada uma vez (p. 66–68).") +
        '<div class="table-wrap"><table class="priority-table"><thead><tr><th>Categoria</th><th>Prioridade</th><th>Valor</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
        (dupes.length ? '<p class="small danger mt-8">Prioridade repetida: ' + dupes.join(", ") + ". Use cada letra uma vez.</p>" : '<p class="small ok mt-8">Distribuição válida.</p>') +
        '<div class="btn-row mt-8"><button class="btn sm ghost" data-act="auto-prio">Sugestão decker (A perícias, B recursos, C atributos, D metatipo, E magia)</button></div>' +
        '<p class="tiny dim mt-8">A prioridade de magia E deixa o personagem mundano. Decker com cyberdeck não usa Ressonância.</p>';
    },

    2(c, k) {
      const meta = Calc.metatypeInfo();
      const p = D.PRIORITIES[c.priorities.metatype];
      const rows = ["body", "agility", "reaction", "strength", "willpower", "logic", "intuition", "charisma", "edge"]
        .map((key) => '<tr><td style="text-align:left">' + D.ATTRS[key].name + '</td><td>' + (meta.maxima[key] || "—") + "</td></tr>").join("");
      return stepHeader("Metatipo & ajustes", "O metatipo vem da prioridade escolhida. Os pontos de ajuste refinam o corpo (aqui usados em Edge, conforme o build).") +
        '<div class="wizard-grid">' +
          '<div class="field"><label>Metatipo</label><select aria-label="Metatipo" data-bind="character.metatype" data-refresh="1">' +
            p.metaOptions.map((m) => '<option' + (m === c.metatype ? " selected" : "") + ">" + m + "</option>").join("") +
          "</select></div>" +
          '<div class="field"><label>Prioridade de metatipo</label><input value="' + c.priorities.metatype + " — " + p.meta + ' pts" disabled></div>' +
        "</div>" +
        '<p class="small muted mt-8">' + U.esc(meta.qualities) + "</p>" +
        '<div class="table-wrap mt-8" style="max-width:340px"><table class="data"><thead><tr><th>Atributo</th><th>Máx.</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
        '<div class="greca mt-16"></div>' +
        '<div class="row between wrap gap-12">' +
          '<div><strong>Ajuste de Edge</strong><p class="tiny dim mb-0">Edge base 1 + pontos de ajuste. Máximo do metatipo: ' + (meta.maxima.edge || 6) + ".</p></div>" +
          '<div class="row gap-8">' +
            '<button class="btn square" data-act="edge-dec">−</button>' +
            '<span class="mono big">' + c.attributes.edge + "</span>" +
            '<button class="btn square" data-act="edge-inc">+</button>' +
          "</div>" +
        "</div>" +
        pointCards(k);
    },

    3(c, k) {
      const meta = Calc.metatypeInfo();
      const rows = ["body", "agility", "reaction", "strength", "willpower", "logic", "intuition", "charisma"].map((key) => {
        const val = U.num(c.attributes[key]);
        const max = meta.maxima[key] || 6;
        const over = val > max;
        return '<div class="attr-edit-row"><span class="ae-name">' + U.esc(D.ATTRS[key].name) +
          '<span class="attr-max"> · máx ' + max + "</span></span>" +
          '<div class="ae-controls"><button class="btn square sm" data-act="attr-dec" data-key="' + key + '">−</button>' +
          '<input type="number" min="1" max="' + max + '" aria-label="' + U.esc(D.ATTRS[key].name) + '" data-attr="' + key + '" value="' + val + '" class="' + (over ? "danger" : "") + '">' +
          '<button class="btn square sm" data-act="attr-inc" data-key="' + key + '">+</button></div>' +
          '<span class="tiny dim">' + (val - 1) + " pts</span></div>";
      }).join("");
      return stepHeader("Atributos", "Cada ponto acima de 1 custa 1 ponto do pool. Só um atributo pode começar em 6 (p. 69).") +
        pointCards(k) +
        '<div class="attr-wizard">' + rows + "</div>" +
        '<p class="tiny dim mt-8">Edge é comprado separadamente na etapa de metatipo. Magia/Ressonância ficam em 0 para um decker mundano.</p>';
    },

    4(c, k) {
      const rows = D.SKILLS.slice().sort((a, b) => a.cat.localeCompare(b.cat) || a.name.localeCompare(b.name)).map((s) => {
        const val = U.num(c.skills[s.id]);
        const spec = (c.specializations || {})[s.id] || "";
        return '<div class="skill-edit">' +
          '<span><span class="se-name">' + U.esc(s.name) + '</span> <span class="se-attr">' + D.ATTRS[s.attr].short + "</span></span>" +
          '<input type="number" min="0" max="6" aria-label="Rank de ' + U.esc(s.name) + '" data-skill="' + s.id + '" value="' + val + '">' +
          '<input class="se-spec" aria-label="Especialização de ' + U.esc(s.name) + '" data-spec="' + s.id + '" placeholder="Especialização" value="' + U.esc(spec) + '">' +
          '<span class="tiny dim">' + val + "D</span></div>";
      }).join("");
      return stepHeader("Perícias", "Gaste o pool de perícias. Especialização custa 1 ponto e concede +2 dados na área escolhida (p. 71).") +
        pointCards(k) +
        '<div class="table-wrap" style="max-height:52vh;overflow:auto">' + rows + "</div>" +
        '<p class="tiny dim mt-8">Máximo inicial: 6 em uma perícia (7 com Aptitude). Só uma perícia pode começar em 6.</p>';
    },

    5(c, k) {
      return stepHeader("Qualidades", "Positivas custam Karma; negativas devolvem Karma (máximo 20). Limite de 6 qualidades na criação (p. 70–75).") +
        pointCards(k) +
        '<h4 class="small neon">Positivas</h4><div class="qual-grid">' + qualityRows(true) + "</div>" +
        '<h4 class="small gold mt-16">Negativas</h4><div class="qual-grid">' + qualityRows(false) + "</div>" +
        '<p class="small mt-8">Karma líquido: <strong class="' + (k.netQualityKarma > 20 ? "danger" : "gold") + '">' + k.netQualityKarma + "</strong> · Negativas creditadas: " + k.negativeCredit + " (máx. 20).</p>";
    },

    6(c, k) {
      return stepHeader("Karma & Nuyen", "Você começa com 50 Karma. Qualidades negativas devolvem Karma; você pode converter até 10 Karma em nuyen (1 Karma = 2.000¥) (p. 68).") +
        pointCards(k) +
        '<div class="metric-list">' +
          '<div class="metric"><span class="m-label">Karma inicial</span><span class="m-value">50</span></div>' +
          '<div class="metric"><span class="m-label">Crédito por qualidades negativas</span><span class="m-value ok">+' + k.negativeCredit + "</span></div>" +
          '<div class="metric"><span class="m-label">Gasto em qualidades positivas</span><span class="m-value danger">−' + k.positive + "</span></div>" +
          '<div class="metric"><span class="m-label">Karma convertido em nuyen</span><span class="m-value gold">' + U.num(c.karmaNuyen) + " (" + U.money(U.num(c.karmaNuyen) * 2000) + ")</span></div>" +
          '<div class="metric"><span class="m-label strong">Karma restante</span><span class="m-value neon">' + k.karmaTotal + "</span></div>" +
        "</div>" +
        '<div class="btn-row mt-8">' +
          '<button class="btn sm gold" data-act="karma-conv">Converter 1 Karma → 2.000¥</button>' +
          '<button class="btn sm ghost" data-act="karma-unconv">Desfazer conversão</button>' +
        "</div>" +
        '<p class="tiny dim mt-8">O Karma restante pode ser guardado para evolução depois da criação. Nuyen extra além do pool inicial deve ser gasto em equipamento.</p>';
    },

    7(c, k) {
      const all = [];
      D.DECKS.forEach((x) => all.push({ id: x.id, name: x.name, cat: "Cyberdeck", cost: x.cost, availText: x.availText, avail: x.avail }));
      D.JACKS.forEach((x) => all.push({ id: x.id, name: x.name, cat: "Cyberjack", cost: x.cost, availText: x.availText, avail: x.avail, essence: x.essence }));
      D.COMMLINKS.forEach((x) => all.push({ id: x.id, name: x.name, cat: "Commlink", cost: x.cost, availText: x.availText, avail: x.avail }));
      D.GEAR.forEach((x) => all.push(x));

      const byCat = {};
      all.forEach((item) => { (byCat[item.cat] = byCat[item.cat] || []).push(item); });

      const sections = GEAR_CATS.filter((cat) => byCat[cat]).map((cat) => {
        const rows = byCat[cat].map((item) => {
          const owned = c.owned.find((o) => o.id === item.id);
          const qty = owned ? owned.qty || 1 : 0;
          const buyable = item.avail == null || item.avail <= 6;
          return '<div class="shop-row"><span class="sr-name">' + U.esc(item.name) +
            (item.note ? '<span class="li-sub" style="display:block">' + U.esc(item.note) + "</span>" : "") + "</span>" +
            '<span class="sr-cost">' + U.money(item.cost) + "</span>" +
            '<span class="sr-avail ' + (buyable ? "" : "danger") + '">Disp ' + U.esc(item.availText || item.avail || "—") + "</span>" +
            '<span class="row gap-4" style="justify-content:flex-end">' +
              '<button class="btn square sm" data-act="own-dec" data-id="' + item.id + '">−</button>' +
              '<span class="mono" style="min-width:22px;text-align:center">' + qty + "</span>" +
              '<button class="btn square sm" data-act="own-inc" data-id="' + item.id + '">+</button>' +
            "</span></div>";
        }).join("");
        return '<div class="shop-cat"><h4>' + U.esc(cat) + "</h4>" + rows + "</div>";
      }).join("");

      return stepHeader("Equipamento", "Compre deck, cyberjack, commlink, armas e estilo de vida. Itens com Disponibilidade acima de 6 exigem autorização do GM (p. 250).") +
        pointCards(k) +
        '<div class="metric-list mb-8">' +
          '<div class="metric"><span class="m-label">Pool inicial</span><span class="m-value">' + U.money(k.nuyenPool) + "</span></div>" +
          '<div class="metric"><span class="m-label">Gasto</span><span class="m-value danger">' + U.money(k.nuyenSpent) + "</span></div>" +
          '<div class="metric"><span class="m-label strong">Restante</span><span class="m-value ' + (k.nuyenLeft < 0 ? "danger" : "neon") + '">' + U.money(k.nuyenLeft) + "</span></div>" +
        "</div>" +
        '<div style="max-height:56vh;overflow:auto;padding-right:4px">' + sections + "</div>";
    },

    8(c, k) {
      const contacts = (c.contacts || []).map((ct, i) =>
        '<div class="attr-edit-row" style="grid-template-columns:minmax(0,1fr) 70px 70px auto">' +
          '<input data-bind="character.contacts.' + i + '.name" aria-label="Nome do contato" value="' + U.esc(ct.name) + '" placeholder="Contato">' +
          '<input type="number" min="0" max="12" aria-label="Conexão do contato" data-bind="character.contacts.' + i + '.connection" value="' + ct.connection + '" title="Conexão">' +
          '<input type="number" min="0" max="12" aria-label="Lealdade do contato" data-bind="character.contacts.' + i + '.loyalty" value="' + ct.loyalty + '" title="Lealdade">' +
          '<button class="btn square sm danger" data-act="contact-del" data-i="' + i + '">×</button>' +
        "</div>").join("");

      const knowledge = (c.knowledge || []).map((kn, i) =>
        '<div class="attr-edit-row" style="grid-template-columns:minmax(0,1fr) 64px 110px auto">' +
          '<input data-bind="character.knowledge.' + i + '.name" aria-label="Nome do conhecimento" value="' + U.esc(kn.name) + '" placeholder="Conhecimento">' +
          '<input type="number" min="0" max="12" aria-label="Rating do conhecimento" data-bind="character.knowledge.' + i + '.rating" value="' + kn.rating + '" title="Rating">' +
          '<select aria-label="Tipo de conhecimento" data-bind="character.knowledge.' + i + '.type"><option value="knowledge"' + (kn.type !== "language" ? " selected" : "") + ">Conhecimento</option>" +
            '<option value="language"' + (kn.type === "language" ? " selected" : "") + ">Idioma</option></select>" +
          '<button class="btn square sm danger" data-act="knowledge-del" data-i="' + i + '">×</button>' +
        "</div>").join("");

      return stepHeader("Contatos & revisão", "Contatos usam Carisma × 6 pontos (Conexão + Lealdade). Conhecimentos usam Lógica como pool (p. 68).") +
        pointCards(k) +
        '<div class="grid-2">' +
          '<div><h4 class="small neon">Contatos <span class="dim">(' + k.contactSpent + "/" + k.contactPool + ")</span></h4>" +
            '<div class="stack gap-8">' + (contacts || '<p class="dim small">Sem contatos.</p>') + "</div>" +
            '<button class="btn sm ghost mt-8" data-act="contact-add">+ Contato</button></div>' +
          '<div><h4 class="small magenta">Conhecimentos <span class="dim">(' + k.knowledgeSpent + "/" + k.knowledgePool + ")</span></h4>" +
            '<div class="stack gap-8">' + (knowledge || '<p class="dim small">Sem conhecimentos.</p>') + "</div>" +
            '<button class="btn sm ghost mt-8" data-act="knowledge-add">+ Conhecimento</button></div>' +
        "</div>" +
        '<div class="greca mt-16"></div>' +
        '<h4 class="small gold">Validação</h4>' + validationHtml();
    }
  };

  function renderWizard(container) {
    const c = Store.state.character;
    const k = Calc.calc();
    let step = U.clamp(Store.state.ui.wizardStep || 0, 0, STEPS.length - 1);
    wizard.step = step;

    const rail = STEPS.map((name, i) =>
      '<li class="wizard-step ' + (i === step ? "active" : i < step ? "done" : "") +
        '" data-step="' + i + '"><span class="num">' + String(i + 1).padStart(2, "0") + "</span>" + U.esc(name) + "</li>"
    ).join("");

    container.innerHTML =
      '<div class="section-title"><h2>Assistente de criação</h2><span class="line"></span>' +
        '<button class="btn sm ghost" data-act="wiz-close">Fechar</button></div>' +
      '<div class="wizard">' +
        '<aside class="wizard-rail"><ul class="wizard-steps">' + rail + "</ul>" +
          '<div class="greca mt-8"></div>' +
          '<p class="tiny dim" style="padding:8px 9px 0">Passo ' + (step + 1) + " de " + STEPS.length + ". Tudo é salvo automaticamente no navegador.</p>" +
        "</aside>" +
        '<section class="panel wizard-body" id="wizardBody">' +
          stepBody[step](c, k) +
          '<div class="wizard-nav">' +
            '<button class="btn ghost" data-act="wiz-prev"' + (step === 0 ? " disabled" : "") + ">← Anterior</button>" +
            '<div class="row gap-8">' +
              (step < STEPS.length - 1 ?
                '<button class="btn primary" data-act="wiz-next">Próximo →</button>' :
                '<button class="btn primary" data-act="wiz-finish">Concluir ficha</button>') +
            "</div>" +
          "</div>" +
        "</section>" +
      "</div>";

    const body = container.querySelector("#wizardBody");

    body.addEventListener("click", (e) => {
      const stepEl = e.target.closest("[data-step]");
      if (stepEl) {
        Store.state.ui.wizardStep = Number(stepEl.dataset.step);
        SR.App.refresh();
        return;
      }
      const btn = e.target.closest("[data-act]");
      if (!btn) return;
      const act = btn.dataset.act;

      if (act === "wiz-close") { closeWizard(); return; }
      if (act === "wiz-prev") { Store.state.ui.wizardStep = Math.max(0, step - 1); SR.App.refresh(); return; }
      if (act === "wiz-next") { Store.state.ui.wizardStep = Math.min(STEPS.length - 1, step + 1); SR.Store.save(); SR.App.refresh(); return; }
      if (act === "wiz-finish") {
        const v = Calc.validation();
        if (v.errors.length) {
          SR.UI.toast("Ficha incompleta", v.errors.length + " erro(s). Veja a validação no passo 9.", "danger");
          Store.state.ui.wizardStep = STEPS.length - 1;
          SR.App.refresh();
          return;
        }
        c.created = true;
        closeWizard();
        SR.UI.toast("Calavera pronta", "Ficha salva. Bom run.", "ok");
        return;
      }
      if (act === "auto-prio") {
        c.priorities = { metatype: "D", attributes: "C", skills: "A", magic: "E", resources: "B" };
        SR.Store.save(); SR.App.refresh(); return;
      }
      if (act === "edge-inc") {
        const meta = Calc.metatypeInfo();
        if (c.attributes.edge < (meta.maxima.edge || 6) && (k.adjustSpent < k.adjustPool)) {
          c.attributes.edge++;
          c.adjustments.edge = (c.adjustments.edge || 0) + 1;
          SR.Store.save(); SR.App.refresh();
        }
        return;
      }
      if (act === "edge-dec") {
        if (c.attributes.edge > 1 && (c.adjustments.edge || 0) > 0) {
          c.attributes.edge--;
          c.adjustments.edge--;
          SR.Store.save(); SR.App.refresh();
        }
        return;
      }
      if (act === "attr-inc" || act === "attr-dec") {
        const key = btn.dataset.key;
        const meta = Calc.metatypeInfo();
        const max = meta.maxima[key] || 6;
        if (act === "attr-inc" && c.attributes[key] < max) c.attributes[key]++;
        if (act === "attr-dec" && c.attributes[key] > 1) c.attributes[key]--;
        SR.Store.save(); SR.App.refresh(); return;
      }
      if (act === "own-inc") {
        const id = btn.dataset.id;
        const own = c.owned.find((o) => o.id === id);
        if (own) own.qty = (own.qty || 1) + 1;
        else c.owned.push({ id, qty: 1 });
        SR.Store.save(); SR.App.refresh(); return;
      }
      if (act === "own-dec") {
        const id = btn.dataset.id;
        const own = c.owned.find((o) => o.id === id);
        if (own) {
          own.qty = (own.qty || 1) - 1;
          if (own.qty <= 0) c.owned = c.owned.filter((o) => o.id !== id);
        }
        SR.Store.save(); SR.App.refresh(); return;
      }
      if (act === "karma-conv") {
        if (k.karmaTotal > 0 && U.num(c.karmaNuyen) < 10) {
          c.karmaNuyen = U.num(c.karmaNuyen) + 1;
          SR.Store.save(); SR.App.refresh();
        } else {
          SR.UI.toast("Karma", "Sem Karma suficiente ou limite de 10 atingido.", "gold");
        }
        return;
      }
      if (act === "karma-unconv") {
        if (U.num(c.karmaNuyen) > 0) { c.karmaNuyen--; SR.Store.save(); SR.App.refresh(); }
        return;
      }
      if (act === "contact-add") {
        c.contacts.push({ id: U.uid("ct"), name: "Novo contato", connection: 1, loyalty: 1, notes: "" });
        SR.Store.save(); SR.App.refresh(); return;
      }
      if (act === "contact-del") {
        c.contacts.splice(Number(btn.dataset.i), 1);
        SR.Store.save(); SR.App.refresh(); return;
      }
      if (act === "knowledge-add") {
        c.knowledge.push({ id: U.uid("kn"), name: "Novo conhecimento", rating: 1, type: "knowledge" });
        SR.Store.save(); SR.App.refresh(); return;
      }
      if (act === "knowledge-del") {
        c.knowledge.splice(Number(btn.dataset.i), 1);
        SR.Store.save(); SR.App.refresh(); return;
      }
    });

    body.addEventListener("input", (e) => {
      const el = e.target;
      if (el.matches("input[type=text], input:not([type]), textarea")) {
        if (el.dataset.bind) {
          setPath(Store.state, el.dataset.bind, el.value);
          SR.Store.save();
        }
      }
    });

    body.addEventListener("change", (e) => {
      const el = e.target;

      if (el.dataset.prio) {
        const key = el.dataset.prio;
        c.priorities[key] = el.value;
        if (key === "metatype") {
          const allowed = D.PRIORITIES[el.value].metaOptions;
          if (!allowed.includes(c.metatype)) c.metatype = allowed[0];
        }
        SR.Store.save(); SR.App.refresh(); return;
      }

      if (el.dataset.attr) {
        const key = el.dataset.attr;
        const meta = Calc.metatypeInfo();
        c.attributes[key] = U.clamp(el.value, 1, meta.maxima[key] || 6);
        SR.Store.save(); SR.App.refresh(); return;
      }

      if (el.dataset.skill) {
        c.skills[el.dataset.skill] = U.clamp(el.value, 0, 6);
        SR.Store.save(); SR.App.refresh(); return;
      }

      if (el.dataset.spec !== undefined) {
        const id = el.dataset.spec;
        const val = el.value.trim();
        c.specializations = c.specializations || {};
        if (val) c.specializations[id] = val;
        else delete c.specializations[id];
        SR.Store.save(); return;
      }

      if (el.dataset.qual) {
        const id = el.dataset.qual;
        if (el.checked) {
          if (!c.qualities.find((q) => q.id === id)) c.qualities.push({ id, level: 1 });
        } else {
          c.qualities = c.qualities.filter((q) => q.id !== id);
        }
        SR.Store.save(); SR.App.refresh(); return;
      }

      if (el.dataset.qlevel) {
        const q = c.qualities.find((x) => x.id === el.dataset.qlevel);
        if (q) q.level = Number(el.value);
        SR.Store.save(); SR.App.refresh(); return;
      }

      if (el.dataset.bind) {
        const path = el.dataset.bind;
        let value = el.type === "number" ? U.num(el.value) : el.value;
        if (el.matches("select") && el.dataset.bind.indexOf(".type") >= 0) value = el.value;
        setPath(Store.state, path, value);
        SR.Store.save();
        if (el.dataset.refresh) { SR.Store.save(); SR.App.refresh(); }
      }
    });
  }

  function closeWizard() {
    Store.state.ui.wizardOpen = false;
    SR.Store.save();
    SR.App.go("ficha");
  }

  window.SR.Views.ficha = {
    render(container) {
      if (Store.state.ui.wizardOpen) renderWizard(container);
      else renderSheet(container);
    }
  };
})();
