/* ============================================================
   Aplicação — roteamento, header, configurações, persistência
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;
  const Calc = window.SR.Calc;
  const Store = window.SR.Store;

  const TABS = ["painel", "deck", "programas", "acoes", "ficha", "referencia", "config"];
  const TAB_LABEL = {
    painel: "Painel", deck: "Deck", programas: "Programas", acoes: "Ações",
    ficha: "Ficha", referencia: "Referência", config: "Config"
  };
  const MODE_LABEL = { ar: "AR", cold: "COLD-SIM", hotsim: "HOT-SIM" };

  let deferredPrompt = null;

  const App = {
    init() {
      Store.load();
      Store.state.ui = Store.state.ui || {};
      if (!TABS.includes(Store.state.ui.tab)) Store.state.ui.tab = "painel";
      if (!Store.state.ui.referenceTab || Store.state.ui.referenceTab === "acoes") Store.state.ui.referenceTab = "regras";
      document.body.classList.toggle("reduced-neon", !!Store.state.ui.reducedNeon);

      window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        deferredPrompt = e;
      });

      document.querySelectorAll(".tab").forEach((btn) => {
        btn.addEventListener("click", () => App.go(btn.dataset.tab));
      });

      App.render();
      App.updateHeader();
      App.registerSW();
    },

    go(tab) {
      if (!TABS.includes(tab)) tab = "painel";
      Store.state.ui.tab = tab;
      Store.save();
      App.render();
      App.updateHeader();
      const view = document.getElementById("view");
      if (view) window.scrollTo({ top: 0, behavior: "smooth" });
    },

    render() {
      const tab = Store.state.ui.tab;
      document.querySelectorAll(".tab").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === tab);
      });

      const view = document.getElementById("view");
      if (!view) return;
      view.innerHTML = '<div class="container" id="viewContainer"></div>';
      const container = view.querySelector("#viewContainer");
      const mod = window.SR.Views && window.SR.Views[tab];
      if (mod && typeof mod.render === "function") {
        try {
          mod.render(container);
        } catch (err) {
          console.error(err);
          container.innerHTML = '<section class="panel"><h2 class="panel-title">Erro ao renderizar</h2>' +
            '<p class="small danger">' + U.esc(err.message) + "</p></section>";
        }
      } else {
        container.innerHTML = '<section class="panel"><h2 class="panel-title">' + U.esc(TAB_LABEL[tab] || tab) + "</h2>" +
          '<p class="muted">Esta seção ainda não foi carregada.</p></section>';
      }
      App.updateHeader();
    },

    refresh() {
      Store.save();
      App.render();
      App.updateHeader();
    },

    updateHeader() {
      const k = Calc.calc();
      const c = Store.state.character;
      const p = Store.state.play;
      const maxEdge = U.num(c.attributes.edge);

      const edgeEl = document.getElementById("hdr-edge");
      if (edgeEl) edgeEl.textContent = U.num(p.edge) + " / " + maxEdge;
      const pips = document.getElementById("hdr-edge-pips");
      if (pips) {
        pips.innerHTML = "";
        for (let i = 0; i < maxEdge; i++) {
          const s = document.createElement("span");
          s.className = "edge-pip" + (i < p.edge ? " on" : "");
          pips.appendChild(s);
        }
      }
      const osEl = document.getElementById("hdr-os");
      if (osEl) {
        osEl.textContent = U.num(p.os) + " / 40";
        osEl.className = "v " + (p.os >= 30 ? "danger" : p.os >= 20 ? "gold" : "neon");
      }
      const modeEl = document.getElementById("hdr-mode");
      if (modeEl) modeEl.textContent = MODE_LABEL[p.mode] || "HOT-SIM";
      const initEl = document.getElementById("hdr-init");
      if (initEl) initEl.textContent = k.initBase + " + " + k.initDice + "D6";

      const badge = document.getElementById("prog-badge");
      if (badge) {
        const n = (Store.state.deck.programIds || []).length;
        badge.textContent = n;
        badge.classList.toggle("hidden", n === 0);
      }
      const saveEl = document.getElementById("save-state");
      if (saveEl) {
        saveEl.textContent = "salvo " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
      }
    },

    exportState() {
      const stamp = new Date().toISOString().slice(0, 10);
      U.download("calavera-" + stamp + ".json", Store.export());
      SR.UI.toast("Exportado", "Arquivo calavera-" + stamp + ".json salvo.");
    },

    importState(text) {
      try {
        Store.import(text);
        document.body.classList.toggle("reduced-neon", !!Store.state.ui.reducedNeon);
        App.refresh();
        SR.UI.toast("Importado", "Ficha carregada com sucesso.");
      } catch (e) {
        SR.UI.toast("Falha ao importar", "JSON inválido: " + e.message, "danger");
      }
    },

    reset() {
      SR.UI.confirm(
        "Resetar tudo?",
        "Isso apaga as alterações salvas neste navegador e recarrega o build de exemplo da Calavera.",
        () => {
          Store.reset();
          document.body.classList.toggle("reduced-neon", !!Store.state.ui.reducedNeon);
          App.refresh();
          SR.UI.toast("Resetado", "Build de exemplo restaurado.", "gold");
        },
        "Resetar"
      );
    },

    registerSW() {
      if (!("serviceWorker" in navigator)) return;
      if (location.protocol !== "http:" && location.protocol !== "https:") return;
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").catch((err) => {
          console.warn("Service worker não registrado:", err);
        });
      });
    }
  };

  /* ---------- Overwatch helpers ---------- */
  SR.addOS = function (amount, label) {
    const play = Store.state.play;
    amount = Math.max(0, Math.round(U.num(amount)));
    if (!amount) return;
    play.os = Math.max(0, U.num(play.os) + amount);
    play.osLog = play.osLog || [];
    play.osLog.push({ amount, label: label || "Ação ilegal", time: Date.now() });
    if (play.osLog.length > 40) play.osLog = play.osLog.slice(-40);
    Store.save();
    App.updateHeader();
    if (play.os >= 40) {
      SR.UI.toast("CONVERGÊNCIA", "OS chegou a 40. O host sabe onde você está.", "danger");
    }
  };

  SR.clearOS = function () {
    Store.state.play.os = 0;
    Store.state.play.osLog = [];
    Store.save();
    App.updateHeader();
  };

  /* ---------- Config view ---------- */
  window.SR.Views = window.SR.Views || {};
  window.SR.Views.config = {
    render(container) {
      const ui = Store.state.ui;
      const k = Calc.calc();
      const sw = ("serviceWorker" in navigator) && navigator.serviceWorker.controller;

      container.innerHTML =
        '<div class="section-title"><h2>Configurações</h2><span class="line"></span></div>' +
        '<div class="grid-2">' +

          '<section class="panel accent-neon">' +
            '<div class="panel-head"><div><div class="panel-kicker">Interface</div>' +
            '<h2 class="panel-title"><span class="dot"></span>Aparência</h2></div></div>' +
            '<div class="row between gap-12">' +
              '<div><strong>Neon reduzido</strong><p class="tiny dim mb-0">Menos brilho e animações para mesa com pouca luz ou enjoo visual.</p></div>' +
              '<label class="switch"><input type="checkbox" id="neonToggle" aria-label="Neon reduzido"' + (ui.reducedNeon ? " checked" : "") + '><span class="slider"></span></label>' +
            "</div>" +
            '<div class="greca mt-16"></div>' +
            '<div class="row between gap-12">' +
              '<div><strong>Instalar como app</strong><p class="tiny dim mb-0">Adiciona à tela inicial e funciona offline via service worker.</p></div>' +
              '<button class="btn sm primary" id="installBtn"' + (deferredPrompt ? "" : " disabled") + ">" +
                (deferredPrompt ? "Instalar" : sw ? "Instalado" : "Indisponível") + "</button>" +
            "</div>" +
            '<p class="tiny dim mt-8">Para instalar, sirva o app por HTTP(S) (GitHub Pages ou servidor local). Abrir o arquivo direto não registra o service worker.</p>' +
          "</section>" +

          '<section class="panel accent-gold">' +
            '<div class="panel-head"><div><div class="panel-kicker">Dados</div>' +
            '<h2 class="panel-title"><span class="dot gold"></span>Backup da ficha</h2></div></div>' +
            '<p class="small muted">A ficha fica no <strong>localStorage</strong> deste navegador. Exporte um JSON para backup ou para levar a outro dispositivo.</p>' +
            '<div class="btn-row">' +
              '<button class="btn sm primary" id="cfgExport">Exportar JSON</button>' +
              '<button class="btn sm" id="cfgImport">Importar JSON</button>' +
              '<button class="btn sm danger" id="cfgReset">Resetar</button>' +
            "</div>" +
            '<input type="file" id="cfgFile" accept="application/json,.json" class="hidden">' +
            '<div class="metric-list mt-8">' +
              '<div class="metric"><span class="m-label">Personagem</span><span class="m-value">' + U.esc(Store.state.character.name) + "</span></div>" +
              '<div class="metric"><span class="m-label">Deck</span><span class="m-value">' + (k.deck ? U.esc(k.deck.name) : "—") + "</span></div>" +
              '<div class="metric"><span class="m-label">Nuyen restante</span><span class="m-value gold">' + U.money(k.nuyenLeft) + "</span></div>" +
              '<div class="metric"><span class="m-label">Ficha criada</span><span class="m-value">' + (Store.state.character.created ? "sim" : "não") + "</span></div>" +
            "</div>" +
          "</section>" +

          '<section class="panel span-2">' +
            '<div class="panel-head"><div><div class="panel-kicker">Conteúdo opcional</div>' +
            '<h2 class="panel-title"><span class="dot magenta"></span>Suplementos &amp; regras da casa</h2></div></div>' +
            '<p class="small muted">O app é baseado no livro básico. Registre aqui ajustes de suplementos ou decisões da mesa; aparece também em <strong>Referência → Opcional</strong>.</p>' +
            '<div class="field"><label for="houseRules">Anotações</label>' +
              '<textarea id="houseRules" rows="4" placeholder="Ex.: usamos o bônus de iniciativa do cyberjack da p. 177; programas de suplemento liberados; Edge máximo 7.">' + U.esc(ui.houseRules || "") + "</textarea>" +
            "</div>" +
          "</section>" +

          '<section class="panel span-2">' +
            '<div class="panel-head"><div><div class="panel-kicker">Regras da mesa</div>' +
            '<h2 class="panel-title"><span class="dot gold"></span>Iniciativa do cyberjack</h2></div>' +
            '<span class="badge gold">+' + k.jackInit + "</span></div>" +
            '<div class="grid-2">' +
              '<div class="field"><label>Fonte do bônus</label>' +
                '<select id="jackInitMode" aria-label="Fonte do bônus de iniciativa do cyberjack">' +
                  '<option value="gear"' + (Store.state.play.jackInitMode !== "matrix" ? " selected" : "") + ">Livro de equipamento (p. 284) — +1/+2/+3</option>" +
                  '<option value="matrix"' + (Store.state.play.jackInitMode === "matrix" ? " selected" : "") + ">Capítulo Matrix (p. 177) — +1/+2</option>" +
                "</select>" +
                '<p class="tiny dim mt-8">As duas tabelas do livro divergem. O padrão usa os valores do capítulo de equipamento (p. 284); troque para o capítulo Matrix (p. 177) se a sua mesa preferir.</p>' +
              "</div>" +
              '<div class="metric-list">' +
                '<div class="metric"><span class="m-label">Cyberjack</span><span class="m-value">' + (k.jack ? "Rating " + k.jack.rating : "—") + "</span></div>" +
                '<div class="metric"><span class="m-label">Bônus aplicado</span><span class="m-value gold">+' + k.jackInit + "</span></div>" +
                '<div class="metric"><span class="m-label">Iniciativa Matrix</span><span class="m-value neon">' + k.initBase + " + " + k.initDice + "D6</span></div>" +
              "</div>" +
            "</div>" +
          "</section>" +

          '<section class="panel span-2">' +
            '<div class="panel-head"><div><div class="panel-kicker">Sobre</div>' +
            '<h2 class="panel-title"><span class="dot magenta"></span>Calavera Deck</h2></div>' +
            '<span class="badge">v1.0</span></div>' +
            '<p class="small muted">Ferramenta de mesa não oficial para <strong>Shadowrun, Sixth World</strong>. Todos os textos são resumos próprios em pt-BR; nomes de regras, programas e equipamentos permanecem em inglês para facilitar a consulta. Referências de página apontam para o livro básico.</p>' +
            '<p class="small muted">Shadowrun e todos os elementos relacionados são marcas da Catalyst Game Labs / Topps. Este app não é afiliado nem endossado. Use apenas na sua mesa.</p>' +
            '<div class="greca mt-16"></div>' +
            '<div class="grid-3 mt-8">' +
              '<div><div class="panel-kicker">Atalhos</div><p class="small muted mb-0">Painel para OS e Edge, Deck para ASDF, Ações para rolar pools.</p></div>' +
              '<div><div class="panel-kicker">Offline</div><p class="small muted mb-0">Após a primeira visita via HTTP(S), o service worker guarda HTML, CSS e JS.</p></div>' +
              '<div><div class="panel-kicker">Hospedagem</div><p class="small muted mb-0">Compatível com GitHub Pages: basta subir a pasta com caminhos relativos.</p></div>' +
            "</div>" +
          "</section>" +

        "</div>";

      const neon = container.querySelector("#neonToggle");
      if (neon) neon.addEventListener("change", () => {
        Store.state.ui.reducedNeon = neon.checked;
        document.body.classList.toggle("reduced-neon", neon.checked);
        Store.save();
        App.updateHeader();
      });

      const jackMode = container.querySelector("#jackInitMode");
      if (jackMode) jackMode.addEventListener("change", () => {
        Store.state.play.jackInitMode = jackMode.value;
        Store.save();
        App.refresh();
      });

      const houseRules = container.querySelector("#houseRules");
      if (houseRules) houseRules.addEventListener("input", () => {
        Store.state.ui.houseRules = houseRules.value;
        Store.save();
      });

      const install = container.querySelector("#installBtn");
      if (install) install.addEventListener("click", async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === "accepted") {
          SR.UI.toast("Instalado", "Calavera Deck adicionado à tela inicial.");
        }
        deferredPrompt = null;
        App.render();
      });

      const exp = container.querySelector("#cfgExport");
      if (exp) exp.addEventListener("click", () => App.exportState());

      const imp = container.querySelector("#cfgImport");
      const file = container.querySelector("#cfgFile");
      if (imp && file) {
        imp.addEventListener("click", () => file.click());
        file.addEventListener("change", () => {
          const f = file.files && file.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => App.importState(String(reader.result));
          reader.readAsText(f);
        });
      }

      const reset = container.querySelector("#cfgReset");
      if (reset) reset.addEventListener("click", () => App.reset());
    }
  };

  /* ---------- boot ---------- */
  SR.App = App;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.init());
  } else {
    App.init();
  }
})();
