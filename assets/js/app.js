/* ============================================================
   Aplicação — roteamento, header, configurações, persistência
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;
  const Store = window.SR.Store;

  const TABS = ["painel", "ficha", "matrix", "equipamento", "regras"];
  const TAB_LABEL = {
    painel: "Painel", ficha: "Ficha", matrix: "Matrix",
    equipamento: "Equipamento", regras: "Regras"
  };
  const MODE_LABEL = { ar: "AR", vr: "VR FRIO", hotsim: "VR HOT" };

  let deferredPrompt = null;

  const App = {
    init() {
      Store.load();
      if (!TABS.includes(Store.state.ui.tab)) Store.state.ui.tab = "painel";
      document.body.classList.toggle("reduced-neon", !!Store.state.ui.reducedNeon);

      window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        deferredPrompt = e;
      });

      document.querySelectorAll(".tab").forEach((btn) => {
        btn.addEventListener("click", () => App.go(btn.dataset.tab));
      });

      const settings = document.getElementById("btnSettings");
      if (settings) settings.addEventListener("click", () => App.openSettings());

      App.render();
      App.updateHeader();
      App.syncHeaderHeight();
      window.addEventListener("resize", U.debounce(App.syncHeaderHeight, 120));
      App.registerSW();
    },

    syncHeaderHeight() {
      const bar = document.querySelector(".topbar");
      if (!bar) return;
      document.documentElement.style.setProperty("--header-h", Math.ceil(bar.getBoundingClientRect().height) + "px");
    },

    go(tab) {
      if (!TABS.includes(tab)) tab = "painel";
      Store.state.ui.tab = tab;
      Store.save();
      App.render();
      App.updateHeader();
      window.scrollTo({ top: 0, behavior: "smooth" });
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
      const k = SR.Calc.calc();
      const p = Store.state.play;
      const maxEdge = k.edgeMax;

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
      if (modeEl) modeEl.textContent = MODE_LABEL[k.modeKey] || "VR HOT";
      const initEl = document.getElementById("hdr-init");
      if (initEl) initEl.textContent = k.mode.init;

      const saveEl = document.getElementById("save-state");
      if (saveEl) {
        saveEl.textContent = "salvo " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
      }
    },

    openSettings() {
      const ui = Store.state.ui;
      const k = SR.Calc.calc();
      const sw = ("serviceWorker" in navigator) && navigator.serviceWorker.controller;

      const modal = SR.UI.modal(
        '<div class="modal-head"><div><div class="panel-kicker">Configurações</div>' +
        '<h3>Calavera Deck</h3></div>' +
        '<button class="modal-close" data-close aria-label="Fechar">×</button></div>' +

        '<div class="settings-block">' +
          '<div class="row between gap-12">' +
            '<div><strong>Neon reduzido</strong><p class="tiny dim mb-0">Menos brilho e animações para mesa com pouca luz.</p></div>' +
            '<label class="switch"><input type="checkbox" id="setNeon"' + (ui.reducedNeon ? " checked" : "") + ' aria-label="Neon reduzido"><span class="slider"></span></label>' +
          "</div>" +
        "</div>" +

        '<div class="settings-block">' +
          '<div class="row between gap-12">' +
            '<div><strong>Ruído de Matrix</strong><p class="tiny dim mb-0">Penalidade aplicada nas ações de Matrix.</p></div>' +
            '<div class="row gap-4">' +
              '<button class="btn square sm" data-noise="-1">−</button>' +
              '<span class="mono" id="noiseVal">' + Store.state.play.noise + "</span>" +
              '<button class="btn square sm" data-noise="+1">+</button>' +
            "</div>" +
          "</div>" +
        "</div>" +

        '<div class="settings-block">' +
          '<div class="row between gap-12">' +
            '<div><strong>Instalar como app</strong><p class="tiny dim mb-0">Adiciona à tela inicial e funciona offline.</p></div>' +
            '<button class="btn sm primary" id="setInstall"' + (deferredPrompt ? "" : " disabled") + ">" +
              (deferredPrompt ? "Instalar" : sw ? "Instalado" : "Indisponível") + "</button>" +
          "</div>" +
        "</div>" +

        '<div class="settings-block">' +
          '<div class="panel-kicker mb-8">Sessão atual</div>' +
          '<div class="metric-list">' +
            '<div class="metric"><span class="m-label">Físico</span><span class="m-value danger">' + Store.state.play.physical + " / " + D.conditions.physical + "</span></div>" +
            '<div class="metric"><span class="m-label">Stun</span><span class="m-value gold">' + Store.state.play.stun + " / " + D.conditions.stun + "</span></div>" +
            '<div class="metric"><span class="m-label">Matrix</span><span class="m-value neon">' + Store.state.play.matrix + " / " + D.conditions.matrix + "</span></div>" +
            '<div class="metric"><span class="m-label">OS</span><span class="m-value">' + Store.state.play.os + " / 40</span></div>" +
            '<div class="metric"><span class="m-label">Persona</span><span class="m-value">A ' + k.persona.attack + " · S " + k.persona.sleaze + " · DP " + k.persona.dp + " · F " + k.persona.firewall + "</span></div>" +
          "</div>" +
          '<div class="btn-row mt-8"><button class="btn sm" id="setRestoreBody">Zerar dano</button>' +
          '<button class="btn sm" id="setRestoreSession">Zerar OS e Edge</button></div>' +
        "</div>" +

        '<div class="settings-block">' +
          '<div class="panel-kicker mb-8">Backup</div>' +
          '<p class="tiny dim">A sessão fica no localStorage deste navegador. Exporte um JSON para backup ou levar a outro dispositivo.</p>' +
          '<div class="btn-row">' +
            '<button class="btn sm primary" id="setExport">Exportar JSON</button>' +
            '<button class="btn sm" id="setImport">Importar JSON</button>' +
            '<button class="btn sm danger" id="setReset">Resetar tudo</button>' +
          "</div>" +
          '<input type="file" id="setFile" accept="application/json,.json" class="hidden">' +
        "</div>" +

        '<div class="settings-block">' +
          '<div class="panel-kicker mb-8">Sobre</div>' +
          '<p class="tiny dim">App de mesa não oficial para Shadowrun, Sixth World, baseado na ficha de Calavera. Textos são resumos próprios em pt-BR; páginas apontam para o livro básico. Shadowrun é marca da Catalyst Game Labs / Topps.</p>' +
        "</div>"
      );
      if (!modal) return;

      const neon = modal.querySelector("#setNeon");
      neon.addEventListener("change", () => {
        Store.state.ui.reducedNeon = neon.checked;
        document.body.classList.toggle("reduced-neon", neon.checked);
        Store.save();
      });

      modal.querySelectorAll("[data-noise]").forEach((btn) => {
        btn.addEventListener("click", () => {
          Store.state.play.noise = U.clamp(Store.state.play.noise + Number(btn.dataset.noise), 0, 20);
          Store.save();
          modal.querySelector("#noiseVal").textContent = Store.state.play.noise;
        });
      });

      const install = modal.querySelector("#setInstall");
      if (install) install.addEventListener("click", async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === "accepted") {
          SR.UI.toast("Instalado", "Calavera Deck adicionado à tela inicial.");
        }
        deferredPrompt = null;
        SR.UI.close();
        App.refresh();
      });

      modal.querySelector("#setRestoreBody").addEventListener("click", () => {
        Store.state.play.physical = 0;
        Store.state.play.stun = 0;
        Store.state.play.matrix = 0;
        Store.save();
        SR.UI.close();
        App.refresh();
        SR.UI.toast("Descanso", "Monitores de dano zerados.", "neon");
      });

      modal.querySelector("#setRestoreSession").addEventListener("click", () => {
        Store.state.play.os = 0;
        Store.state.play.osLog = [];
        Store.state.play.edge = D.identity.edgeMax;
        Store.state.play.noise = 0;
        Store.save();
        SR.UI.close();
        App.refresh();
        SR.UI.toast("Nova cena", "OS, Edge e ruído restaurados.", "gold");
      });

      modal.querySelector("#setExport").addEventListener("click", () => App.exportState());

      const file = modal.querySelector("#setFile");
      modal.querySelector("#setImport").addEventListener("click", () => file.click());
      file.addEventListener("change", () => {
        const f = file.files && file.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => App.importState(String(reader.result));
        reader.readAsText(f);
      });

      modal.querySelector("#setReset").addEventListener("click", () => {
        SR.UI.confirm(
          "Resetar tudo?",
          "Isso apaga dano, OS, Edge, notas e ajustes salvos neste navegador.",
          () => {
            Store.reset();
            document.body.classList.toggle("reduced-neon", !!Store.state.ui.reducedNeon);
            App.refresh();
            SR.UI.toast("Resetado", "Estado inicial restaurado.", "gold");
          },
          "Resetar"
        );
      });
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
        SR.UI.close();
        App.refresh();
        SR.UI.toast("Importado", "Sessão carregada com sucesso.");
      } catch (e) {
        SR.UI.toast("Falha ao importar", "JSON inválido: " + e.message, "danger");
      }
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

  /* ---------- Overwatch ---------- */
  SR.addOS = function (amount, label) {
    const play = Store.state.play;
    amount = Math.round(U.num(amount));
    if (!amount) return;
    play.os = U.clamp(U.num(play.os) + amount, 0, 99);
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

  SR.App = App;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.init());
  } else {
    App.init();
  }
})();
