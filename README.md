# Calavera Deck — Shadowrun 6º Mundo

Cyberdeck de mesa (mobile-first) para a decker **Calavera**, do Shadowrun Sixth World. Feito para usar durante a sessão: Overwatch Score, Edge, monitores de condição, iniciativa, configuração ASDF do deck, programas, ações de Matrix com rolagem de dados e uma ficha completa com assistente de criação.

- **Site estático** — HTML, CSS e JavaScript puros, sem build e sem dependências externas.
- **Offline / PWA** — após a primeira visita via HTTP(S), funciona como app instalável.
- **pt-BR** — interface em português; nomes de regras/programas mantidos no original com referência de página.
- **Arte em CSS/SVG** — nenhuma imagem externa.

## Estrutura

```
index.html
manifest.webmanifest
sw.js
assets/
  css/base.css        tema, tipografia, utilitários
  css/app.css         componentes e responsivo
  js/data.js          decks, jacks, commlinks, programas, ações, qualidades, gear, IC, ruído
  js/util.js          helpers, dados, persistência auxiliar
  js/state.js         estado padrão, localStorage, cálculos derivados, validação
  js/roll.js          modais, toasts e rolagem
  js/dashboard.js     painel de jogo
  js/deck.js          deck/ASDF/programas
  js/ficha.js         ficha + assistente de criação
  js/acoes.js         ações de Matrix + referência
  js/app.js           roteamento, header, configurações, PWA
  icons/icon.svg
```

## Rodar localmente

O app abre direto pelo `file://`, mas o service worker e a instalação só funcionam por HTTP(S). Para testar completo:

```bash
# Python 3
python -m http.server 8080
```

Depois abra <http://localhost:8080>.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (pode ser público ou privado com Pages habilitado).
2. Na pasta do projeto:

   ```bash
   git init
   git add .
   git commit -m "Calavera Deck v1"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/SEU-REPO.git
   git push -u origin main
   ```

3. No GitHub: **Settings → Pages → Build and deployment**.
   - Source: **Deploy from a branch**
   - Branch: **main** / pasta **/(root)**
4. Aguarde o deploy e abra `https://SEU-USUARIO.github.io/SEU-REPO/`.

Todos os caminhos são relativos, então funciona em subpasta de projeto sem ajustes. Se publicar como site de usuário (`usuario.github.io`), também funciona.

### Atualizações e cache

O service worker usa a versão `calavera-deck-v1`. Ao alterar arquivos, incremente a constante `CACHE` em `sw.js` (por exemplo `v2`) para forçar a atualização do cache offline.

## Uso rápido

- **Painel**: registre OS, gaste/ganhe Edge, marque dano, role iniciativa, alterne AR/cold-sim/hot-sim e use ações rápidas.
- **Deck**: escolha deck/cyberjack/commlink, veja Attack/Sleaze/DP/Firewall, troque atributos ASDF clicando em dois deles, controle o dano de Matrix e edite a PAN.
- **Programas**: ative/desative programas respeitando os slots do deck.
- **Ações**: filtre por legal/ilegal, menor/maior, Attack/Sleaze e role o pool direto.
- **Ficha**: veja o resumo ou abra o assistente de 9 passos (prioridades, atributos, perícias, qualidades, karma, equipamento, contatos).
- **Config**: exporte/importe JSON, resete para o build de exemplo, reduza o neon e instale o PWA.

## Build de exemplo

A ficha padrão é uma humana decker com prioridades **B recursos / A perícias / C atributos / D metatipo / E magia**, cyberdeck Renraku Kitsune, cyberjack Rating 4, commlink Transys Avalon e o conjunto de programas `Baby Monitor`, `Toolbox`, `Armor`, `Exploit` e `Stealth`. Pode ser editada ou resetada em **Config**.

## Aviso

Ferramenta de mesa não oficial. Shadowrun e elementos relacionados pertencem à Catalyst Game Labs / Topps. Este projeto não é afiliado nem endossado. Os textos são resumos próprios; consulte sempre o livro básico nas páginas indicadas.
