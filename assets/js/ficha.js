/* ============================================================
   Ficha fixa de Calavera — atributos, perícias, qualidades,
   implantes, conhecimento, contatos, estilo de vida e SIN.
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;
  const C = window.SR.Comp;

  const Ficha = {
    render(container) {
      const id = D.identity;

      const attrTiles = D.attributes.map((a) =>
        '<div class="attr-tile" title="' + U.esc(a.desc) + '">' +
          '<div class="attr-name">' + U.esc(a.short) + "</div>" +
          '<div class="attr-val' + (a.rating >= 5 ? " high" : a.rating <= 1 ? " low" : "") + '">' + a.rating + "</div>" +
          '<div class="tiny dim">pool ' + U.esc(a.pool) + "</div>" +
        "</div>"
      ).join("");

      const attrDesc = D.attributes.map((a) =>
        '<div class="desc-row"><div class="dr-head"><strong>' + U.esc(a.name) + "</strong>" +
        C.pageTag(a.page) + "</div>" +
        '<p class="tiny muted mb-0">' + U.esc(a.desc) + "</p></div>"
      ).join("");

      const derived = D.derived.map((d) =>
        '<div class="list-item"><div class="li-main"><strong>' + U.esc(d.name) + "</strong>" +
        '<span class="li-sub">' + U.esc(d.desc) + "</span></div>" +
        '<span class="li-val neon">' + U.esc(d.value) + "</span></div>"
      ).join("");

      const skills = D.skillGroups.map((s) => C.itemCard(
        s.name,
        '<span class="badge minor">' + U.esc(s.attr) + "</span> " +
        '<span class="badge">Rating ' + s.rating + "</span> " +
        '<span class="badge gold">Pool ' + s.pool + "</span>" +
        (s.spec && s.spec !== "—" ? ' <span class="tiny dim">' + U.esc(s.spec) + "</span>" : ""),
        s.desc,
        s.page
      )).join("");

      const untrained = D.untrained.map((s) =>
        '<div class="list-item"><div class="li-main"><strong>' + U.esc(s.name) + "</strong>" +
        '<span class="li-sub">' + U.esc(s.desc) + "</span></div>" +
        '<span class="li-val">' + s.pool + "D6</span></div>"
      ).join("");

      const qualities = D.qualities.map((q) => C.itemCard(
        q.name,
        '<span class="badge legal">' + U.esc(q.type) + "</span> " +
        '<span class="badge gold">' + q.cost + " Karma</span>",
        q.desc,
        q.page
      )).join("");

      const augs = D.augmentations.map((a) => C.itemCard(
        a.name,
        '<span class="badge neon">Rating ' + U.esc(a.rating) + "</span> " +
        '<span class="badge">Essência ' + a.essence.toFixed(2) + "</span> " +
        '<span class="tiny dim">' + U.esc(a.detail) + "</span>",
        a.desc,
        a.page
      )).join("");

      const knowledge = D.knowledge.map((k) =>
        '<div class="list-item"><div class="li-main"><strong>' + U.esc(k.name) + "</strong>" +
        '<span class="li-sub">' + U.esc(k.desc) + "</span></div>" +
        '<span class="row gap-4"><span class="badge dim">' + U.esc(k.type) + "</span>" +
        C.pageTag(k.page) + "</span></div>"
      ).join("");

      const contacts = D.contacts.map((c) => C.itemCard(
        c.name,
        '<span class="badge minor">' + U.esc(c.type) + "</span> " +
        '<span class="badge gold">C' + c.connection + " / L" + c.loyalty + "</span>",
        c.desc,
        "p. 50–52"
      )).join("");

      container.innerHTML =
        '<div class="section-title"><h2>Ficha</h2><span class="line"></span></div>' +

        '<section class="panel accent-neon mb-16">' +
          '<div class="identity">' +
            '<div class="identity-avatar"><svg aria-hidden="true"><use href="#i-skull"></use></svg></div>' +
            '<div class="grow"><h2>' + U.esc(id.alias) + '</h2>' +
              '<div class="handle">' + U.esc(id.metatype) + " · " + U.esc(id.magic) + " · " + U.esc(id.sex) + '</div>' +
              '<p class="meta mb-8">' + U.esc(id.concept) + "</p>" +
              '<div class="row wrap gap-4">' +
                '<span class="badge gold">Edge ' + id.edgeMax + "</span>" +
                '<span class="badge neon">Essência ' + id.essence.toFixed(2) + "</span>" +
                '<span class="badge">Karma ' + id.karma + "</span>" +
                '<span class="badge gold">' + U.money(id.nuyen) + "</span>" +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="greca mt-16"></div>' +
          '<div class="grid-3 mt-8">' +
            '<div><div class="panel-kicker">Metatipo</div><p class="small muted mb-0">' + U.esc(id.metatypeDesc) + "</p></div>" +
            '<div><div class="panel-kicker">Essência</div><p class="small muted mb-0">' + U.esc(id.essenceDesc) + "</p></div>" +
            '<div><div class="panel-kicker">Corpo &amp; mente</div><p class="small muted mb-0">172 cm · 77 kg · Heat ' + id.heat + " · Reputação " + id.reputation + "</p></div>" +
          "</div>" +
        "</section>" +

        '<section class="panel accent-magenta mb-16">' +
          '<div class="panel-head"><div><div class="panel-kicker">Atributos</div>' +
          '<h2 class="panel-title"><span class="dot magenta"></span>Rating &amp; pool</h2></div>' +
          '<span class="badge">p. 69</span></div>' +
          '<div class="attr-grid">' + attrTiles + "</div>" +
          '<div class="greca mt-16"></div>' +
          '<div class="desc-list mt-8">' + attrDesc + "</div>" +
        "</section>" +

        '<div class="grid-2 mb-16">' +
          '<section class="panel accent-gold">' +
            '<div class="panel-head"><div><div class="panel-kicker">Derivados</div>' +
            '<h2 class="panel-title"><span class="dot gold"></span>Valores de mesa</h2></div></div>' +
            '<div class="list-clean">' + derived +
              '<div class="list-item"><div class="li-main"><strong>Movimento em terra</strong>' +
                '<span class="li-sub">Caminhada / corrida / salto, conforme a ficha.</span></div>' +
                '<span class="li-val neon">' + U.esc(D.combat.movement.ground) + "</span></div>" +
              '<div class="list-item"><div class="li-main"><strong>Movimento na água</strong>' +
                '<span class="li-sub">Natação e deslocamento aquático.</span></div>' +
                '<span class="li-val neon">' + U.esc(D.combat.movement.water) + "</span></div>" +
              '<div class="list-item"><div class="li-main"><strong>Ações menores</strong>' +
                '<span class="li-sub">Inclui o bônus do Wired Reflexes 1.</span></div>' +
                '<span class="li-val neon">3 físicas · 6 Matrix</span></div>' +
            "</div>" +
          "</section>" +

          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Qualidades</div>' +
            '<h2 class="panel-title"><span class="dot"></span>Vantagens</h2></div>' +
            '<span class="badge gold">13 Karma</span></div>' +
            '<div class="stack gap-8">' + qualities + "</div>" +
          "</section>" +
        "</div>" +

        '<section class="panel mb-16">' +
          '<div class="panel-head"><div><div class="panel-kicker">Perícias treinadas</div>' +
          '<h2 class="panel-title"><span class="dot"></span>Grupos &amp; especializações</h2></div>' +
          '<span class="badge neon">Cracking 6</span></div>' +
          '<div class="stack gap-8">' + skills + "</div>" +
          '<div class="greca mt-16"></div>' +
          '<div class="panel-kicker mt-8">Sem treino</div>' +
          '<div class="list-clean mt-8">' + untrained + "</div>" +
        "</section>" +

        '<section class="panel accent-neon mb-16">' +
          '<div class="panel-head"><div><div class="panel-kicker">Ciberware</div>' +
          '<h2 class="panel-title"><span class="dot"></span>Implantes</h2></div>' +
          '<span class="badge neon">Essência 1,80</span></div>' +
          '<div class="stack gap-8">' + augs + "</div>" +
        "</section>" +

        '<div class="grid-2 mb-16">' +
          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Conhecimento</div>' +
            '<h2 class="panel-title"><span class="dot gold"></span>Idiomas &amp; saberes</h2></div>' +
            '<span class="badge">p. 97–99</span></div>' +
            '<div class="list-clean">' + knowledge + "</div>" +
          "</section>" +

          '<section class="panel">' +
            '<div class="panel-head"><div><div class="panel-kicker">Rede</div>' +
            '<h2 class="panel-title"><span class="dot"></span>Contatos</h2></div>' +
            '<span class="badge">C3 / L3</span></div>' +
            '<div class="stack gap-8">' + contacts + "</div>" +
          "</section>" +
        "</div>" +

        '<div class="grid-2">' +
          '<section class="panel accent-magenta">' +
            '<div class="panel-head"><div><div class="panel-kicker">Vida civil</div>' +
            '<h2 class="panel-title"><span class="dot magenta"></span>Estilo de vida</h2></div></div>' +
            C.itemCard(D.lifestyle.name, '<span class="badge gold">' + U.esc(D.lifestyle.cost) + "</span> " +
              '<span class="badge">' + D.lifestyle.months + " mês pago</span>", D.lifestyle.desc, D.lifestyle.page) +
          "</section>" +

          '<section class="panel accent-gold">' +
            '<div class="panel-head"><div><div class="panel-kicker">Identidade falsa</div>' +
            '<h2 class="panel-title"><span class="dot gold"></span>SIN &amp; licenças</h2></div></div>' +
            C.itemCard(D.sin.name, '<span class="badge gold">Rating ' + D.sin.rating + "</span> " +
              '<span class="badge">' + D.sin.licenses + " licenças</span>", D.sin.desc, D.sin.page) +
          "</section>" +
        "</div>";
    }
  };

  window.SR.Views = window.SR.Views || {};
  window.SR.Views.ficha = Ficha;
})();
