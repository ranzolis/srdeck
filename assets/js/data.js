/* ============================================================
   CALAVERA DECK — dados de regras do Shadowrun 6º Mundo
   Valores conferidos no livro básico (SR6, 2019).
   Textos são resumos próprios em pt-BR, com referência de página.
   ============================================================ */
(function () {
  "use strict";

  const ATTRS = {
    body: { name: "Corpo", short: "COR", group: "physical" },
    agility: { name: "Agilidade", short: "AGI", group: "physical" },
    reaction: { name: "Reação", short: "REA", group: "physical" },
    strength: { name: "Força", short: "FOR", group: "physical" },
    willpower: { name: "Vontade", short: "VON", group: "mental" },
    logic: { name: "Lógica", short: "LOG", group: "mental" },
    intuition: { name: "Intuição", short: "INT", group: "mental" },
    charisma: { name: "Carisma", short: "CAR", group: "mental" },
    edge: { name: "Edge", short: "EDG", group: "special" },
    magic: { name: "Magia", short: "MAG", group: "special" },
    resonance: { name: "Ressonância", short: "RES", group: "special" }
  };

  const METATYPES = {
    Humano: {
      maxima: { body: 6, agility: 6, reaction: 6, strength: 6, willpower: 6, logic: 6, intuition: 6, charisma: 6, edge: 7 },
      adjustment: [],
      qualities: "Nenhuma qualidade racial. +1 Edge inicial já incluído no máximo 7."
    },
    Anão: {
      maxima: { body: 7, agility: 6, reaction: 5, strength: 8, willpower: 7, logic: 6, intuition: 6, charisma: 6, edge: 6 },
      adjustment: ["body", "strength", "willpower"],
      qualities: "Resistência a Toxinas, Visão Termográfica."
    },
    Elfo: {
      maxima: { body: 6, agility: 7, reaction: 6, strength: 6, willpower: 6, logic: 6, intuition: 6, charisma: 8, edge: 6 },
      adjustment: ["agility", "charisma"],
      qualities: "Visão de Baixa Luz."
    },
    Ork: {
      maxima: { body: 8, agility: 6, reaction: 6, strength: 8, willpower: 6, logic: 6, intuition: 6, charisma: 5, edge: 6 },
      adjustment: ["body", "strength"],
      qualities: "Visão de Baixa Luz, Built Tough 1."
    },
    Troll: {
      maxima: { body: 9, agility: 5, reaction: 6, strength: 9, willpower: 6, logic: 6, intuition: 6, charisma: 5, edge: 6 },
      adjustment: ["body", "strength"],
      qualities: "Depósitos Dérmicos, Visão Termográfica, Built Tough 2."
    }
  };

  const PRIORITIES = {
    A: { meta: 13, metaOptions: ["Anão", "Ork", "Troll"], attributes: 24, skills: 32, magic: "4", resources: 450000 },
    B: { meta: 11, metaOptions: ["Anão", "Elfo", "Ork", "Troll"], attributes: 16, skills: 24, magic: "3", resources: 275000 },
    C: { meta: 9, metaOptions: ["Anão", "Elfo", "Humano", "Ork", "Troll"], attributes: 12, skills: 20, magic: "2", resources: 150000 },
    D: { meta: 4, metaOptions: ["Anão", "Elfo", "Humano", "Ork", "Troll"], attributes: 8, skills: 16, magic: "1", resources: 50000 },
    E: { meta: 1, metaOptions: ["Anão", "Elfo", "Humano", "Ork", "Troll"], attributes: 2, skills: 10, magic: "Mundano", resources: 8000 }
  };

  const DECKS = [
    { id: "erika-mcd6", name: "Erika MCD-6", dr: 1, attack: 4, sleaze: 3, slots: 2, avail: 3, availText: "3(I)", cost: 24750, essence: 0 },
    { id: "spinrad-falcon", name: "Spinrad Falcon", dr: 2, attack: 5, sleaze: 4, slots: 4, avail: 3, availText: "3(I)", cost: 61500, essence: 0 },
    { id: "mct-360", name: "MCT 360", dr: 3, attack: 6, sleaze: 5, slots: 6, avail: 3, availText: "3(I)", cost: 107000, essence: 0 },
    { id: "renraku-kitsune", name: "Renraku Kitsune", dr: 4, attack: 7, sleaze: 6, slots: 8, avail: 4, availText: "4(I)", cost: 95000, essence: 0 },
    { id: "shiawase-cyber6", name: "Shiawase Cyber-6", dr: 5, attack: 8, sleaze: 7, slots: 10, avail: 5, availText: "5(I)", cost: 172500, essence: 0 },
    { id: "fairlight-excalibur", name: "Fairlight Excalibur", dr: 6, attack: 9, sleaze: 8, slots: 12, avail: 6, availText: "6(I)", cost: 410600, essence: 0 }
  ];

  const JACKS = [
    { id: "cj1", name: "Cyberjack Rating 1", rating: 1, dp: 4, firewall: 3, init: 1, avail: 3, availText: "3(L)", cost: 45000, essence: 1 },
    { id: "cj2", name: "Cyberjack Rating 2", rating: 2, dp: 5, firewall: 4, init: 1, avail: 3, availText: "3(L)", cost: 65000, essence: 1.5 },
    { id: "cj3", name: "Cyberjack Rating 3", rating: 3, dp: 6, firewall: 5, init: 2, avail: 3, availText: "3(L)", cost: 80000, essence: 2 },
    { id: "cj4", name: "Cyberjack Rating 4", rating: 4, dp: 7, firewall: 6, init: 2, avail: 4, availText: "4(L)", cost: 95000, essence: 2.3 },
    { id: "cj5", name: "Cyberjack Rating 5", rating: 5, dp: 8, firewall: 7, init: 3, avail: 5, availText: "5(L)", cost: 140000, essence: 2.6 },
    { id: "cj6", name: "Cyberjack Rating 6", rating: 6, dp: 9, firewall: 8, init: 3, avail: 6, availText: "6(L)", cost: 210000, essence: 3 }
  ];

  const COMMLINKS = [
    { id: "meta-link", name: "Meta Link", dr: 1, dp: 1, firewall: 0, slots: 0, avail: 2, availText: "2", cost: 100 },
    { id: "sony-emperor", name: "Sony Emperor", dr: 2, dp: 1, firewall: 1, slots: 1, avail: 2, availText: "2", cost: 700 },
    { id: "renraku-sensei", name: "Renraku Sensei", dr: 3, dp: 2, firewall: 0, slots: 1, avail: 2, availText: "2", cost: 1000 },
    { id: "erika-elite", name: "Erika Elite", dr: 4, dp: 2, firewall: 1, slots: 2, avail: 2, availText: "2", cost: 2500 },
    { id: "hermes-ikon", name: "Hermes Ikon", dr: 5, dp: 3, firewall: 0, slots: 2, avail: 3, availText: "3", cost: 5000 },
    { id: "transys-avalon", name: "Transys Avalon", dr: 6, dp: 3, firewall: 1, slots: 3, avail: 3, availText: "3", cost: 8000 }
  ];

  const PROGRAMS = [
    { id: "baby-monitor", name: "Baby Monitor", type: "basic", desc: "Mostra seu Overwatch Score atual sem gastar ação.", effect: "osAlways", page: 184 },
    { id: "browse", name: "Browse", type: "basic", desc: "+1 Edge em Matrix Search, gasto imediatamente.", effect: "edgeSearch", page: 184 },
    { id: "configurator", name: "Configurator", type: "basic", desc: "Guarda uma configuração alternativa de ASDF para trocar sem gastar ação.", effect: "config", page: 184 },
    { id: "edit", name: "Edit", type: "basic", desc: "+1 Edge em Edit File, gasto imediatamente.", effect: "edgeEdit", page: 184 },
    { id: "encryption", name: "Encryption", type: "basic", desc: "+2 dados em Encrypt File.", effect: "encrypt", page: 184 },
    { id: "signal-scrubber", name: "Signal Scrubber", type: "basic", desc: "Reduz o ruído efetivo em 2.", effect: "noise", page: 184 },
    { id: "toolbox", name: "Toolbox", type: "basic", desc: "+1 em Data Processing.", effect: "dp", page: 184 },
    { id: "armor", name: "Armor", type: "hacking", desc: "+2 no Defense Rating da sua persona.", effect: "armor", page: 184 },
    { id: "biofeedback", name: "Biofeedback", type: "hacking", desc: "Ataques de Matrix causam Stun (cold-sim) ou Físico (hot-sim). Ligado a Attack.", effect: "biofeedback", page: 184 },
    { id: "biofeedback-filter", name: "Biofeedback Filter", type: "hacking", desc: "Permite rolar Device Rating ou Body para absorver dano de Matrix.", effect: "filter", page: 184 },
    { id: "blackout", name: "Blackout", type: "hacking", desc: "Como Biofeedback, mas só causa Stun. Ligado a Attack.", effect: "blackout", page: 185 },
    { id: "decryption", name: "Decryption", type: "hacking", desc: "+2 dados em Crack File.", effect: "decrypt", page: 185 },
    { id: "defuse", name: "Defuse", type: "hacking", desc: "Permite rolar Device Rating ou Body contra dano de Data Bomb.", effect: "defuse", page: 185 },
    { id: "exploit", name: "Exploit", type: "hacking", desc: "Reduz o Defense Rating do alvo de hack em 2.", effect: "exploit", page: 185 },
    { id: "fork", name: "Fork", type: "hacking", desc: "Atinge dois alvos com uma ação de Matrix sem dividir o pool.", effect: "fork", page: 185 },
    { id: "lockdown", name: "Lockdown", type: "hacking", desc: "Causa link-lock quando você causa dano de Matrix.", effect: "lockdown", page: 185 },
    { id: "overclock", name: "Overclock", type: "hacking", desc: "Adiciona 2 dados a uma ação de Matrix (uso único).", effect: "overclock", page: 185 },
    { id: "stealth", name: "Stealth", type: "hacking", desc: "+1 Edge em Hide, gasto na ação.", effect: "edgeHide", page: 185 },
    { id: "trace", name: "Trace", type: "hacking", desc: "+1 Edge em Trace Icon, gasto na ação.", effect: "edgeTrace", page: 185 }
  ];

  const SKILLS = [
    { id: "astral", name: "Astral", attr: "intuition", cat: "Magia" },
    { id: "athletics", name: "Athletics", attr: "agility", cat: "Física" },
    { id: "biotech", name: "Biotech", attr: "logic", cat: "Técnica" },
    { id: "close-combat", name: "Close Combat", attr: "agility", cat: "Combate" },
    { id: "con", name: "Con", attr: "charisma", cat: "Social" },
    { id: "conjuring", name: "Conjuring", attr: "magic", cat: "Magia" },
    { id: "cracking", name: "Cracking", attr: "logic", cat: "Matrix" },
    { id: "electronics", name: "Electronics", attr: "logic", cat: "Matrix" },
    { id: "enchanting", name: "Enchanting", attr: "magic", cat: "Magia" },
    { id: "engineering", name: "Engineering", attr: "logic", cat: "Técnica" },
    { id: "exotic-weapons", name: "Exotic Weapons", attr: "agility", cat: "Combate" },
    { id: "firearms", name: "Firearms", attr: "agility", cat: "Combate" },
    { id: "influence", name: "Influence", attr: "charisma", cat: "Social" },
    { id: "outdoors", name: "Outdoors", attr: "intuition", cat: "Física" },
    { id: "perception", name: "Perception", attr: "intuition", cat: "Física" },
    { id: "piloting", name: "Piloting", attr: "reaction", cat: "Veículos" },
    { id: "sorcery", name: "Sorcery", attr: "magic", cat: "Magia" },
    { id: "stealth", name: "Stealth", attr: "agility", cat: "Física" },
    { id: "tasking", name: "Tasking", attr: "resonance", cat: "Matrix" }
  ];

  const ACTIONS = [
    {
      id: "backdoor-entry", name: "Backdoor Entry", legal: false, access: "Outsider", type: "Major",
      skill: "cracking", attr: "logic", linked: "Sleaze", page: 180,
      test: "Cracking + Lógica vs. Vontade + Firewall",
      desc: "Usa um backdoor criado com Probe para entrar com acesso Admin sem contar como acesso Admin ilegal. Net hits do Probe viram bônus.",
      osHits: true
    },
    {
      id: "brute-force", name: "Brute Force", legal: false, access: "Outsider/User/Admin", type: "Major",
      skill: "cracking", attr: "logic", linked: "Attack", page: 180,
      test: "Cracking + Lógica vs. Vontade + Firewall",
      desc: "Arromba o alvo à força para ganhar acesso. Rápido, mas sempre alerta o dispositivo. Admin sem User: Firewall +2 e +4 Defense Rating ao alvo.",
      osHits: true
    },
    {
      id: "change-icon", name: "Change Icon", legal: true, access: "User/Admin", type: "Minor",
      skill: null, attr: null, linked: null, page: 180,
      test: "Sem teste",
      desc: "Troca o ícone de um alvo (ou o seu) por outro que você tenha. Pode enganar quem não inspecionar."
    },
    {
      id: "check-os", name: "Check Overwatch Score", legal: false, access: "Admin", type: "Major",
      skill: "cracking", attr: "logic", linked: null, page: 180,
      test: "Cracking + Lógica (4)",
      desc: "Descobre seu Overwatch Score atual. O programa Baby Monitor faz isso de graça.",
      threshold: 4
    },
    {
      id: "control-device", name: "Control Device", legal: false, access: "User/Admin", type: "Major",
      skill: "electronics", attr: "logic", linked: null, page: 180,
      test: "Eletrônica + Lógica vs. Vontade + Firewall",
      desc: "Assume controle remoto estendido de um dispositivo. Em VR, atributos físicos do dispositivo usam equivalentes mentais.",
      osHits: true
    },
    {
      id: "crack-file", name: "Crack File", legal: false, access: "User/Admin", type: "Major",
      skill: "cracking", attr: "logic", linked: null, page: 180,
      test: "Cracking + Lógica vs. Rating de Criptografia × 2",
      desc: "Remove a proteção de um arquivo, tornando-o legível.",
      osHits: true
    },
    {
      id: "crash-program", name: "Crash Program", legal: false, access: "Admin", type: "Major",
      skill: "cracking", attr: "logic", linked: null, page: 182,
      test: "Cracking + Lógica vs. Data Processing + Device Rating",
      desc: "Trava um programa em execução no alvo. Ele só volta após reboot do dispositivo.",
      osHits: true
    },
    {
      id: "data-spike", name: "Data Spike", legal: false, access: "Outsider/User/Admin", type: "Major",
      skill: "cracking", attr: "logic", linked: "Attack", page: 182,
      test: "Cracking + Lógica vs. Data Processing + Firewall",
      desc: "Ataque de cybercombate. Dano = metade do Attack Rating (arredondada para cima) + net hits. Com Biofeedback ativo, pode virar dano biofeedback.",
      osHits: true, damage: "data-spike"
    },
    {
      id: "disarm-data-bomb", name: "Disarm Data Bomb", legal: true, access: "User/Admin", type: "Major",
      skill: "cracking", attr: "logic", linked: null, page: 182,
      test: "Cracking + Lógica vs. Rating da Bomba × 2",
      desc: "Remove uma Data Bomb detectada. Se falhar, a bomba dispara."
    },
    {
      id: "edit-file", name: "Edit File", legal: true, access: "User/Admin", type: "Major",
      skill: "electronics", attr: "logic", linked: null, page: 182,
      test: "Eletrônica + Lógica vs. Intuição + Firewall ou Firewall + Sleaze",
      desc: "Cria, altera, copia, apaga ou protege um arquivo. Cada ação altera um detalhe."
    },
    {
      id: "encrypt-file", name: "Encrypt File", legal: true, access: "User/Admin", type: "Major",
      skill: "electronics", attr: "logic", linked: null, page: 182,
      test: "Eletrônica + Lógica",
      desc: "Os hits definem o Rating de Criptografia para futuros Crack File."
    },
    {
      id: "enter-exit-host", name: "Enter/Exit Host", legal: true, access: "Variável", type: "Minor",
      skill: null, attr: null, linked: null, page: 182,
      test: "Sem teste",
      desc: "Entra ou sai de um host. Sair não exige acesso."
    },
    {
      id: "erase-signature", name: "Erase Matrix Signature", legal: false, access: "User/Admin", type: "Major",
      skill: "electronics", attr: "logic", linked: null, page: 182,
      test: "Eletrônica + Lógica vs. Vontade + Firewall ou Firewall × 2",
      desc: "Apaga uma assinatura de Ressonância. Só quem tem Ressonância pode usar — indisponível para deckers comuns.",
      osHits: true, deckerUnavailable: true
    },
    {
      id: "format-device", name: "Format Device", legal: true, access: "Admin", type: "Major",
      skill: "electronics", attr: "logic", linked: null, page: 182,
      test: "Eletrônica + Lógica vs. Vontade + Firewall ou Firewall × 2",
      desc: "Reescreve o boot do dispositivo. Ele desliga permanentemente no próximo reboot."
    },
    {
      id: "full-matrix-defense", name: "Full Matrix Defense", legal: true, access: "Outsider/User/Admin", type: "Major",
      skill: null, attr: null, linked: null, page: 182,
      test: "Sem teste",
      desc: "Você não ataca, mas adiciona Firewall à próxima defesa contra dano de Matrix."
    },
    {
      id: "hash-check", name: "Hash Check", legal: false, access: "—", type: "Major",
      skill: "electronics", attr: "logic", linked: null, page: 182,
      test: "Eletrônica + Lógica",
      desc: "Busca um arquivo criptografado por hash. Threshold 1 com hash do Johnson, 4 sem."
    },
    {
      id: "hide", name: "Hide", legal: false, access: "Outsider/User/Admin", type: "Major",
      skill: "cracking", attr: "intuition", linked: null, page: 182,
      test: "Cracking + Intuição vs. Intuição + Data Processing ou Data Processing + Sleaze",
      desc: "Faz o alvo perder você. Ele precisa de novo Matrix Perception para encontrá-lo.",
      osHits: true
    },
    {
      id: "jack-out", name: "Jack Out", legal: true, access: "Outsider/User/Admin", type: "Major",
      skill: "electronics", attr: "willpower", linked: null, page: 182,
      test: "Eletrônica + Vontade vs. Carisma + Data Processing ou Attack + Data Processing",
      desc: "Sai da Matrix e reinicia o dispositivo. Em VR, sofre dumpshock. O teste só existe se você estiver link-locked."
    },
    {
      id: "jam-signals", name: "Jam Signals", legal: false, access: "Admin", type: "Major",
      skill: "cracking", attr: "logic", linked: null, page: 182,
      test: "Cracking + Lógica",
      desc: "Transforma seu dispositivo em jammer local. Hits viram ruído para todos em 100 m."
    },
    {
      id: "jump-rigged", name: "Jump into Rigged Device", legal: true, access: "User/Admin", type: "Major",
      skill: "electronics", attr: "logic", linked: null, page: 182,
      test: "Eletrônica + Lógica vs. Vontade + Firewall ou Firewall × 2",
      desc: "Entra em um veículo/drone com adaptação de rigger. Exige VR e control rig."
    },
    {
      id: "matrix-perception", name: "Matrix Perception", legal: true, access: "Outsider/User/Admin", type: "Major",
      skill: "electronics", attr: "intuition", linked: null, page: 182,
      test: "Eletrônica + Intuição vs. Vontade + Sleaze",
      desc: "Analisa um ícone ou procura um ícone oculto. Para deckers/cyberjacks é uma ação Minor (p. 178).",
      minorForDecker: true
    },
    {
      id: "matrix-search", name: "Matrix Search", legal: true, access: "Outsider/User/Admin", type: "Major",
      skill: "electronics", attr: "intuition", linked: null, page: 183,
      test: "Eletrônica + Intuição (Estendido, 10 min)",
      desc: "Busca informação pública na Matrix. Use a tabela de Legwork como referência."
    },
    {
      id: "probe", name: "Probe", legal: false, access: "Outsider/User/Admin", type: "Major",
      skill: "cracking", attr: "logic", linked: "Sleaze", page: 183,
      test: "Cracking + Lógica vs. Vontade + Firewall ou Firewall × 2 (Estendido, 1 min)",
      desc: "Cria um backdoor silencioso. Net hits viram bônus no Backdoor Entry. Duração típica: 10 − Rating do host em horas.",
      osHits: true
    },
    {
      id: "reboot-device", name: "Reboot Device", legal: true, access: "Admin", type: "Major",
      skill: "electronics", attr: "logic", linked: null, page: 183,
      test: "Eletrônica + Lógica vs. Vontade + Firewall ou Firewall × 2",
      desc: "Desliga e reinicia o dispositivo. Ele volta ao fim da próxima rodada."
    },
    {
      id: "reconfigure", name: "Reconfigure Matrix Attribute", legal: true, access: "Admin", type: "Minor",
      skill: null, attr: null, linked: null, page: 183,
      test: "Sem teste",
      desc: "Troca os valores base de dois atributos da sua persona de Matrix, mesmo que venham de dispositivos diferentes."
    },
    {
      id: "send-message", name: "Send Message", legal: true, access: "Outsider/User/Admin", type: "Minor",
      skill: null, attr: null, linked: null, page: 183,
      test: "Sem teste",
      desc: "Envia mensagem curta, imagem ou arquivo para um commcode. Com DNI, pode ser mais longo."
    },
    {
      id: "set-data-bomb", name: "Set Data Bomb", legal: false, access: "Admin", type: "Major",
      skill: "electronics", attr: "logic", linked: null, page: 183,
      test: "Eletrônica + Lógica vs. Device Rating × 2",
      desc: "Instala uma Data Bomb em um arquivo. Rating até os net hits; dano = Rating × 4 de Matrix."
    },
    {
      id: "snoop", name: "Snoop", legal: false, access: "Admin", type: "Major",
      skill: "cracking", attr: "logic", linked: null, page: 185,
      test: "Cracking + Lógica vs. Lógica + Firewall ou Data Processing + Firewall",
      desc: "Intercepta o tráfego de Matrix do alvo enquanto você mantém acesso.",
      osHits: true
    },
    {
      id: "spoof-command", name: "Spoof Command", legal: false, access: "Outsider/User/Admin", type: "Major",
      skill: "cracking", attr: "logic", linked: null, page: 185,
      test: "Cracking + Lógica vs. Data Processing ou Pilot + Firewall",
      desc: "Envia um comando que o dispositivo acredita vir do dono. Ele executa como próxima ação Major.",
      osHits: true
    },
    {
      id: "switch-mode", name: "Switch Interface Mode", legal: true, access: "Admin", type: "Minor",
      skill: null, attr: null, linked: null, page: 185,
      test: "Sem teste",
      desc: "Alterna entre AR e VR."
    },
    {
      id: "tarpit", name: "Tarpit", legal: false, access: "Outsider/User/Admin", type: "Major",
      skill: "cracking", attr: "logic", linked: "Attack", page: 185,
      test: "Cracking + Lógica vs. Data Processing + Firewall",
      desc: "Causa 1 + net hits de dano e reduz o Data Processing do alvo na mesma quantidade. DP volta 1 por rodada.",
      osHits: true, damage: "tarpit"
    },
    {
      id: "trace-icon", name: "Trace Icon", legal: false, access: "Admin", type: "Major",
      skill: "electronics", attr: "intuition", linked: null, page: 185,
      test: "Eletrônica + Intuição vs. Vontade + Sleaze ou Firewall + Sleaze",
      desc: "Descobre a localização física de um dispositivo ou persona. Não funciona em IC ou hosts sem local físico.",
      osHits: true
    }
  ];

  const QUALITIES = {
    positive: [
      { id: "ambidextrous", name: "Ambidextrous", cost: 4, desc: "Sem penalidade para usar a mão inábil." },
      { id: "analytical-mind", name: "Analytical Mind", cost: 3, desc: "+1 Edge em qualquer teste baseado em Lógica." },
      { id: "aptitude", name: "Aptitude (Perícia)", cost: 12, desc: "Máximo da perícia escolhida vira 10 (rank inicial 7)." },
      { id: "blandness", name: "Blandness", cost: 8, desc: "−2 para lembrarem de você; mais difícil de seguir/notar." },
      { id: "built-tough", name: "Built Tough", cost: 4, leveled: true, desc: "+1 caixa de Physical Condition Monitor por nível." },
      { id: "catlike", name: "Catlike", cost: 12, desc: "+1 Edge em equilíbrio, quedas e aterrissagens." },
      { id: "dermal-deposits", name: "Dermal Deposits", cost: 7, desc: "+1 Armor natural; unarmed causa (FOR/2)+1P." },
      { id: "double-jointed", name: "Double-Jointed", cost: 12, desc: "+1 Edge para escapar, agarrar, flexibilidade e espaços apertados." },
      { id: "elemental-resistance", name: "Elemental Resistance", cost: 12, desc: "+1 Edge antes da defesa contra um elemento escolhido." },
      { id: "exceptional-attribute", name: "Exceptional Attribute", cost: 12, desc: "+1 no máximo de um atributo físico ou mental." },
      { id: "first-impression", name: "First Impression", cost: 12, desc: "+1 Edge em testes sociais na primeira interação." },
      { id: "gearhead", name: "Gearhead", cost: 10, desc: "+1 Edge em testes de Engenharia com veículos/drones." },
      { id: "guts", name: "Guts", cost: 12, desc: "+1 Edge contra intimidação e medo." },
      { id: "hardening", name: "Hardening", cost: 10, desc: "+1 Edge para resistir a dano elétrico e biofeedback." },
      { id: "high-pain-tolerance", name: "High Pain Tolerance", cost: 7, desc: "Ignora 1 ponto de modificador por ferimento." },
      { id: "home-ground", name: "Home Ground", cost: 10, desc: "+1 Edge em um território escolhido." },
      { id: "human-looking", name: "Human-Looking", cost: 8, desc: "Passa por humano mesmo sendo outro metatipo." },
      { id: "indomitable", name: "Indomitable", cost: 12, desc: "+1 Edge para resistir a controle mental e influência." },
      { id: "jack-of-all-trades", name: "Jack of All Trades", cost: 12, desc: "Não sofre penalidade por perícia sem treino." },
      { id: "natural-athlete", name: "Natural Athlete", cost: 12, desc: "+1 Edge em testes de Atletismo." },
      { id: "natural-immunity", name: "Natural Immunity", cost: 12, desc: "+2 dados contra doenças e toxinas." },
      { id: "photographic-memory", name: "Photographic Memory", cost: 12, desc: "+2 dados em testes de Memória." },
      { id: "quick-healer", name: "Quick Healer", cost: 8, desc: "+2 dados para cura natural." },
      { id: "toughness", name: "Toughness", cost: 12, desc: "+1 caixa de Physical Condition Monitor." },
      { id: "will-to-live", name: "Will to Live", cost: 8, leveled: true, desc: "+2 caixas de Overflow por nível." }
    ],
    negative: [
      { id: "addiction", name: "Addiction", cost: 2, leveled: true, desc: "Não ganha/gasta Edge em abstinência; −2 dados e piora." },
      { id: "allergy", name: "Allergy", cost: 8, desc: "Escolha alérgeno e severidade (2–20 Karma)." },
      { id: "ar-vertigo", name: "AR Vertigo", cost: 10, desc: "Não ganha/gasta Edge em AR; enjoo." },
      { id: "bad-luck", name: "Bad Luck", cost: 10, desc: "O GM pode forçar um rerrolar de um sucesso seu." },
      { id: "bad-rep", name: "Bad Rep", cost: 8, desc: "Reputação ruim; −2 dados em testes sociais com quem a conhece." },
      { id: "code-of-honor", name: "Code of Honor", cost: 10, desc: "Segue um código; quebrá-lo custa Edge e reputação." },
      { id: "combat-paralysis", name: "Combat Paralysis", cost: 8, desc: "−2 dados de iniciativa e pode travar no primeiro round." },
      { id: "dependents", name: "Dependents", cost: 4, leveled: true, desc: "Precisa sustentar alguém; custa tempo e nuyen." },
      { id: "distinctive-style", name: "Distinctive Style", cost: 6, desc: "Fácil de lembrar e descrever; −2 para se esconder socialmente." },
      { id: "enemy", name: "Enemy", cost: 6, leveled: true, desc: "Um inimigo com recursos caça você." },
      { id: "glass-jaw", name: "Glass Jaw", cost: 4, leveled: true, desc: "−1 caixa de Stun Condition Monitor por nível." },
      { id: "gremlins", name: "Gremlins", cost: 4, leveled: true, desc: "Falhas em tecnologia; glitches são piores." },
      { id: "imposter-syndrome", name: "Imposter Syndrome", cost: 6, desc: "−2 dados quando questionado sobre sua competência." },
      { id: "insomnia", name: "Insomnia", cost: 4, desc: "Precisa de menos sono, mas sofre fadiga." },
      { id: "phobia", name: "Phobia", cost: 6, desc: "Medo específico; −2 dados (ou pior) perto do gatilho." },
      { id: "prejudiced", name: "Prejudiced", cost: 6, desc: "−2 dados sociais contra um grupo escolhido." },
      { id: "sinner", name: "SINner", cost: 6, desc: "Tem SIN registrado; rastreável e com obrigações." },
      { id: "social-stress", name: "Social Stress", cost: 8, desc: "−2 dados em situações sociais específicas." },
      { id: "uneducated", name: "Uneducated", cost: 8, desc: "Não pode usar perícias de Conhecimento sem treino." }
    ]
  };

  const GEAR = [
    // Armaduras
    { id: "armor-clothing", name: "Armor Clothing", cat: "Armadura", armor: 2, avail: 2, cost: 500, note: "Roupa blindada discreta (+2 DR)." },
    { id: "armor-jacket", name: "Armor Jacket", cat: "Armadura", armor: 4, avail: 2, cost: 1000, note: "Jaqueta blindada (+4 DR)." },
    { id: "armor-vest", name: "Armor Vest", cat: "Armadura", armor: 3, avail: 2, cost: 750, note: "Colete (+3 DR)." },
    { id: "full-body-armor", name: "Full Body Armor", cat: "Armadura", armor: 5, avail: 4, cost: 2000, note: "Armadura completa (+5 DR), inclui capacete." },
    { id: "helmet", name: "Helmet", cat: "Armadura", armor: 2, avail: 2, cost: 500, note: "+2 DR; combina com armadura." },
    { id: "chameleon-suit", name: "Chameleon Suit", cat: "Armadura", armor: 2, avail: 4, cost: 2000, note: "+2 DR; camuflagem adaptativa." },

    // Armas
    { id: "ares-predator", name: "Ares Predator VI", cat: "Arma", dv: "3P", ar: "10/10/8", mode: "SA/BF", ammo: "15(c)", avail: 2, cost: 750, note: "Pistola pesada; favorita dos runners." },
    { id: "colt-government", name: "Colt Government 2076", cat: "Arma", dv: "3P", ar: "10/8/6", mode: "SA", ammo: "14(c)", avail: 3, cost: 275, note: "Pistola pesada barata e confiável." },
    { id: "beretta-101t", name: "Beretta 101T", cat: "Arma", dv: "2P", ar: "9/8/6", mode: "SA", ammo: "18(c)", avail: 2, cost: 250, note: "Pistola leve compacta." },
    { id: "combat-knife", name: "Combat/Survival Knife", cat: "Arma", dv: "3P", ar: "8/2", mode: "—", ammo: "—", avail: 2, cost: 220, note: "Lâmina; alcance máximo 20 m." },
    { id: "katana", name: "Katana", cat: "Arma", dv: "4P", ar: "10", mode: "—", ammo: "—", avail: 3, cost: 350, note: "Lâmina longa, elegante e letal." },
    { id: "stun-baton", name: "Stun Baton", cat: "Arma", dv: "5S(e)", ar: "6", mode: "—", ammo: "—", avail: 2, cost: 600, note: "Bastão elétrico; causa Zapped." },

    // Eletrônica
    { id: "trodes", name: "Trodes", cat: "Eletrônica", avail: 1, cost: 70, note: "Interface neural por contato." },
    { id: "ar-gloves", name: "AR Gloves", cat: "Eletrônica", avail: 1, cost: 150, note: "Manipulação tátil em AR." },
    { id: "subvocal-mic", name: "Subvocal Microphone", cat: "Eletrônica", avail: 2, cost: 200, note: "Comunicação silenciosa." },
    { id: "goggles-r4", name: "Óculos de Visão (Rating 4)", cat: "Eletrônica", avail: 2, cost: 2000, note: "Visão aumentada; capacidade para melhorias." },
    { id: "earbuds-r3", name: "Earbuds (Rating 3)", cat: "Eletrônica", avail: 2, cost: 1500, note: "Áudio aumentado e filtros." },
    { id: "micro-transceiver", name: "Micro-Transceiver", cat: "Eletrônica", avail: 1, cost: 500, note: "Comunicação curta e discreta." },
    { id: "jammer-r4", name: "Area Jammer (Rating 4)", cat: "Eletrônica", avail: 4, cost: 800, note: "Ruído local; útil para fugir." },
    { id: "white-noise-r4", name: "White Noise Generator (Rating 4)", cat: "Eletrônica", avail: 2, cost: 400, note: "Dificulta escutas e grampos." },

    // Biotech
    { id: "medkit-r3", name: "Medkit (Rating 3)", cat: "Biotech", avail: 3, cost: 750, note: "Kit médico; +3 dados em primeiros socorros." },
    { id: "medkit-supplies", name: "Medkit Supplies", cat: "Biotech", avail: 1, cost: 100, note: "Repõe um kit usado." },
    { id: "stim-patch-r3", name: "Stim Patch (Rating 3)", cat: "Biotech", avail: 3, cost: 75, note: "Remove 3 caixas de Stun por 10 minutos." },
    { id: "trauma-patch", name: "Trauma Patch", cat: "Biotech", avail: 3, cost: 500, note: "Estabiliza automaticamente alguém incapacitado." },
    { id: "biomonitor", name: "Biomonitor", cat: "Biotech", avail: 2, cost: 300, note: "Monitora sinais vitais e alerta o time." },

    // Documentos e estilo de vida
    { id: "fake-sin-r4", name: "Fake SIN (Rating 4)", cat: "Documentos", avail: 4, cost: 10000, note: "Identidade falsa boa." },
    { id: "fake-license-r4", name: "Fake License (Rating 4)", cat: "Documentos", avail: 4, cost: 8000, note: "Licença falsa para porte/equipamento." },
    { id: "lifestyle-low", name: "Lifestyle Low (1 mês)", cat: "Estilo de vida", avail: 1, cost: 2000, note: "Apartamento simples e seguro." },
    { id: "lifestyle-middle", name: "Lifestyle Middle (1 mês)", cat: "Estilo de vida", avail: 1, cost: 5000, note: "Casa confortável e endereço estável." },
    { id: "docwagon-gold", name: "DocWagon Gold (1 ano)", cat: "Estilo de vida", avail: 1, cost: 25000, note: "Extração médica de emergência." },

    // Ciberware
    { id: "datajack", name: "Datajack", cat: "Ciberware", essence: 0.1, avail: 2, cost: 1000, note: "Interface neural com cabo." },
    { id: "headware-deck", name: "Implante de Cyberdeck", cat: "Ciberware", essence: 0.4, avail: 4, cost: 5000, note: "Converte o deck em headware. Deck brickado causa 8P." },
    { id: "cybereyes-r2", name: "Cybereyes (Rating 2)", cat: "Ciberware", essence: 0.3, avail: 3, cost: 6000, note: "Olhos cibernéticos com capacidade para melhorias." },
    { id: "smartlink", name: "Smartlink", cat: "Ciberware", essence: 0.2, avail: 3, cost: 4000, note: "Mira inteligente integrada." },

    // Utilidades
    { id: "backpack", name: "Backpack", cat: "Utilidades", avail: 1, cost: 50, note: "Carrega o kit." },
    { id: "flashlight", name: "Flashlight", cat: "Utilidades", avail: 1, cost: 25, note: "Luz tática." },
    { id: "survival-kit", name: "Survival Kit", cat: "Utilidades", avail: 2, cost: 200, note: "Kit básico de sobrevivência." },
    { id: "grapple-gun", name: "Grapple Gun", cat: "Utilidades", avail: 2, cost: 500, note: "Corda e gancho para escalar." },
    { id: "reagents", name: "Reagents (por dose)", cat: "Utilidades", avail: 1, cost: 20, note: "Não útil para decker, mas comum no time." }
  ];

  const IC = [
    { name: "Acid", defense: "Vontade + Firewall", effect: "Reduz Firewall em 1 por net hit. Volta 1/minuto após sair do host." },
    { name: "Binder", defense: "Vontade + Data Processing", effect: "Reduz Data Processing em 1 por net hit. Sem DP, não age." },
    { name: "Black IC", defense: "Intuição + Firewall", effect: "Causa (Rating do host + net hits) de dano de Matrix e biofeedback." },
    { name: "Blaster", defense: "Lógica + Firewall", effect: "Causa (Rating) de dano de Matrix e link-lock." },
    { name: "Crash", defense: "Intuição + Firewall", effect: "Sem dano; trava um programa aleatório até reboot." },
    { name: "Jammer", defense: "Vontade + Attack", effect: "Reduz Attack em 1 por net hit. Sem Attack, não age." },
    { name: "Killer", defense: "Intuição + Firewall", effect: "Causa (net hits + Rating do host) de dano de Matrix." },
    { name: "Marker", defense: "Vontade + Sleaze", effect: "Reduz Sleaze em 1 por net hit. Sem Sleaze, não age." },
    { name: "Patrol", defense: "Vontade + Sleaze", effect: "Detecta intrusos; hits viram OS. Não causa dano." },
    { name: "Scramble", defense: "Lógica + Firewall", effect: "Causa dano de Matrix e embaralha a interface." },
    { name: "Sparky", defense: "Lógica + Firewall", effect: "Causa (Rating + net hits) de biofeedback." },
    { name: "Tar Baby", defense: "Lógica + Firewall", effect: "Força link-lock no alvo." },
    { name: "Track", defense: "Vontade + Sleaze", effect: "Descobre a localização física do alvo." }
  ];

  const NOISE = [
    { situation: "Conexão direta (qualquer distância)", value: "0" },
    { situation: "Até 100 m", value: "0" },
    { situation: "100–1.000 m", value: "1" },
    { situation: "1–10 km", value: "3" },
    { situation: "10–100 km", value: "5" },
    { situation: "Mais de 100 km", value: "8" },
    { situation: "Vegetação densa", value: "1 por 5 m" },
    { situation: "Água doce", value: "1 por 10 cm" },
    { situation: "Água salgada", value: "1 por cm" },
    { situation: "Terra/parede com metal", value: "1 por 5 m" },
    { situation: "Zona de spam/estática", value: "Rating" },
    { situation: "Jamming", value: "1 por hit" },
    { situation: "Faraday", value: "Sem sinal" }
  ];

  window.SR = window.SR || {};
  window.SR.DATA = {
    ATTRS, METATYPES, PRIORITIES, DECKS, JACKS, COMMLINKS, PROGRAMS,
    SKILLS, ACTIONS, QUALITIES, GEAR, IC, NOISE
  };
})();
