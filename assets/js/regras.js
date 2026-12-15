/* ============================================================
   Regras — referência rápida e resumos com páginas do livro
   ============================================================ */
(function () {
  "use strict";
  const U = window.SR.U;
  const D = window.SR.DATA;

  const Regras = {
    render(container) {
      const rules = D.rules.map((r) =>
        '<details class="acc">' +
          '<summary>' + U.esc(r.title) + " · " + U.esc(r.page) + "</summary>" +
          '<div class="acc-body"><ul class="rule-list">' +
            r.items.map((i) => "<li>" + U.esc(i) + "</li>").join("") +
          "</ul></div>" +
        "</details>"
      ).join("");

      container.innerHTML =
        '<div class="section-title"><h2>Regras</h2><span class="line"></span></div>' +

        '<div class="grid-2 mb-16">' +
          '<section class="panel accent-neon">' +
            '<div class="panel-head"><div><div class="panel-kicker">Referência rápida</div>' +
            '<h2 class="panel-title"><span class="dot"></span>Faixas de combate</h2></div>' +
            '<span class="badge">p. 105</span></div>' +
            '<div class="table-wrap"><table class="data">' +
              "<thead><tr><th>Faixa</th><th>Distância</th></tr></thead><tbody>" +
              "<tr><td>Close</td><td>0–3 m</td></tr>" +
              "<tr><td>Near</td><td>4–50 m</td></tr>" +
              "<tr><td>Medium</td><td>51–250 m</td></tr>" +
              "<tr><td>Far</td><td>251–500 m</td></tr>" +
              "<tr><td>Extreme</td><td>501+ m</td></tr>" +
              "</tbody></table></div>" +
            '<p class="tiny dim mt-8 mb-0">' + U.esc(D.combat.ranges) + "</p>" +
          "</section>" +

          '<section class="panel accent-magenta">' +
            '<div class="panel-head"><div><div class="panel-kicker">Economia de ações</div>' +
            '<h2 class="panel-title"><span class="dot magenta"></span>Turno</h2></div>' +
            '<span class="badge">p. 38</span></div>' +
            '<div class="metric-list">' +
              '<div class="metric"><span class="m-label">Ação maior</span><span class="m-value">1 por turno</span></div>' +
              '<div class="metric"><span class="m-label">Ação menor</span><span class="m-value">1 + bônus</span></div>' +
              '<div class="metric"><span class="m-label">Calavera físico</span><span class="m-value neon">3 menores</span></div>' +
              '<div class="metric"><span class="m-label">Calavera Matrix</span><span class="m-value neon">6 menores</span></div>' +
              '<div class="metric"><span class="m-label">Wired Reflexes 1</span><span class="m-value gold">+1 menor</span></div>' +
            "</div>" +
            '<p class="tiny dim mt-8 mb-0">A ficha anota 3 ações menores no físico e 6 na Matrix; os números já incluem o bônus do Wired Reflexes.</p>' +
          "</section>" +
        "</div>" +

        '<div class="grid-2 mb-16">' +
          '<section class="panel accent-gold">' +
            '<div class="panel-head"><div><div class="panel-kicker">Modificadores</div>' +
            '<h2 class="panel-title"><span class="dot gold"></span>Tiro</h2></div>' +
            '<span class="badge">p. 108–109</span></div>' +
            '<div class="table-wrap"><table class="data">' +
              "<thead><tr><th>Situação</th><th>Dados</th><th>AR</th></tr></thead><tbody>" +
              "<tr><td>SA</td><td>−2</td><td>+1</td></tr>" +
              "<tr><td>BF estreito</td><td>−4</td><td>+2</td></tr>" +
              "<tr><td>Chamada</td><td>−4</td><td>+2</td></tr>" +
              "<tr><td>Mira</td><td>+1</td><td>—</td></tr>" +
              "<tr><td>APDS</td><td>+1</td><td>−1</td></tr>" +
              "<tr><td>Explosiva</td><td>—</td><td>+1</td></tr>" +
              "</tbody></table></div>" +
            '<p class="tiny dim mt-8 mb-0">Valores anotados na ficha. Confirme sempre com a tabela do livro.</p>' +
          "</section>" +

          '<section class="panel accent-neon">' +
            '<div class="panel-head"><div><div class="panel-kicker">Matrix</div>' +
            '<h2 class="panel-title"><span class="dot"></span>Fórmulas</h2></div>' +
            '<span class="badge">p. 178–179</span></div>' +
            '<div class="metric-list">' +
              '<div class="metric"><span class="m-label">Attack Rating</span><span class="m-value neon">Attack + Sleaze = 15</span></div>' +
              '<div class="metric"><span class="m-label">Defense Rating</span><span class="m-value neon">DP + Firewall = 3</span></div>' +
              '<div class="metric"><span class="m-label">Matrix Perception</span><span class="m-value">9</span></div>' +
              '<div class="metric"><span class="m-label">OS limite</span><span class="m-value gold">40</span></div>' +
              '<div class="metric"><span class="m-label">Dano por 3 caixas</span><span class="m-value danger">−1 teste</span></div>' +
              '<div class="metric"><span class="m-label">Diferença de 4+</span><span class="m-value gold">1 Edge</span></div>' +
            "</div>" +
            '<p class="tiny dim mt-8 mb-0">Se AR/DR diferir em 4 ou mais, o lado favorecido ganha 1 Edge na ação (p. 179).</p>' +
          "</section>" +
        "</div>" +

        '<section class="panel mb-16">' +
          '<div class="panel-head"><div><div class="panel-kicker">Resumos</div>' +
          '<h2 class="panel-title"><span class="dot magenta"></span>Regras da ficha</h2></div>' +
          '<span class="badge">livro básico</span></div>' +
          rules +
        "</section>" +

        '<section class="panel accent-gold">' +
          '<div class="panel-head"><div><div class="panel-kicker">Sobre</div>' +
          '<h2 class="panel-title"><span class="dot gold"></span>Calavera Deck</h2></div>' +
          '<span class="badge">v2.0</span></div>' +
          '<p class="small muted">Ferramenta de mesa não oficial para <strong>Shadowrun, Sixth World</strong>, construída em cima da ficha <strong>Calavera</strong>. Todos os textos são resumos próprios em pt-BR; nomes de regras, ações e equipamentos ficam em inglês para facilitar a consulta. As páginas indicadas apontam para o livro básico.</p>' +
          '<p class="small muted">Shadowrun e elementos relacionados pertencem à Catalyst Game Labs / Topps. Este app não é afiliado nem endossado. Use apenas na sua mesa.</p>' +
          '<div class="greca mt-16"></div>' +
          '<div class="grid-3 mt-8">' +
            '<div><div class="panel-kicker">Offline</div><p class="small muted mb-0">Depois da primeira visita por HTTP(S), o service worker guarda HTML, CSS e JS para uso sem rede.</p></div>' +
            '<div><div class="panel-kicker">Dados</div><p class="small muted mb-0">As alterações de jogo ficam no localStorage deste navegador. Exporte um JSON nas configurações.</p></div>' +
            '<div><div class="panel-kicker">Hospedagem</div><p class="small muted mb-0">GitHub Pages, caminhos relativos, sem backend.</p></div>' +
          "</div>" +
        "</section>";
    }
  };

  window.SR.Views = window.SR.Views || {};
  window.SR.Views.regras = Regras;
})();
