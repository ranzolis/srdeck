# Calavera Deck — Shadowrun 6º Mundo

Ferramenta de mesa (mobile-first) para jogar com **Calavera**, uma decker de rua do Shadowrun Sixth World. O app é fixo no personagem: não há criação de personagem, loja ou decks alternativos. Tudo parte da ficha `Calavera.pdf`.

- **Site estático** — HTML, CSS e JavaScript puros, sem build e sem dependências externas.
- **Offline / PWA** — depois da primeira visita por HTTP(S), o service worker guarda o app para uso sem rede.
- **pt-BR** — interface em português; nomes de regras, ações e equipamentos ficam em inglês para facilitar a consulta.
- **Arte em CSS/SVG** — nenhuma imagem externa.
- **Páginas do livro** — cada atributo, perícia, qualidade, implante, item e regra traz a referência de página.

## Abas

| Aba | Conteúdo |
| --- | --- |
| **Painel** | Identidade, monitores de condição, Edge, Overwatch Score, iniciativa, defesa, rolagens rápidas e notas da sessão. |
| **Ficha** | Atributos, valores derivados, perícias, qualidades, implantes, conhecimento, contatos, estilo de vida e SIN. |
| **Matrix** | Persona (Attack/Sleaze/DP/Firewall com seletor Erika Elite ↔ Cyberjack 5), modos AR/VR, iniciativa, programas em uso por slots, ações de Matrix com filtro e rolagem, OS e log. |
| **Equipamento** | Armas e modos de tiro, munição, armadura, gear e veículo. |
| **Regras** | Tabelas rápidas de combate, ações, dano, Matrix e resumos com páginas do livro básico. |

## Estrutura

```
index.html
manifest.webmanifest
sw.js
assets/
  css/base.css          tema, tipografia, utilitários
  css/app.css           componentes e responsivo
  js/data.js            dados fixos de Calavera, ações, regras e descrições
  js/util.js            helpers, dados, persistência auxiliar
  js/state.js           estado de jogo, localStorage, cálculos derivados
  js/roll.js            modais, toasts, rolagem e iniciativa
  js/painel.js          componentes compartilhados + Painel
  js/ficha.js           ficha fixa
  js/matrix.js          persona, fontes DP/F, programas, modos, ações e Overwatch
  js/equipamento.js     armas, munição, armadura, gear e veículo
  js/regras.js          referência rápida
  js/app.js             roteamento, header, configurações e PWA
  icons/icon.svg
```

## Rodar localmente

O app abre direto pelo `file://`, mas o service worker e a instalação só funcionam por HTTP(S). Para testar completo:

```bash
python -m http.server 8080
```

Depois abra <http://localhost:8080>.

## Dados e backup

O estado de jogo (Edge, OS, dano, munição, modo, ruído, persona, programas em uso e notas) fica no `localStorage` do navegador. Nas configurações (ícone de engrenagem no header) é possível exportar/importar um JSON, zerar dano, iniciar nova cena ou resetar tudo.

## Decisões da ficha

- Valores impressos na ficha são autoritativos: **Physical CM 10**, **Stun CM 11**, **Matrix CM 9**.
- A persona usa **Attack 8 / Sleaze 7** (Shiawase Cyber-6) e **Data Processing 2 / Firewall 1** (Erika Elite) por padrão, como na ficha impressa. Um seletor na aba Matrix alterna DP/F para o **Cyberjack 5 (8/7)**; ajustes manuais ficam marcados como “personalizado”.
- A ficha não lista programas. O Shiawase Cyber-6 tem 10 slots; a aba Matrix traz um catálogo com os programas do livro (p. 184–185) para marcar os que estão em uso. Ativar/remover é só rastreamento — os efeitos não alteram a persona automaticamente.
- **IC Slicer (spec)** é uma ação anotada na ficha, fora da lista do livro básico; o app a marca como ação da ficha.
- Iniciativa usa base + soma dos dados (não hits). Rolagens normais contam hits e detectam glitches.

## Aviso

Ferramenta de mesa não oficial. Shadowrun e elementos relacionados pertencem à Catalyst Game Labs / Topps. Este projeto não é afiliado nem endossado. Os textos são resumos próprios em pt-BR; use as páginas indicadas para conferir as regras no livro básico.
