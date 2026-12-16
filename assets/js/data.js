/* ============================================================
   Calavera — dados fixos extraídos de Calavera.pdf
   Todas as descrições são resumos próprios em pt-BR.
   ============================================================ */
(function () {
  "use strict";
  window.SR = window.SR || {};

  const DATA = {
    identity: {
      alias: "Calavera",
      metatype: "Humano",
      magic: "Mundano",
      sex: "Masculino",
      height: "172 cm",
      weight: "77 kg",
      age: "—",
      heat: 0,
      reputation: 0,
      karma: 2,
      totalKarma: 2,
      essence: 1.8,
      edgeMax: 5,
      nuyen: 5460,
      concept: "Decker de rua com cyberdeck, especializado em Cracking e Eletrônica.",
      metatypeDesc: "Humanos não recebem qualidades raciais extras. São o padrão do mundo e transitam bem em qualquer ambiente social ou corporativo (p. 55).",
      essenceDesc: "Essência mede a integridade do corpo e da alma. Cada implantação cibernética consome Essência; abaixo de 0 o personagem deixa de ser viável (p. 282)."
    },

    attributes: [
      { key: "body", name: "Corpo", short: "BOD", rating: 2, pool: "2", desc: "Resistência física, caixas de dano e testes de resistência a dano.", page: "p. 69" },
      { key: "agility", name: "Agilidade", short: "AGI", rating: 4, pool: "4", desc: "Coordenação, pontaria, furtividade e testes físicos finos.", page: "p. 69" },
      { key: "reaction", name: "Reação", short: "REA", rating: 3, pool: "3 (4)", desc: "Reflexos e iniciativa. O 4 entre parênteses vem do Wired Reflexes 1.", page: "p. 69" },
      { key: "strength", name: "Força", short: "STR", rating: 1, pool: "1", desc: "Força bruta, dano corporal e capacidade de carga.", page: "p. 69" },
      { key: "willpower", name: "Força de Vontade", short: "WIL", rating: 3, pool: "3", desc: "Resistência mental, dreno, Stun e concentração.", page: "p. 69" },
      { key: "logic", name: "Lógica", short: "LOG", rating: 6, pool: "6", desc: "Raciocínio, Matrix, perícias técnicas e conhecimento.", page: "p. 69" },
      { key: "intuition", name: "Intuição", short: "INT", rating: 4, pool: "4", desc: "Percepção, reação instintiva e iniciativa.", page: "p. 69" },
      { key: "charisma", name: "Carisma", short: "CHA", rating: 3, pool: "3", desc: "Presença, sociabilidade e testes sociais.", page: "p. 69" }
    ],

    combat: {
      physicalInit: "8 + 2D6",
      matrixInit: "6 + 5D6",
      attackRating: 15,
      defenseRating: 3,
      defensePool: { physical: 8, astral: 10, matrix: 3 },
      minorActions: { physical: 3, astral: 3, matrix: 6 },
      movement: { ground: "10/15/+1", water: "3/3/+1" },
      ranges: "Close 0–3 m · Near 4–50 m · Medium 51–250 m · Far 251–500 m · Extreme 501+ m"
    },

    derived: [
      { name: "Composure", value: "6", desc: "CHA 3 + WIL 3. Usado para manter a calma e resistir a pressão social." },
      { name: "Judge Intentions", value: "7", desc: "CHA 3 + INT 4. Ler intenções e perceber mentiras." },
      { name: "Lift / Carry", value: "5", desc: "Valor anotado na ficha para levantar e carregar peso." },
      { name: "Memory", value: "10", desc: "Valor anotado na ficha para recordar informações." },
      { name: "Resist Toxin", value: "5", desc: "BOD 2 + WIL 3 = 5, valor anotado na ficha." },
      { name: "Defense Rating físico", value: "6", desc: "Corpo 2 + Armor jacket 4. É o DR usado contra ataques físicos." },
      { name: "Iniciativa física", value: "8 + 2D6", desc: "REA 3 + INT 4 + 1 do Wired Reflexes, com 2D6 (1 base + 1 do Wired)." },
      { name: "Iniciativa Matrix", value: "6 + 5D6", desc: "Bloco de combate da ficha. A persona detalhada também lista 6 + 3D6 em VR hot-sim (p. 178)." },
      { name: "Attack Rating Matrix", value: "15", desc: "Attack 8 + Sleaze 7. Compare com o Defense Rating do alvo para ver quem ganha Edge (p. 179)." },
      { name: "Defense Rating Matrix", value: "3", desc: "Data Processing 2 + Firewall 1, conforme a ficha. O cyberjack 5 fornece 8/7 se a mesa preferir." }
    ],

    conditions: {
      physical: 10,
      stun: 11,
      matrix: 9,
      healingPhysical: "BOD + BOD = 4",
      healingStun: "BOD + WIL = 5",
      resistPhysical: "BOD 2 + mod. 0 = 2",
      drainResist: "WIL 3",
      note: "Os monitores seguem os valores impressos na ficha (10 físicas, 11 de Stun e 9 de Matrix). Cada linha cheia impõe −1 dado aos testes, exceto resistência a dano (p. 38)."
    },

    qualities: [
      {
        name: "Analytical Mind",
        type: "Positiva",
        cost: 3,
        page: "p. 70",
        desc: "Você é um solucionador de problemas nato. Recebe um Edge bônus em qualquer teste baseado em Lógica. Ótimo para Cracking, Eletrônica e conhecimento técnico."
      },
      {
        name: "Hardening",
        type: "Positiva",
        cost: 10,
        page: "p. 73",
        desc: "Sua forma física ajuda a absorver dano de Matrix. Recebe Edge bônus em testes de resistência a dano de Matrix e pode converter até 2 caixas de dano de Matrix em dano de Stun, protegendo a persona."
      }
    ],

    skillGroups: [
      { name: "Cracking", attr: "LOG", rating: 6, pool: 12, spec: "Cybercombat, Electronic Warfare, Hacking", page: "p. 94", desc: "Perícia para ações ilegais na Matrix: invadir, atacar personas, esconder-se e manipular dispositivos sem autorização. É a base do decker." },
      { name: "Electronics", attr: "LOG", rating: 5, pool: 11, spec: "Computer, Hardware, Software", page: "p. 95", desc: "O lado legal da Matrix: usar commlinks, editar arquivos, pesquisar, consertar hardware e trabalhar com software." },
      { name: "Firearms", attr: "AGI", rating: 2, pool: 6, spec: "—", page: "p. 96", desc: "Uso de armas de fogo, incluindo a Fichetti Security 600." },
      { name: "Perception", attr: "INT", rating: 3, pool: 7, spec: "—", page: "p. 97", desc: "Notar detalhes, emboscadas, ícones escondidos e movimentação suspeita." },
      { name: "Stealth", attr: "AGI", rating: 4, pool: 8, spec: "—", page: "p. 97", desc: "Mover-se sem ser visto ou ouvido. Combina com o Chameleon suit para se esconder." }
    ],

    untrained: [
      { name: "Athletics", attr: "AGI", pool: 3, desc: "Correr, escalar, nadar e saltar. Sem treino, usa AGI −1." },
      { name: "Close Combat", attr: "AGI", pool: 3, desc: "Lutar corpo a corpo. Sem treino, usa AGI −1." },
      { name: "Con", attr: "CHA", pool: 2, desc: "Enganar e se passar por outra pessoa. Sem treino, usa CHA −1." },
      { name: "Engineering", attr: "LOG", pool: 5, desc: "Consertar, construir e arrombar. Sem treino, usa LOG −1." },
      { name: "Influence", attr: "CHA", pool: 2, desc: "Persuadir, intimidar e negociar. Sem treino, usa CHA −1." },
      { name: "Outdoors", attr: "INT", pool: 3, desc: "Sobrevivência, rastreamento e orientação. Sem treino, usa INT −1." },
      { name: "Piloting", attr: "REA", pool: 3, desc: "Dirigir e pilotar veículos. Sem treino, usa REA −1 (a ficha considera REA 4 com Wired Reflexes)." }
    ],

    knowledge: [
      { name: "Cityspeak", type: "Idioma", page: "p. 99", desc: "Mistura de línguas de rua usada em Seattle e em outras sprawls. Serve para conversas informais e para não chamar atenção." },
      { name: "Native Language", type: "Idioma", page: "p. 99", desc: "Idioma nativo do personagem; fluência total." },
      { name: "Arquitetura da Matriz", type: "Conhecimento", page: "p. 97", desc: "Como hosts, grids, marks e IC se organizam. Ajuda a planejar invasões e a prever defesas." },
      { name: "Cartéis", type: "Conhecimento", page: "p. 97", desc: "Estruturas, territórios e costumes dos cartéis criminosos. Útil para negociações e para saber com quem não se mexe." },
      { name: "Engenharia de Software", type: "Conhecimento", page: "p. 97", desc: "Código, exploits, patches e desenvolvimento de programas. Ajuda a entender o que um sistema está fazendo." },
      { name: "Grupos de Hackers", type: "Conhecimento", page: "p. 97", desc: "Crews, ideologias, reputações e esconderijos de hackers. Bom para conseguir aliados ou evitar inimigos." },
      { name: "Sistemas de Segurança", type: "Conhecimento", page: "p. 97", desc: "Câmeras, sensores, maglocks, patrulhas e procedimentos corporativos. Ajuda a encontrar o ponto fraco de uma instalação." }
    ],

    augmentations: [
      {
        name: "Cybereyes",
        rating: 5,
        essence: 0.5,
        page: "p. 285",
        detail: "Image link · capacidade 16",
        desc: "Olhos cibernéticos com visão 20/20, câmera integrada e capacidade para melhorias. Nesta ficha está instalado apenas o Image link, que exibe dados e AROs diretamente no campo de visão."
      },
      {
        name: "Wired Reflexes",
        rating: 1,
        essence: 1.0,
        page: "p. 287",
        detail: "+1 REA · +1 dado de iniciativa · +1 ação menor",
        desc: "Estimuladores neurais e adrenalina sintética deixam o mundo em câmera lenta. Ativar ou desativar manualmente gasta uma ação maior; sem fio, uma ação menor. É incompatível com outras melhorias de Reação ou iniciativa."
      },
      {
        name: "Cyberjack",
        rating: 5,
        essence: 2.6,
        page: "p. 283–284",
        detail: "DP 8 · Firewall 7 · iniciativa +3 (p. 284) ou +2 (p. 177)",
        desc: "O coração do decker. Fornece Data Processing e Firewall para a persona, funciona como datajack e libera Edge Actions de Matrix. O bônus de iniciativa aparece diferente no capítulo de equipamento e no capítulo de Matrix; o app usa o valor da ficha e permite ajuste."
      },
      {
        name: "Datajack",
        rating: "—",
        essence: 0.1,
        page: "p. 283",
        detail: "Interface neural direta · cabo retrátil de 1 m",
        desc: "Permite conectar-se diretamente a dispositivos por cabo universal. Também guarda arquivos e possibilita uma conversa privada por fibra ótica entre dois usuários."
      }
    ],

    gear: [
      { name: "DocWagon Gold (1 ano)", qty: 1, page: "p. 281", desc: "Contrato de emergência médica com equipe armada em menos de 10 minutos em áreas cobertas. Inclui biomonitor e resgate; serviços de reanimação e HTR custam extra." },
      { name: "Lockpick kit", qty: 1, page: "p. 278", desc: "Ferramentas para abrir fechaduras mecânicas. Sem elas, arrombar uma fechadura comum fica bem mais difícil." },
      { name: "Grapple Gun", qty: 1, page: "p. 280", desc: "Lança um gancho com corda até 60 m (corda comum/stealth) ou 100 m (microcorda). Tem guincho interno para puxar até 10 kg e pode ser usada sem treino como arma improvisada." },
      { name: "Stealth rope", qty: 1, page: "p. 281", desc: "Corda difícil de ver que suporta até 400 kg. Com o bastão catalisador, vira pó em segundos e não deixa rastro. Exige luvas de rapel para não cortar as mãos." },
      { name: "Medkit 3", qty: 5, page: "p. 281", desc: "Kit médico com medicamentos, bandagens e um sistema especialista que orienta o tratamento. Conta como Kit para testes de Biotech e dá +1 dado em cura quando sem fio. Cada uso consome um conjunto de suprimentos." },
      { name: "Maglock 2", qty: 1, page: "p. 278", desc: "Fechadura eletromagnética de Rating 2. Pode ser aberta com cartão, biometria, RFID ou por arrombamento eletrônico." },
      { name: "Maglock passkey 3", qty: 1, page: "p. 278", desc: "Chave-mestra para maglocks. Faz o leitor acreditar que um cartão legítimo foi passado; teste oposto entre o Rating da passkey e o do maglock. Recebe +1 de Rating quando usada sem fio." },
      { name: "Munição 10× (Holdout/L.Pistol/Mach. Pistol)", qty: 4, page: "p. 252", desc: "Quatro lotes de 10 munições para pistolas leves, holdouts e machine pistols. A Fichetti usa munição de pistola leve." }
    ],

    weapons: [
      {
        name: "Fichetti Security 600",
        type: "Pistola leve",
        pool: 6,
        dv: "2P",
        ar: "11/10/7/–/–",
        mode: "SA",
        ammo: "30(c)",
        page: "p. 252",
        desc: "Pistola de segurança com carregador de 30 tiros, coronha dobrável e laser sight. É uma escolha clássica de decker: erra bastante e continua atirando.",
        accessories: "Smartgun system (2×), silenciador, coldre de ocultação, 3 carregadores extras, laser sight, shock pads.",
        wireless: "Contador digital de munição e ARO com o tipo de munição. Com DNI, você ganha uma ação menor extra no turno em que ejetar um carregador ou trocar o modo de tiro.",
        modes: [
          { name: "SA", ar: "11/10/7/–/–", dv: "2P", pool: 6 },
          { name: "Shock pads (SS)", ar: "11/10/7/–/–", dv: "2P", pool: 6 },
          { name: "SA com shock pads", ar: "9/8/5/–/–", dv: "3P", pool: 6 }
        ]
      },
      {
        name: "Unarmed",
        type: "Corpo a corpo",
        pool: 3,
        dv: "2S",
        ar: "5/–/–/–/–",
        mode: "—",
        ammo: "—",
        page: "p. 110",
        desc: "Ataque sem arma. Usa Close Combat (sem treino: AGI −1 = 3 dados) e causa dano de Stun.",
        accessories: "—",
        wireless: "—",
        modes: []
      }
    ],

    armor: [
      { name: "Armor jacket", rating: 4, social: -3, page: "p. 266", desc: "Jaqueta de proteção discreta o suficiente para o dia a dia, mas não para eventos sociais ou prédios governamentais. É a armadura principal da ficha." },
      { name: "Chameleon suit", rating: 2, social: -3, page: "p. 266", desc: "Macacão com polímero de rutênio e sensores que copiam o ambiente. Dá Edge bônus em testes de Furtividade para se esconder enquanto ativo; sem fio, aumenta o Defense Rating em 2." }
    ],

    vehicle: {
      name: "Suzuki Mirage",
      type: "Moto esportiva",
      handling: "2/6",
      acc: "29",
      interval: "30",
      speed: "260",
      pilot: 1,
      sensor: 1,
      body: 4,
      armor: 2,
      dr: "1/2/–/–",
      seats: 1,
      page: "p. 295",
      desc: "Moto de corrida popular entre go-gangs e velocistas. Rápida e barata, mas sem espaço para passageiros ou carga.",
      skills: [
        { name: "Evade", pool: 3 },
        { name: "Perception", pool: 7 },
        { name: "Pilot", pool: 3 },
        { name: "Stealth", pool: 8 }
      ],
      notes: "Anti-theft system Rating 1. Nenhuma arma instalada. Ramming: 2P, AR 0."
    },

    contacts: [
      { name: "Pai", type: "Criminal", connection: 3, loyalty: 3, desc: "Contato do submundo. Conexão 3 e Lealdade 3: conhece gente, move informações e consegue acesso a coisas que não aparecem em catálogo." },
      { name: "Chinchila", type: "Matrix", connection: 3, loyalty: 3, desc: "Contato da comunidade Matrix. Útil para rumores de hosts, programas, ICE e movimento de hackers. Conexão 3, Lealdade 3." },
      { name: "Raul Barragan", type: "Government", connection: 3, loyalty: 3, desc: "Contato governamental. Ajuda com licenças, burocracia, dados oficiais e informações que o Estado prefere manter guardadas. Conexão 3, Lealdade 3." }
    ],

    lifestyle: {
      name: "Middle",
      cost: "5.000 ¥ / mês",
      months: 1,
      page: "p. 57",
      desc: "Água e luz 24h, polícia que atende de verdade, refeições decentes e baixa chance de assalto perto de casa. Não é luxo, mas é seguro — e segurança é raro na Sexta Era."
    },

    sin: {
      name: "Cranio",
      rating: 4,
      licenses: 3,
      page: "p. 272–273",
      desc: "SIN falso de Rating 4 com três licenças. O Rating é usado contra sistemas de verificação; quanto maior, mais difícil de ser desmascarado. As licenças cobrem itens ou atividades restritas."
    },

    matrix: {
      deck: { name: "Shiawase Cyber-6", dr: 5, attack: 8, sleaze: 7, slots: 10, page: "p. 284", desc: "Cyberdeck de alto padrão. Fornece Attack 8, Sleaze 7, Device Rating 5 e 10 slots de programa." },
      jack: { name: "Cyberjack 5", d: 8, f: 7, page: "p. 283–284", desc: "Fornece Data Processing 8 e Firewall 7, além do bônus de iniciativa e das Matrix Edge Actions." },
      comm: { name: "Erika Elite", dr: 4, d: 2, f: 1, slots: 2, page: "p. 284", desc: "Commlink de Rating 4 com Data Processing 2, Firewall 1 e 2 slots de programa." },
      persona: {
        attack: 8,
        sleaze: 7,
        dp: 2,
        firewall: 1,
        attackRating: 15,
        defenseRating: 3,
        cm: 9,
        perception: 9,
        arInit: "8 + 1D6",
        vrInit: "6 + 2D6",
        hotInit: "6 + 3D6",
        quickInit: "6 + 5D6"
      },
      note: "A ficha monta a persona com Attack/Sleaze do Shiawase Cyber-6 e Data Processing/Firewall da Erika Elite (8/7/2/1). O cyberjack 5 fornece D/F 8/7. Use o seletor DP/F para alternar entre os dois; o padrão continua sendo o valor impresso na ficha.",
      programsNote: "A ficha não lista programas. O Shiawase Cyber-6 tem 10 slots; carregue na aba Matrix os programas que a mesa autorizar."
    },

    programs: [
      { id: "baby-monitor", name: "Baby Monitor", type: "Básico", page: "p. 184", desc: "Mostra seu Overwatch Score atual sem gastar ação." },
      { id: "browse", name: "Browse", type: "Básico", page: "p. 184", desc: "Em Matrix Search, dá 1 Edge que deve ser gasto na hora ou desaparece." },
      { id: "configurator", name: "Configurator", type: "Básico", page: "p. 184", desc: "Guarda uma configuração alternativa do deck e troca para ela sem mudar dois atributos." },
      { id: "edit", name: "Edit", type: "Básico", page: "p. 184", desc: "Em Edit File, dá 1 Edge que deve ser gasto na hora ou desaparece." },
      { id: "encryption", name: "Encryption", type: "Básico", page: "p. 184", desc: "Dá +2 dados em Encrypt File." },
      { id: "signal-scrubber", name: "Signal Scrubber", type: "Básico", page: "p. 184", desc: "Reduz o ruído em 2." },
      { id: "toolbox", name: "Toolbox", type: "Básico", page: "p. 184", desc: "Dá +1 de Data Processing." },
      { id: "armor", name: "Armor", type: "Hacking", page: "p. 184–185", desc: "Dá +2 de Defense Rating." },
      { id: "biofeedback", name: "Biofeedback", type: "Hacking", page: "p. 184–185", desc: "Ataques de Matrix causam Stun em cold-sim ou dano físico em hot-sim. Ligado a Attack." },
      { id: "biofeedback-filter", name: "Biofeedback Filter", type: "Hacking", page: "p. 184–185", desc: "Permite rolar Device Rating ou Body para absorver dano de Matrix." },
      { id: "blackout", name: "Blackout", type: "Hacking", page: "p. 184–185", desc: "Como Biofeedback, mas só causa dano de Stun. Ligado a Attack." },
      { id: "decryption", name: "Decryption", type: "Hacking", page: "p. 184–185", desc: "Dá +2 dados em Crack File." },
      { id: "defuse", name: "Defuse", type: "Hacking", page: "p. 184–185", desc: "Permite rolar Device Rating ou Body para absorver dano de Data Bomb." },
      { id: "exploit", name: "Exploit", type: "Hacking", page: "p. 184–185", desc: "Reduz em 2 o Defense Rating do alvo de hacking." },
      { id: "fork", name: "Fork", type: "Hacking", page: "p. 184–185", desc: "Atinge dois alvos com uma única ação de Matrix sem dividir o pool." },
      { id: "lockdown", name: "Lockdown", type: "Hacking", page: "p. 184–185", desc: "Causa link-lock sempre que você causa dano de Matrix." },
      { id: "overclock", name: "Overclock", type: "Hacking", page: "p. 184–185", desc: "Dá +2 dados a uma ação de Matrix." },
      { id: "stealth", name: "Stealth", type: "Hacking", page: "p. 184–185", desc: "Em Hide, dá 1 Edge que deve ser gasto na ação ou desaparece. Ligado a Sleaze." },
      { id: "trace", name: "Trace", type: "Hacking", page: "p. 184–185", desc: "Em Trace Icon, dá 1 Edge que deve ser gasto na ação ou desaparece. Ligado a Sleaze." }
    ],

    matrixActions: [
      {
        id: "matrix-perception",
        name: "Matrix Perception",
        type: "Menor",
        legal: true,
        test: "Electronics + Intuição",
        pool: 9,
        dv: "—",
        page: "p. 178",
        linked: "Sleaze",
        desc: "Observa a Matrix ao redor: encontra ícones, marks, dispositivos ocultos e detalhes de um host. Para um decker, é uma ação menor. Ícones escondidos opõem Sleaze."
      },
      {
        id: "data-spike",
        name: "Data Spike",
        type: "Maior",
        legal: false,
        test: "Cracking + Lógica",
        pool: 12,
        dv: "4",
        page: "p. 181",
        linked: "Attack",
        desc: "Ataque direto contra uma persona ou dispositivo. Causa dano de Matrix; cada mark que você tem no alvo adiciona dano. Ação ilegal: aumenta o Overwatch Score."
      },
      {
        id: "tarpit",
        name: "Tarpit",
        type: "Maior",
        legal: false,
        test: "Cracking + Lógica",
        pool: 12,
        dv: "1",
        page: "p. 184",
        linked: "Attack",
        desc: "Prende dois ícones em um link de dados. O alvo não consegue se mover ou sair do host até quebrar o link. Causa pouco dano, mas controla o campo."
      },
      {
        id: "hack-on-the-fly",
        name: "Hack on the Fly",
        type: "Maior",
        legal: false,
        test: "Cracking + Lógica",
        pool: 12,
        dv: "—",
        page: "p. 180",
        linked: "Sleaze",
        desc: "Coloca uma mark em um alvo sem fazer barulho. O alvo resiste com Intuição + Firewall. Falhar pode gerar OS e alertar a defesa."
      },
      {
        id: "brute-force",
        name: "Brute Force",
        type: "Maior",
        legal: false,
        test: "Cracking + Lógica",
        pool: 12,
        dv: "—",
        page: "p. 180",
        linked: "Attack",
        desc: "Coloca uma mark na força, sem disfarce. O alvo resiste com Força de Vontade + Firewall. É barulhento e sempre chama atenção."
      },
      {
        id: "backdoor-entry",
        name: "Backdoor Entry",
        type: "Maior",
        legal: false,
        test: "Cracking + Lógica",
        pool: 12,
        dv: "—",
        page: "p. 180",
        linked: "Sleaze",
        desc: "Usa um backdoor criado com Probe para entrar com acesso Admin sem contar como acesso Admin ilegal. Exige preparação e um teste de Probe bem-sucedido."
      },
      {
        id: "matrix-search",
        name: "Matrix Search",
        type: "Maior",
        legal: true,
        test: "Electronics + Lógica",
        pool: 11,
        dv: "—",
        page: "p. 183",
        linked: "—",
        desc: "Pesquisa informação na Matrix. É um teste estendido; a dificuldade depende de quão obscura é a informação."
      },
      {
        id: "edit-file",
        name: "Edit File",
        type: "Maior",
        legal: true,
        test: "Electronics + Lógica",
        pool: 11,
        dv: "—",
        page: "p. 181",
        linked: "—",
        desc: "Cria, altera, copia ou apaga um arquivo ao qual você tem acesso. Pode ser usado para plantar evidências, corrigir registros ou sabotar dados."
      },
      {
        id: "crack-file",
        name: "Crack File",
        type: "Maior",
        legal: false,
        test: "Cracking + Lógica",
        pool: 12,
        dv: "—",
        page: "p. 180",
        linked: "Attack",
        desc: "Quebra a criptografia de um arquivo. Ação ilegal; o alvo pode resistir e o OS sobe."
      },
      {
        id: "snoop",
        name: "Snoop",
        type: "Maior",
        legal: false,
        test: "Cracking + Lógica",
        pool: 12,
        dv: "—",
        page: "p. 184",
        linked: "Sleaze",
        desc: "Escuta o fluxo de dados de um dispositivo. Serve para interceptar mensagens, comandos e telemetria."
      },
      {
        id: "trace-icon",
        name: "Trace Icon",
        type: "Maior",
        legal: false,
        test: "Cracking + Intuição",
        pool: 10,
        dv: "—",
        page: "p. 184",
        linked: "Sleaze",
        desc: "Descobre a localização física de um ícone. É o pesadelo de qualquer runner que ficou tempo demais na Matrix."
      },
      {
        id: "spoof-command",
        name: "Spoof Command",
        type: "Maior",
        legal: false,
        test: "Cracking + Lógica",
        pool: 12,
        dv: "—",
        page: "p. 184",
        linked: "Sleaze",
        desc: "Finge ser o dono de um dispositivo e envia um comando. Funciona melhor contra dispositivos com mark ou sem defesa ativa."
      },
      {
        id: "control-device",
        name: "Control Device",
        type: "Maior",
        legal: true,
        test: "Electronics + Lógica",
        pool: 11,
        dv: "—",
        page: "p. 180",
        linked: "—",
        desc: "Assume o controle de um dispositivo ligado à Matrix: câmera, drone, porta, veículo. Para dirigir, use Piloting; para atirar, use a perícia da arma."
      },
      {
        id: "full-matrix-defense",
        name: "Full Matrix Defense",
        type: "Maior",
        legal: true,
        test: "Sem teste",
        pool: 0,
        dv: "—",
        page: "p. 182",
        linked: "—",
        desc: "Foca toda a defesa na Matrix. Você não ataca, mas ganha dados extras para resistir a ataques até o próximo turno."
      },
      {
        id: "reboot-device",
        name: "Reboot Device",
        type: "Maior",
        legal: true,
        test: "Cracking + Lógica",
        pool: 12,
        dv: "—",
        page: "p. 183",
        linked: "—",
        desc: "Reinicia um dispositivo. Derruba marks, programas e conexões, mas também pode apagar dados e interromper o que você estava fazendo."
      },
      {
        id: "jack-out",
        name: "Jack Out",
        type: "Maior",
        legal: true,
        test: "Sem teste",
        pool: 0,
        dv: "—",
        page: "p. 182",
        linked: "—",
        desc: "Sai da Matrix. Se estiver em VR, pode sofrer dumpshock. Simples, mas nem sempre seguro."
      },
      {
        id: "switch-interface",
        name: "Switch Interface Mode",
        type: "Menor",
        legal: true,
        test: "Sem teste",
        pool: 0,
        dv: "—",
        page: "p. 184",
        linked: "—",
        desc: "Troca entre AR, VR frio e VR quente. Muda iniciativa, bônus e o tipo de dano que você sofre."
      },
      {
        id: "check-os",
        name: "Check Overwatch Score",
        type: "Maior",
        legal: true,
        test: "Sem teste",
        pool: 0,
        dv: "—",
        page: "p. 176",
        linked: "—",
        desc: "Descobre o seu Overwatch Score atual. O GM pode revelar o número exato ou apenas uma faixa."
      }
    ],

    customActions: [
      {
        name: "IC Slicer (spec)",
        type: "Maior",
        legal: false,
        test: "Cracking + Lógica",
        pool: 12,
        dv: "8",
        ar: "15",
        page: "ficha (p. 2)",
        desc: "Ação anotada na ficha de Calavera, fora da lista do livro básico. Usa o pool de Cracking e causa 8 de dano de Matrix. Confirme com o GM o funcionamento exato na sua mesa."
      }
    ],

    rules: [
      {
        title: "Overwatch Score (OS)",
        page: "p. 176–178",
        items: [
          "Ações ilegais na Matrix aumentam o OS. O GM soma os hits do defensor ou o valor indicado pela ação.",
          "Ao chegar a 40, a convergência acontece: o host descobre você e manda caçadores atrás da sua localização.",
          "O OS pode ser reduzido com reboot de dispositivo, jack out ou reinício da persona, mas cada opção tem custo.",
          "O programa Baby Monitor mostra o OS de graça; a ação Check Overwatch Score é uma ação maior."
        ]
      },
      {
        title: "Iniciativa & ações",
        page: "p. 38, 178",
        items: [
          "Físico: 8 + 2D6 (REA 3 + INT 4 + 1 do Wired Reflexes, com 2D6).",
          "Matrix: a ficha usa 6 + 5D6 no bloco de combate. A persona detalhada lista AR 8 + 1D6, VR 6 + 2D6 e VR hot 6 + 3D6.",
          "Cada turno você tem 1 ação maior e 1 ação menor. Wired Reflexes 1 concede +1 ação menor.",
          "A ficha anota 3 ações menores no físico e 6 na Matrix; use esses valores como referência de mesa."
        ]
      },
      {
        title: "Dano, cura e monitores",
        page: "p. 38, 119–121",
        items: [
          "Monitores da ficha: 10 caixas físicas, 11 de Stun e 9 de Matrix.",
          "Cada linha cheia impõe −1 dado a todos os testes, exceto resistência a dano.",
          "Cura física: BOD + BOD = 4. Cura de Stun: BOD + WIL = 5. Medkit dá +1 dado quando sem fio.",
          "Resistência a dano físico: BOD 2 + modificador. Resistência a dreno: WIL 3."
        ]
      },
      {
        title: "Dano de Matrix",
        page: "p. 178, 284",
        items: [
          "Dano de Matrix vai para o Matrix Condition Monitor da persona/deck.",
          "A cada 3 caixas cheias, −1 dado em testes de Matrix.",
          "Quando o monitor enche, o deck é brickado. Se for headware, o usuário sofre 8P.",
          "VR frio transforma dano de Matrix em Stun; VR quente transforma em dano físico. Biofeedback Filter ajuda a resistir."
        ]
      },
      {
        title: "Attack / Defense Rating",
        page: "p. 178–179",
        items: [
          "Attack Rating = Attack + Sleaze. Na ficha: 8 + 7 = 15.",
          "Defense Rating = Data Processing + Firewall. Na ficha: 2 + 1 = 3.",
          "Se uma diferença de 4+ favorecer um lado, ele ganha 1 Edge na ação.",
          "Exploit reduz o Defense Rating do alvo; Armor aumenta o seu."
        ]
      },
      {
        title: "Combate físico",
        page: "p. 105–112",
        items: [
          "Fichetti Security 600: pool 6, DV 2P, AR 11/10/7, modo SA, 30 tiros.",
          "Unarmed: pool 3, DV 2S, AR 5.",
          "Faixas: Close 0–3 m, Near 4–50 m, Medium 51–250 m, Far 251–500 m, Extreme 501+ m.",
          "Modificadores da ficha: SA −2/+1, BF estreito −4/+2, chamada −4/+2, mira +1; APDS +1/−1, explosiva +1."
        ]
      },
      {
        title: "Perícias & testes",
        page: "p. 92–97",
        items: [
          "Perícias treinadas usam o Rating da perícia + atributo. Cracking 6 + LOG 6 = 12.",
          "Perícias sem treino usam o atributo −1. Por isso Athletics 0 com AGI 4 = 3 dados.",
          "Especializações dão +2 dados em uma área específica. A ficha não lista especializações ativas.",
          "Analytical Mind dá Edge bônus em testes de Lógica; o app já mostra o bônus disponível no modal de rolagem."
        ]
      },
      {
        title: "Contatos, estilo de vida & SIN",
        page: "p. 50–52, 57, 272–273",
        items: [
          "Contatos têm Conexão (rede e alcance) e Lealdade (disposição de ajudar), ambos de 1 a 12.",
          "Conexão + Conexão define o que o contato sabe; Lealdade entra como modificador em Influence + Carisma para ver o quanto ele compartilha.",
          "Middle custa 5.000 ¥ por mês e oferece segurança, utilidades e resposta policial decente.",
          "Cranio é um SIN falso de Rating 4 com 3 licenças. O Rating é testado contra sistemas de verificação."
        ]
      }
    ]
  };

  window.SR.DATA = DATA;
})();

