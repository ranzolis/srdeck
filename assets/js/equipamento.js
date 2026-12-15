/* ============================================================
   Equipamento — armas, munição, armadura, gear e veículo
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;
  const Store = window.SR.Store;
  const C = window.SR.Comp;

  function weaponModes(w) {
    if (!w.modes || !w.modes.length) return "";
    return '<div class="stack gap-8 mt-8">' + w.modes.map((m) =>
      '<div class="mode-row"><div><strong class="small">' + U.esc(m.name) + "</strong>" +
      '<div class="tiny dim">AR ' + U.esc(m.ar) + " · DV " + U.esc(m.dv) + "</div></div>" +
      '<button class="btn xs" data-weapon="' + U.esc(w.name) + '" data-mode="' + U.esc(m.name) +
      '" data-pool="' + m.pool + '" data-dv="' + U.esc(m.dv) + '" data-ar="' + U.esc(m.ar) + '">Rolar</button></div>'
    ).join("") + "</div>";
  }

  const Equipamento = {
    render(container) {
      const p = Store.state.play;
      const k = SR.Calc.calc();
      const weapons = D.weapons.map((w) => C.itemCard(
        w.name,
        '<span class="badge major">' + U.esc(w.type) + "</span> " +
        '<span class="badge gold">pool ' + w.pool + "</span> " +
        '<span class="badge attack">DV ' + U.esc(w.dv) + "</span> " +
        '<span class="badge">AR ' + U.esc(w.ar) + "</span> " +
        (w.mode !== "—" ? '<span class="badge minor">' + U.esc(w.mode) + "</span> " : "") +
        (w.ammo !== "—" ? '<span class="badge">' + U.esc(w.ammo) + "</span>" : ""),
        w.desc,
        w.page,
        '<div class="metric-list mt-8">' +
          C.metric("Acessórios", U.esc(w.accessories)) +
          C.metric("Sem fio", U.esc(w.wireless)) +
        "</div>" +
        (w.name.indexOf("Fichetti") === 0 ?
          '<div class="btn-row mt-8"><button class="btn sm primary" data-weapon="Fichetti Security 600" data-mode="SA" data-pool="6" data-dv="2P" data-ar="11/10/7/–/–">Atacar (SA)</button></div>' : "") +
        weaponModes(w)
      )).join("");

      const armor = D.armor.map((a) => C.itemCard(
        a.name,
        '<span class="badge neon">+' + a.rating + " armadura</span> " +
        '<span class="badge dim">social ' + a.social + "</span>",
        a.desc,
        a.page
      )).join("");

      const gear = D.gear.map((g) => C.itemCard(
        g.name,
        '<span class="badge gold">×' + g.qty + "</span>",
        g.desc,
        g.page
      )).join("");

      const v = D.vehicle;

      container.innerHTML =
        '<div class="section-title"><h2>Equipamento</h2><span class="line"></span></div>' +

        '<section class="panel accent-magenta mb-16">' +
          '<div class="panel-head"><div><div class="panel-kicker">Armas</div>' +
          '<h2 class="panel-title"><span class="dot magenta"></span>Ataques</h2></div>' +
          '<span class="badge gold">' + U.money(D.identity.nuyen) + "</span></div>" +
          '<div class="stack gap-8">' + weapons + "</div>" +
        "</section>" +

        '<div class="grid-2 mb-16">' +
          '<section class="panel accent-gold">' +
            '<div class="panel-head"><div><div class="panel-kicker">Fichetti Security 600</div>' +
            '<h2 class="panel-title"><span class="dot gold"></span>Munição</h2></div>' +
            '<span class="badge ' + (p.ammo === 0 ? "illegal" : "gold") + '">' + p.ammo + " / 30</span></div>" +
            '<div class="ammo-track">' + Array.from({ length: 30 }, (_, i) =>
              '<span class="ammo-pip' + (i < p.ammo ? " on" : "") + '"></span>').join("") + "</div>" +
            '<div class="row wrap between gap-8 mt-16">' +
              '<div class="row gap-4">' +
                '<button class="btn sm" data-ammo="-1">−1</button>' +
                '<button class="btn sm" data-ammo="+1">+1</button>' +
                '<button class="btn sm primary" data-ammo="fire">Atirar</button>' +
              "</div>" +
              '<button class="btn sm" data-ammo="reload">Recarregar</button>' +
            "</div>" +
            '<div class="metric-list mt-8">' +
              C.metric("Carregadores extras", p.spareMags + " × 30", p.spareMags ? "gold" : "danger") +
              C.metric("Modo", "SA (semiautomático)") +
              C.metric("Dano", "2P · AR 11/10/7") +
            "</div>" +
            '<p class="tiny dim mt-8 mb-0">Recarregar consome um carregador extra. O contador é só uma ajuda de mesa; confirme com o GM.</p>' +
          "</section>" +

          '<section class="panel accent-neon">' +
            '<div class="panel-head"><div><div class="panel-kicker">Proteção</div>' +
            '<h2 class="panel-title"><span class="dot"></span>Armadura</h2></div>' +
            '<span class="badge neon">DR 6</span></div>' +
            '<div class="stack gap-8">' + armor + "</div>" +
            '<div class="metric-list mt-8">' +
              C.metric("Defense Rating físico", "6", "neon") +
              C.metric("BOD + armadura", "2 + 4") +
              C.metric("Chameleon suit", "Edge em Furtividade") +
            "</div>" +
          "</section>" +
        "</div>" +

        '<section class="panel mb-16">' +
          '<div class="panel-head"><div><div class="panel-kicker">Mochila</div>' +
          '<h2 class="panel-title"><span class="dot"></span>Gear</h2></div>' +
          '<span class="badge">' + D.gear.length + " itens</span></div>" +
          '<div class="stack gap-8">' + gear + "</div>" +
        "</section>" +

        '<section class="panel accent-gold">' +
          '<div class="panel-head"><div><div class="panel-kicker">Garagem</div>' +
          '<h2 class="panel-title"><span class="dot gold"></span>' + U.esc(v.name) + "</h2></div>" +
          '<span class="badge">' + U.esc(v.type) + "</span></div>" +
          '<div class="grid-3">' +
            '<div><div class="panel-kicker">Handling</div><div class="asdf-val">' + U.esc(v.handling) + '</div></div>' +
            '<div><div class="panel-kicker">Aceleração</div><div class="asdf-val">' + U.esc(v.acc) + '</div></div>' +
            '<div><div class="panel-kicker">Velocidade máx.</div><div class="asdf-val">' + U.esc(v.speed) + '</div></div>' +
          "</div>" +
          '<div class="greca mt-16"></div>' +
          '<div class="metric-list mt-8">' +
            C.metric("Pilot", v.pilot) +
            C.metric("Sensor", v.sensor) +
            C.metric("Body", v.body) +
            C.metric("Armor", v.armor) +
            C.metric("Defense Rating", v.dr) +
            C.metric("Lugares", v.seats) +
            C.metric("Intervalo", v.interval) +
          "</div>" +
          '<p class="small muted mt-8">' + U.esc(v.desc) + "</p>" +
          '<p class="tiny dim">' + U.esc(v.notes) + " · " + C.pageTag(v.page) + "</p>" +
          '<div class="btn-row mt-8">' +
            v.skills.map((s) => '<button class="btn sm" data-vehicle="' + U.esc(s.name) + '" data-pool="' + s.pool + '">' +
              U.esc(s.name) + " · " + s.pool + "D6</button>").join("") +
          "</div>" +
        "</section>";

      /* ---- rolagens de arma ---- */
      container.querySelectorAll("[data-weapon]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const name = btn.dataset.weapon;
          const mode = btn.dataset.mode || "";
          SR.Roll.open({
            title: name + (mode ? " · " + mode : ""),
            subtitle: "Ataque · DV " + (btn.dataset.dv || "—") + " · AR " + (btn.dataset.ar || "—"),
            parts: [{ label: "Firearms + AGI", value: Number(btn.dataset.pool) || 6 }],
            penalty: SR.Calc.calc().conditionPenalty,
            note: "Modificadores de tiro (mira, rajada, chamada) e Edge ficam no modal.",
            page: "p. 252"
          });
        });
      });

      /* ---- munição ---- */
      container.querySelectorAll("[data-ammo]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const act = btn.dataset.ammo;
          const play = Store.state.play;
          if (act === "fire" || act === "-1") play.ammo = Math.max(0, U.num(play.ammo) - 1);
          else if (act === "+1") play.ammo = Math.min(30, U.num(play.ammo) + 1);
          else if (act === "reload") {
            if (play.spareMags > 0 && play.ammo < 30) {
              play.ammo = 30;
              play.spareMags -= 1;
              SR.UI.toast("Recarregado", "Carregador cheio. Restam " + play.spareMags + " extras.", "gold");
            } else {
              SR.UI.toast("Sem carregador", "Não há carregador extra disponível.", "danger");
            }
          }
          Store.save();
          SR.App.refresh();
        });
      });

      /* ---- veículo ---- */
      container.querySelectorAll("[data-vehicle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          SR.Roll.open({
            title: "Suzuki Mirage · " + btn.dataset.vehicle,
            subtitle: "Teste de veículo",
            parts: [{ label: btn.dataset.vehicle, value: Number(btn.dataset.pool) }],
            penalty: SR.Calc.calc().conditionPenalty,
            page: "p. 295"
          });
        });
      });
    }
  };

  window.SR.Views = window.SR.Views || {};
  window.SR.Views.equipamento = Equipamento;
})();
