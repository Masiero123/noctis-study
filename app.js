(() => {
  'use strict';

  const STORAGE_KEY = 'noctis_study_state_v1';
  const SRS_INTERVALS = [1, 3, 7, 14, 30];
  const MAX_LIVES = 5;

  // Modelo de JSON atualizado: aula curta + 1 pergunta por módulo
  const JSON_TEMPLATE = {
    titulo: 'Astronomia do Zero',
    categoria: 'Ciências',
    descricao: 'Aprenda do básico com explicações simples, analogias e 1 desafio prático por módulo.',
    modulos: [
      {
        titulo: 'Módulo 1: O que mantém os planetas no lugar?',
        aula: [
          {
            titulo: 'A força invisível do espaço',
            texto: 'Todo objeto que tem massa puxa outros objetos para perto de si. Quanto maior o objeto, mais forte é esse puxão — isso se chama gravidade.',
            exemplo: 'Pense no Sol como uma bola de boliche no meio de um colchão esticado: ele cria uma curva que faz bolinhas menores (os planetas) girarem em volta dele sem escapar.',
            dica: 'Massa maior = puxão maior. O Sol tem 99,8% da massa do Sistema Solar, por isso comanda as órbitas.'
          },
          {
            titulo: 'Por que a Terra não cai dentro do Sol?',
            texto: 'Porque a Terra está se movendo muito rápido para o lado. A combinação entre a velocidade lateral e o puxão da gravidade cria uma órbita circular estável.',
            exemplo: 'É como girar uma pedra presa em um barbante: a mão puxa para o centro (gravidade), mas a velocidade mantém a pedra girando em volta.',
            dica: 'Órbita = gravidade puxando para dentro + velocidade empurrando para o lado.'
          }
        ],
        questoes: [
          {
            id: 'astro-m1-q1',
            tipo: 'lacuna',
            enunciado: 'A força invisível que puxa os planetas e os mantém em órbita ao redor do Sol é a ___.',
            opcoes: [],
            resposta_correta: 'gravidade',
            dica_memoria: 'Lembre da bola de boliche no colchão puxando as bolinhas menores.',
            explicacao: 'A gravidade é a força de atração entre massas que, somada à velocidade lateral dos planetas, mantém as órbitas estáveis.',
            pontos_chave: []
          }
        ]
      },
      {
        titulo: 'Módulo 2: Fase Chefão — Por que existem estações?',
        aula: [
          {
            titulo: 'O mito da distância do Sol',
            texto: 'Muita gente acha que o verão acontece porque a Terra chega mais perto do Sol, mas não é isso. O verdadeiro motivo é que a Terra gira inclinada em 23,5 graus.',
            exemplo: 'Aponte uma lanterna reta para o chão: a luz fica concentrada e forte (verão). Agora incline a lanterna: a mesma luz se espalha e fica mais fraca (inverno).',
            dica: 'Estações = eixo inclinado (23,5°), nunca distância do Sol.'
          }
        ],
        questoes: [
          {
            id: 'astro-m2-q1',
            tipo: 'feynman',
            enunciado: 'Explique com suas próprias palavras, em 2 ou 3 frases, por que temos verão e inverno na Terra.',
            opcoes: [],
            resposta_correta: '',
            dica_memoria: 'Use a imagem da lanterna reta (luz forte) vs. inclinada (luz espalhada).',
            explicacao: 'As estações acontecem porque o eixo da Terra é inclinado em 23,5° enquanto ela dá a volta no Sol. Isso faz cada hemisfério receber luz solar mais direta em uma época do ano (verão) e mais inclinada em outra (inverno).',
            pontos_chave: [
              'O eixo da Terra é inclinado (~23,5 graus)',
              'A Terra gira ao redor do Sol (translação)',
              'A inclinação muda o quanto a luz solar bate direta ou espalhada em cada hemisfério'
            ]
          }
        ]
      }
    ]
  };

  // Cursos de exemplo do ZERO: ensinam passo a passo e aplicam 1 pergunta por módulo
  const SAMPLE_COURSES = [
    {
      id: 'course-neuro-estudo',
      titulo: 'Aprender a Aprender (do Zero)',
      categoria: 'Produtividade',
      descricao: 'Entenda do básico como sua memória funciona e domine os 4 métodos usados neste app, com 1 desafio por módulo.',
      modulos: [
        {
          titulo: 'Módulo 1: Por que esquecemos tão rápido?',
          aula: [
            {
              titulo: 'Seu cérebro não é um HD — ele é um filtro',
              texto: 'Você esquece o que estudou ontem não por falta de capacidade, mas porque o cérebro apaga tudo o que parece inútil para economizar energia. Esse declínio rápido foi medido pela ciência e se chama Curva do Esquecimento.',
              exemplo: 'Se você lê uma página hoje e nunca mais pensa nela, em 2 ou 3 dias seu cérebro joga fora mais de 70% dos detalhes.',
              dica: 'Esquecer é o modo padrão do cérebro. Para guardar algo, você precisa mostrar que aquela informação importa.'
            },
            {
              titulo: 'Como avisar o cérebro que algo é importante',
              texto: 'Toda vez que você revisa um assunto pouco antes de esquecê-lo, o cérebro entende: "Opa, eu uso isso com frequência!" e reforça a memória.',
              exemplo: 'É como abrir uma trilha no mato: passar 1 vez mal deixa marca, mas passar de tempos em tempos transforma a trilha em estrada.',
              dica: 'Curva do Esquecimento = queda rápida da memória quando não há revisão.'
            }
          ],
          questoes: [
            {
              id: 'neuro-m1-q1',
              tipo: 'lacuna',
              enunciado: 'A tendência natural do cérebro de apagar informações rapidamente quando não revisamos é chamada de curva do ___.',
              opcoes: [],
              resposta_correta: 'esquecimento',
              dica_memoria: 'Pense no gráfico descendo rápido quando você não volta na trilha.',
              explicacao: 'A Curva do Esquecimento descreve como perdemos informações novas nas primeiras horas e dias se não fizermos revisões.',
              pontos_chave: []
            }
          ]
        },
        {
          titulo: 'Módulo 2: O segredo da Recuperação Ativa',
          aula: [
            {
              titulo: 'Reler engana o cérebro',
              texto: 'Quando você apenas relê um resumo grifado, a frase parece familiar e você sente que aprendeu. Os cientistas chamam isso de "ilusão de competência". Na hora da prova ou da prática, dá branco.',
              exemplo: 'É como assistir vídeos de alguém andando de bicicleta: parece fácil olhando, mas você só aprende quando sobe e pedala.',
              dica: 'Reconhecer uma frase lendo NÃO é o mesmo que conseguir lembrar dela sozinho.'
            },
            {
              titulo: 'Puxar da memória fortalece o aprendizado',
              texto: 'A Recuperação Ativa consiste em fechar o material e tentar lembrar a resposta usando apenas a cabeça — exatamente o que acontece quando você responde a uma pergunta sem cola.',
              exemplo: 'Mesmo quando você erra e depois vê a resposta certa, o esforço de tentar lembrar cria uma conexão muito mais forte do que reler 5 vezes.',
              dica: 'Esforço para lembrar = musculação para a memória.'
            }
          ],
          questoes: [
            {
              id: 'neuro-m2-q1',
              tipo: 'multipla_escolha',
              enunciado: 'Qual atitude realmente fortalece a memória de longo prazo segundo a Recuperação Ativa?',
              opcoes: [
                'Reler o texto grifado várias vezes seguidas',
                'Fechar o resumo e tentar lembrar a resposta sozinho',
                'Copiar o texto inteiro mudando a cor da caneta',
                'Ler o conteúdo apenas uma vez na véspera'
              ],
              resposta_correta: 'Fechar o resumo e tentar lembrar a resposta sozinho',
              dica_memoria: 'Lembre da bicicleta: você aprende pedalando (puxando da memória), não só olhando.',
              explicacao: 'Tentar recuperar a informação sem consultar o material força o cérebro a reconstruir o caminho neural, gerando retenção real.',
              pontos_chave: []
            }
          ]
        },
        {
          titulo: 'Módulo 3: Estudo Intercalado (Misturar para fixar)',
          aula: [
            {
              titulo: 'Por que estudar um único bloco por horas cansa?',
              texto: 'Quando você faz 20 exercícios idênticos seguidos, entra no piloto automático. Você acerta por repetição mecânica, sem precisar pensar qual técnica usar.',
              exemplo: 'Se um jogador de tênis só treina saque por 2 horas, ele acerta no treino — mas no jogo real, onde as jogadas vêm misturadas, ele trava.',
              dica: 'Treinar no piloto automático cria conforto agora, mas dificulta o uso real depois.'
            },
            {
              titulo: 'Como funciona o Estudo Intercalado',
              texto: 'Intercalar significa misturar tópicos ou matérias diferentes na mesma sessão — exatamente como o modo "Desafio Misto" deste app faz. Isso treina o cérebro a identificar qual conceito aplicar em cada situação.',
              exemplo: 'Em vez de 30 minutos só de Matemática, alternar perguntas de Matemática, História e Inglês mantém o cérebro alerta e melhora a distinção entre conceitos.',
              dica: 'Intercalação = embaralhar matérias diferentes para sair do piloto automático.'
            }
          ],
          questoes: [
            {
              id: 'neuro-m3-q1',
              tipo: 'resposta_curta',
              enunciado: 'Qual é o nome da técnica de misturar matérias ou tipos de problemas diferentes na mesma sessão de estudo?',
              opcoes: [],
              resposta_correta: 'intercalacao',
              dica_memoria: 'Pense em intercalar cartas de baralhos diferentes (ou Estudo Intercalado).',
              explicacao: 'A intercalação (interleaving) obriga o cérebro a escolher a estratégia certa a cada nova questão, evitando o piloto automático.',
              pontos_chave: []
            }
          ]
        },
        {
          titulo: 'Módulo 4: Fase Chefão — Método Feynman',
          aula: [
            {
              titulo: 'Se você não consegue explicar simples, ainda não dominou',
              texto: 'O físico Richard Feynman percebeu que o melhor teste para saber se você entendeu um assunto é tentar explicá-lo em 2 ou 3 frases simples, como se estivesse ensinando a um amigo iniciante.',
              exemplo: 'Sempre que você trava ou precisa usar palavras complicadas demais para explicar algo, acabou de descobrir exatamente onde está a lacuna no seu entendimento.',
              dica: 'Ensinar simples = prova definitiva de domínio.'
            },
            {
              titulo: 'Juntando com a Repetição Espaçada',
              texto: 'Neste app, depois que você aprende e acerta, o sistema agenda sua próxima revisão em intervalos crescentes: 1 dia, 3 dias, 7 dias, 14 dias e 30 dias. Assim você revisa pouco e lembra para sempre.',
              exemplo: 'Em vez de estudar 3 horas num único dia, 5 minutos espaçados ao longo do mês fixam o conteúdo sem cansaço.',
              dica: 'Revise perto de esquecer → o intervalo aumenta → a memória vira permanente.'
            }
          ],
          questoes: [
            {
              id: 'neuro-m4-q1',
              tipo: 'feynman',
              enunciado: 'Fase Chefão: Explique com suas próprias palavras, em 2 ou 3 frases, como a Repetição Espaçada vence a Curva do Esquecimento.',
              opcoes: [],
              resposta_correta: '',
              dica_memoria: 'Pense na trilha no mato: voltar pouco antes de fechar e aumentar o tempo entre as visitas.',
              explicacao: 'A Repetição Espaçada programa revisões logo antes de o cérebro esquecer o conteúdo. Cada vez que você lembra com sucesso, a memória fica mais forte e o intervalo até a próxima revisão aumenta (1, 3, 7, 14 e 30 dias).',
              pontos_chave: [
                'Revisar no momento próximo ao esquecimento',
                'Aumentar progressivamente o intervalo entre as revisões',
                'Transformar memórias frágeis em memória de longo prazo'
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'course-web-moderna',
      titulo: 'Como um App Web (PWA) Funciona',
      categoria: 'Tecnologia',
      descricao: 'Entenda do zero como este próprio aplicativo funciona no seu celular sem precisar de loja ou internet.',
      modulos: [
        {
          titulo: 'Módulo 1: A identidade do app (manifest.json)',
          aula: [
            {
              titulo: 'O crachá do seu aplicativo',
              texto: 'Um site comum abre com barra de endereços e abas do navegador. Para o Android entender que um site pode virar um aplicativo instalado, ele lê um arquivo chamado manifest.json.',
              exemplo: 'Dentro do manifest.json ficam o nome do app, o ícone da tela inicial, a cor do topo e o modo "standalone", que esconde a barra do navegador.',
              dica: 'Manifest = identidade visual e comportamento de app nativo.'
            }
          ],
          questoes: [
            {
              id: 'web-m1-q1',
              tipo: 'multipla_escolha',
              enunciado: 'Qual arquivo informa ao celular o nome, o ícone e o modo de tela cheia (standalone) de um PWA?',
              opcoes: ['manifest.json', 'styles.css', 'icon.svg', 'localStorage'],
              resposta_correta: 'manifest.json',
              dica_memoria: 'Manifest é o "crachá" que apresenta o app ao sistema operacional.',
              explicacao: 'O manifest.json define nome, ícones, cores de tema e o modo de exibição standalone do Progressive Web App.',
              pontos_chave: []
            }
          ]
        },
        {
          titulo: 'Módulo 2: Funcionando sem internet (Service Worker)',
          aula: [
            {
              titulo: 'O porteiro que guarda cópias offline',
              texto: 'Normalmente, se a internet cai, um site mostra o dinossauro do Chrome. O Service Worker é um script em segundo plano que guarda uma cópia dos arquivos do app no seu aparelho.',
              exemplo: 'Quando você abre o Noctis Study no modo avião, o Service Worker intercepta o pedido e entrega a cópia salva no cache instantaneamente.',
              dica: 'Service Worker = trabalhador em segundo plano que garante o modo offline.'
            }
          ],
          questoes: [
            {
              id: 'web-m2-q1',
              tipo: 'lacuna',
              enunciado: 'O arquivo em segundo plano responsável por guardar os arquivos em cache e fazer o PWA abrir sem internet é o ___.',
              opcoes: [],
              resposta_correta: 'service worker',
              dica_memoria: 'Worker = trabalhador que fica entre o app e a internet.',
              explicacao: 'O Service Worker intercepta requisições de rede e serve os arquivos do cache local quando não há conexão.',
              pontos_chave: []
            }
          ]
        },
        {
          titulo: 'Módulo 3: Salvando seu progresso no aparelho',
          aula: [
            {
              titulo: 'Por que este app não precisa de login nem servidor?',
              texto: 'Os navegadores modernos oferecem uma gaveta privada chamada localStorage. Tudo o que você faz aqui — XP, ofensiva, cursos e revisões — é salvo direto nessa gaveta do seu dispositivo.',
              exemplo: 'É por isso que existe o botão de Backup (.json): como seus dados vivem só no seu aparelho, o backup permite levar seu progresso para outro celular ou PC.',
              dica: 'localStorage = memória local permanente dentro do navegador.'
            }
          ],
          questoes: [
            {
              id: 'web-m3-q1',
              tipo: 'feynman',
              enunciado: 'Fase Chefão: Explique em 2 ou 3 frases por que este PWA funciona instalado no celular sem precisar de servidor ou internet.',
              opcoes: [],
              resposta_correta: '',
              dica_memoria: 'Lembre dos 3 ingredientes: crachá (manifest), porteiro offline (Service Worker) e gaveta local (localStorage).',
              explicacao: 'O manifest.json permite instalar o site como app nativo, o Service Worker guarda os arquivos em cache para abrir sem internet, e o localStorage salva todo o progresso direto no dispositivo sem depender de servidor.',
              pontos_chave: [
                'manifest.json define nome, ícone e modo standalone',
                'Service Worker faz cache para rodar offline',
                'localStorage salva os dados localmente no aparelho'
              ]
            }
          ]
        }
      ]
    }
  ];

  // Utilitários de data local
  function getTodayKey(offsetDays = 0) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&' + 'amp;')
      .replace(/</g, '&' + 'lt;')
      .replace(/>/g, '&' + 'gt;')
      .replace(/"/g, '&' + 'quot;')
      .replace(/'/g, '&' + '#39;');
  }

  function normalizeText(str) {
    return String(str ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[.,!?;:()\-_'"]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function questionKey(courseId, questionId) {
    return `${courseId}::${questionId}`;
  }

  function moduleKey(courseId, modIndex) {
    return `${courseId}::mod-${modIndex}`;
  }

  // Sintetizador Web Audio sutil (100% offline)
  let audioCtx = null;
  function playTone(type) {
    if (!state.settings.soundEnabled) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const playNote = (freq, start, duration, gainVal, wave = 'sine') => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
      };

      if (type === 'step') {
        playNote(440, now, 0.09, 0.04, 'sine');
      } else if (type === 'correct') {
        playNote(523.25, now, 0.16, 0.08, 'triangle');
        playNote(659.25, now + 0.08, 0.22, 0.09, 'triangle');
      } else if (type === 'wrong') {
        playNote(240, now, 0.16, 0.07, 'sine');
        playNote(195, now + 0.1, 0.22, 0.07, 'sine');
      } else if (type === 'finish') {
        playNote(523.25, now, 0.15, 0.08, 'triangle');
        playNote(659.25, now + 0.1, 0.15, 0.08, 'triangle');
        playNote(783.99, now + 0.2, 0.28, 0.09, 'triangle');
      }
    } catch (_) {}
  }

  // Estado Padrão & Persistência
  function createDefaultState() {
    return {
      courses: JSON.parse(JSON.stringify(SAMPLE_COURSES)),
      selectedCourseId: SAMPLE_COURSES[0].id,
      xp: 0,
      xpByCourse: {},
      lives: MAX_LIVES,
      studiedDates: [],
      completedModules: {},
      srs: {},
      totalReviews: 0,
      settings: {
        soundEnabled: true,
        livesEnabled: true
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        courses: Array.isArray(parsed.courses) && parsed.courses.length ? parsed.courses : base.courses
      };
    } catch (_) {
      return createDefaultState();
    }
  }

  let state = loadState();
  let editingCourseId = null;

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getCurrentStreak() {
    const set = new Set(state.studiedDates);
    let streak = 0;
    let offset = set.has(getTodayKey(0)) ? 0 : -1;
    while (set.has(getTodayKey(offset))) {
      streak++;
      offset--;
    }
    return streak;
  }

  function recordStudyToday() {
    const today = getTodayKey(0);
    if (!state.studiedDates.includes(today)) {
      state.studiedDates.push(today);
      state.studiedDates.sort();
    }
  }

  function getUserLevel() {
    return Math.floor(state.xp / 100) + 1;
  }

  // Algoritmo de Repetição Espaçada
  function updateSRS(qKey, outcome) {
    const existing = state.srs[qKey] || { level: 0, reps: 0 };
    let nextLevel = existing.level;
    let days = 1;

    if (outcome === 'again') {
      nextLevel = 0;
      days = 1;
    } else if (outcome === 'partial') {
      nextLevel = Math.max(1, existing.level);
      days = nextLevel >= 2 ? 3 : 1;
    } else {
      nextLevel = Math.min(5, existing.level + 1);
      const idx = Math.max(0, Math.min(SRS_INTERVALS.length - 1, nextLevel - 1));
      days = SRS_INTERVALS[idx];
    }

    state.srs[qKey] = {
      level: nextLevel,
      nextReview: getTodayKey(days),
      lastReviewed: getTodayKey(0),
      reps: (existing.reps || 0) + 1
    };
    state.totalReviews = (state.totalReviews || 0) + 1;
    saveState();
  }

  function getAllQuestionsFlat() {
    const list = [];
    state.courses.forEach((course) => {
      (course.modulos || []).forEach((mod, modIndex) => {
        (mod.questoes || []).forEach((q) => {
          list.push({
            kind: 'question',
            courseId: course.id,
            courseTitle: course.titulo,
            courseCategory: course.categoria || 'Geral',
            moduleIndex: modIndex,
            moduleTitle: mod.titulo || `Módulo ${modIndex + 1}`,
            qKey: questionKey(course.id, q.id),
            question: q
          });
        });
      });
    });
    return list;
  }

  function getDueQuestions() {
    const today = getTodayKey(0);
    return getAllQuestionsFlat().filter((item) => {
      const record = state.srs[item.qKey];
      return record && record.nextReview <= today;
    });
  }

  const $ = (id) => document.getElementById(id);

  function switchView(viewName) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = $(`view-${viewName}`);
    if (target) target.classList.add('active');

    document.body.classList.toggle('study-mode', viewName === 'study');

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === viewName);
    });

    if (viewName === 'home') renderHome();
    if (viewName === 'courses') renderCoursesManager();
    if (viewName === 'stats') renderStats();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderHud() {
    $('hudStreak').textContent = getCurrentStreak();
    $('hudXp').textContent = state.xp;
    $('hudLevel').textContent = getUserLevel();
    $('hudLives').textContent = state.settings.livesEnabled ? state.lives : '∞';
  }

  // ==================== TELA 1: INÍCIO (TRILHA) ====================
  function renderHome() {
    renderHud();

    const due = getDueQuestions();
    $('dueCountBadge').textContent = due.length;
    $('dueSummaryText').textContent = due.length
      ? `${due.length} ${due.length === 1 ? 'questão vencida pronta' : 'questões vencidas prontas'} para revisar hoje.`
      : 'Tudo em dia! Complete lições para agendar novas revisões.';
    $('btnDailyReview').disabled = due.length === 0;

    const selector = $('courseSelector');
    selector.innerHTML = '';

    if (!state.courses.some((c) => c.id === state.selectedCourseId)) {
      state.selectedCourseId = state.courses[0]?.id || null;
      saveState();
    }

    state.courses.forEach((course) => {
      const btn = document.createElement('button');
      btn.className = `course-chip ${course.id === state.selectedCourseId ? 'active' : ''}`;
      btn.textContent = course.titulo;
      btn.addEventListener('click', () => {
        state.selectedCourseId = course.id;
        saveState();
        renderHome();
      });
      selector.appendChild(btn);
    });

    const activeCourse = state.courses.find((c) => c.id === state.selectedCourseId);
    const banner = $('activeCourseBanner');
    const trail = $('moduleTrail');

    if (!activeCourse) {
      banner.innerHTML = '<h2>Nenhum curso cadastrado</h2><p>Vá na aba Cursos para importar seu primeiro arquivo JSON.</p>';
      trail.innerHTML = '';
      return;
    }

    banner.innerHTML = `
      <span class="course-banner-cat">${escapeHtml(activeCourse.categoria || 'Estudo Pessoal')}</span>
      <h2>${escapeHtml(activeCourse.titulo)}</h2>
      <p>${escapeHtml(activeCourse.descricao || '')}</p>
    `;

    trail.innerHTML = '';
    (activeCourse.modulos || []).forEach((mod, idx) => {
      const mKey = moduleKey(activeCourse.id, idx);
      const completed = Boolean(state.completedModules[mKey]);
      const lessonCount = Array.isArray(mod.aula) ? mod.aula.length : 0;
      const questionCount = (mod.questoes || []).length;
      const hasBoss = (mod.questoes || []).some((q) => q.tipo === 'feynman');

      const wrap = document.createElement('div');
      wrap.className = 'trail-node-wrap';

      if (idx > 0) {
        const line = document.createElement('div');
        line.className = 'trail-connector';
        wrap.appendChild(line);
      }

      const btn = document.createElement('button');
      btn.className = 'trail-node-btn';
      btn.innerHTML = `
        <div class="trail-orb ${completed ? 'completed' : ''}">${completed ? '✓' : idx + 1}</div>
        <div class="trail-info">
          <strong>${escapeHtml(mod.titulo || `Módulo ${idx + 1}`)}</strong>
          <div class="trail-meta">
            ${lessonCount ? `<span>📖 ${lessonCount} ${lessonCount === 1 ? 'lição' : 'lições'}</span>` : ''}
            <span>🎯 ${questionCount} ${questionCount === 1 ? 'desafio' : 'desafios'}</span>
            ${hasBoss ? '<span class="boss-tag">★ Feynman</span>' : ''}
            ${completed ? '<span>• Concluído</span>' : ''}
          </div>
        </div>
      `;
      btn.addEventListener('click', () => startModuleSession(activeCourse, idx));
      wrap.appendChild(btn);
      trail.appendChild(wrap);
    });
  }

  // ==================== MOTOR DE ESTUDO (AULA + PRÁTICA) ====================
  let session = null;

  function startSession(items, config) {
    if (!items.length) return;
    if (state.settings.livesEnabled && state.lives <= 0) {
      state.lives = MAX_LIVES;
      saveState();
    }

    const questionCount = items.filter((it) => it.kind === 'question').length;

    session = {
      mode: config.mode,
      title: config.title,
      courseId: config.courseId || null,
      moduleIndex: config.moduleIndex ?? null,
      showCourseBadge: Boolean(config.showCourseBadge),
      queue: items.map((it) => ({ ...it, isRetry: false })),
      totalSteps: items.length,
      completedSteps: 0,
      initialQuestionCount: questionCount,
      attempts: 0,
      firstTryCorrect: 0,
      xpEarned: 0,
      currentSelection: null,
      lastAnsweredItem: null,
      lastWasCorrect: false
    };

    $('lessonSummary').classList.add('hidden');
    $('questionCard').classList.remove('hidden');
    $('studyActions').classList.remove('hidden');
    $('feedbackDrawer').classList.add('hidden');
    switchView('study');
    renderCurrentItem();
  }

  function startModuleSession(course, modIndex) {
    const mod = course.modulos[modIndex];
    const items = [];

    // 1) Primeiro os cards de aula (ensino do zero)
    const lessons = Array.isArray(mod.aula) ? mod.aula : [];
    lessons.forEach((lesson, idx) => {
      items.push({
        kind: 'lesson',
        courseId: course.id,
        courseTitle: course.titulo,
        moduleIndex: modIndex,
        lessonIndex: idx,
        totalLessons: lessons.length,
        lesson
      });
    });

    // 2) Depois a pergunta prática do módulo
    (mod.questoes || []).forEach((q) => {
      items.push({
        kind: 'question',
        courseId: course.id,
        courseTitle: course.titulo,
        moduleIndex: modIndex,
        qKey: questionKey(course.id, q.id),
        question: q
      });
    });

    startSession(items, {
      mode: 'module',
      title: mod.titulo || `Módulo ${modIndex + 1}`,
      courseId: course.id,
      moduleIndex: modIndex,
      showCourseBadge: false
    });
  }

  function startDailyReviewSession() {
    const due = getDueQuestions();
    if (!due.length) return;
    startSession(due, {
      mode: 'review',
      title: 'Revisão do Dia',
      showCourseBadge: true
    });
  }

  function startMixedChallengeSession() {
    const all = getAllQuestionsFlat();
    if (!all.length) return;
    const requested = Number($('mixCountSelect').value) || 10;
    const shuffled = [...all].sort(() => Math.random() - 0.5);
    const picked = shuffled.slice(0, Math.min(requested, shuffled.length));

    startSession(picked, {
      mode: 'mixed',
      title: 'Desafio Misto',
      showCourseBadge: true
    });
  }

  function getTypeLabel(tipo) {
    const map = {
      multipla_escolha: '🎯 Prática • Múltipla Escolha',
      lacuna: '🎯 Prática • Complete a Lacuna',
      resposta_curta: '🎯 Prática • Resposta Curta',
      feynman: '★ Fase Chefão • Método Feynman'
    };
    return map[tipo] || 'Desafio';
  }

  function renderCurrentItem() {
    if (!session || !session.queue.length) {
      finishSession();
      return;
    }

    const item = session.queue[0];
    const pct = Math.min(100, Math.round((session.completedSteps / session.totalSteps) * 100));
    $('studyProgressBar').style.width = `${pct}%`;
    $('studyLivesDisplay').textContent = state.settings.livesEnabled ? `♥ ${state.lives}` : '♥ ∞';

    const courseBadge = $('studyCourseBadge');
    if (session.showCourseBadge) {
      courseBadge.textContent = item.courseTitle;
      courseBadge.classList.remove('hidden');
    } else {
      courseBadge.classList.add('hidden');
    }

    $('feedbackDrawer').classList.add('hidden');
    $('studyActions').classList.remove('hidden');

    if (item.kind === 'lesson') {
      renderLessonSlide(item);
    } else {
      renderQuestionSlide(item);
    }
  }

  function renderLessonSlide(item) {
    const l = item.lesson;
    const typeBadge = $('studyTypeBadge');
    typeBadge.textContent = `📖 Aprendendo (${item.lessonIndex + 1}/${item.totalLessons})`;
    typeBadge.className = 'tag-pill tag-lesson';
    $('studyRetryBadge').classList.add('hidden');

    $('questionPrompt').textContent = l.titulo || 'Conceito do Módulo';

    const dotsHtml = Array.from({ length: item.totalLessons }, (_, i) => {
      const cls = i < item.lessonIndex ? 'done' : i === item.lessonIndex ? 'active' : '';
      return `<span class="lesson-dot ${cls}"></span>`;
    }).join('');

    $('questionBody').innerHTML = `
      <div class="lesson-content">
        <p class="lesson-text">${escapeHtml(l.texto || '')}</p>
        ${
          l.exemplo
            ? `<div class="lesson-box lesson-box-example">
                <span class="lesson-box-label">✨ Na prática</span>
                <p>${escapeHtml(l.exemplo)}</p>
              </div>`
            : ''
        }
        ${
          l.dica
            ? `<div class="lesson-box lesson-box-tip">
                <span class="lesson-box-label">🧠 Para lembrar fácil</span>
                <p>${escapeHtml(l.dica)}</p>
              </div>`
            : ''
        }
        ${item.totalLessons > 1 ? `<div class="lesson-step-dots">${dotsHtml}</div>` : ''}
      </div>
    `;

    const isLastLesson = item.lessonIndex === item.totalLessons - 1;
    const checkBtn = $('btnCheckAnswer');
    checkBtn.disabled = false;
    checkBtn.textContent = isLastLesson ? 'Ir para o Desafio →' : 'Entendi, próximo →';
  }

  function renderQuestionSlide(item) {
    const q = item.question;
    session.currentSelection = null;

    const typeBadge = $('studyTypeBadge');
    typeBadge.textContent = getTypeLabel(q.tipo);
    typeBadge.className = 'tag-pill tag-type';
    $('studyRetryBadge').classList.toggle('hidden', !item.isRetry);

    const checkBtn = $('btnCheckAnswer');
    checkBtn.disabled = true;
    checkBtn.textContent = q.tipo === 'feynman' ? 'Conferir Pontos-Chave' : 'Verificar';

    const promptEl = $('questionPrompt');
    const bodyEl = $('questionBody');
    bodyEl.innerHTML = '';

    if (q.tipo === 'lacuna') {
      const safePrompt = escapeHtml(q.enunciado).replace(
        /_{2,}/g,
        '<span id="liveBlankSlot" class="blank-slot">...</span>'
      );
      promptEl.innerHTML = safePrompt;
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'study-input';
      input.placeholder = 'Digite a palavra ou termo que completa a lacuna...';
      input.autocomplete = 'off';
      input.addEventListener('input', () => {
        session.currentSelection = input.value;
        const slot = $('liveBlankSlot');
        if (slot) slot.textContent = input.value.trim() || '...';
        checkBtn.disabled = !input.value.trim();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !checkBtn.disabled) handleCheckAnswer();
      });
      bodyEl.appendChild(input);
      setTimeout(() => input.focus(), 60);
    } else if (q.tipo === 'resposta_curta') {
      promptEl.textContent = q.enunciado;
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'study-input';
      input.placeholder = 'Digite sua resposta curta...';
      input.autocomplete = 'off';
      input.addEventListener('input', () => {
        session.currentSelection = input.value;
        checkBtn.disabled = !input.value.trim();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !checkBtn.disabled) handleCheckAnswer();
      });
      bodyEl.appendChild(input);
      setTimeout(() => input.focus(), 60);
    } else if (q.tipo === 'feynman') {
      promptEl.textContent = q.enunciado;
      bodyEl.innerHTML = `
        <div class="feynman-banner">
          Explique o conceito que você acabou de aprender em 2 ou 3 frases simples, como se estivesse ensinando a alguém.
        </div>
      `;
      const textarea = document.createElement('textarea');
      textarea.className = 'study-textarea';
      textarea.rows = 4;
      textarea.placeholder = 'Escreva sua explicação com suas próprias palavras...';
      textarea.addEventListener('input', () => {
        session.currentSelection = textarea.value;
        checkBtn.disabled = textarea.value.trim().length < 10;
      });
      bodyEl.appendChild(textarea);

      const reviewContainer = document.createElement('div');
      reviewContainer.id = 'feynmanReviewBox';
      reviewContainer.className = 'feynman-review-box hidden';
      bodyEl.appendChild(reviewContainer);
      setTimeout(() => textarea.focus(), 60);
    } else {
      promptEl.textContent = q.enunciado;
      const grid = document.createElement('div');
      grid.className = 'options-grid';
      const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

      (q.opcoes || []).forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        btn.innerHTML = `
          <span class="option-letter">${letters[i] || i + 1}</span>
          <span>${escapeHtml(opt)}</span>
        `;
        btn.addEventListener('click', () => {
          grid.querySelectorAll('.option-btn').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
          session.currentSelection = opt;
          checkBtn.disabled = false;
        });
        grid.appendChild(btn);
      });
      bodyEl.appendChild(grid);
    }
  }

  function handleCheckAnswer() {
    if (!session || !session.queue.length) return;
    const item = session.queue[0];

    // Se for um card de aula, apenas avança para o próximo passo
    if (item.kind === 'lesson') {
      playTone('step');
      session.queue.shift();
      session.completedSteps++;
      renderCurrentItem();
      return;
    }

    const q = item.question;
    if (q.tipo === 'feynman') {
      showFeynmanSelfAssessment(item);
      return;
    }

    session.attempts++;
    let isCorrect = false;
    const isTyped = q.tipo === 'lacuna' || q.tipo === 'resposta_curta';

    if (isTyped) {
      isCorrect = normalizeText(session.currentSelection) === normalizeText(q.resposta_correta);
    } else {
      isCorrect = session.currentSelection === q.resposta_correta;
      document.querySelectorAll('.option-btn').forEach((btn) => {
        btn.disabled = true;
        const text = btn.querySelector('span:last-child').textContent;
        if (text === q.resposta_correta) btn.classList.add('correct');
        else if (btn.classList.contains('selected') && !isCorrect) btn.classList.add('wrong');
      });
    }

    const inputEl = $('questionBody').querySelector('input');
    if (inputEl) inputEl.disabled = true;

    session.lastAnsweredItem = item;
    session.lastWasCorrect = isCorrect;

    if (isCorrect) {
      playTone('correct');
      if (!item.isRetry) session.firstTryCorrect++;
      session.completedSteps++;
      addXp(20, item.courseId);
      updateSRS(item.qKey, 'good');
      session.queue.shift();
    } else {
      playTone('wrong');
      if (state.settings.livesEnabled) {
        state.lives = Math.max(0, state.lives - 1);
        saveState();
        $('studyLivesDisplay').textContent = `♥ ${state.lives}`;
      }
      updateSRS(item.qKey, 'again');
      const failed = session.queue.shift();
      session.queue.push({ ...failed, isRetry: true });
    }

    showFeedbackDrawer(item, isCorrect, isTyped);
  }

  function showFeedbackDrawer(item, isCorrect, allowOverride) {
    const q = item.question;
    $('studyActions').classList.add('hidden');

    const drawer = $('feedbackDrawer');
    drawer.classList.remove('hidden', 'is-correct', 'is-wrong');
    drawer.classList.add(isCorrect ? 'is-correct' : 'is-wrong');

    $('feedbackIcon').textContent = isCorrect ? '✓' : '✕';
    $('feedbackTitle').textContent = isCorrect ? 'Excelente! +20 XP' : 'Quase lá — vamos tentar de novo';

    const correctEl = $('feedbackCorrectAnswer');
    if (!isCorrect && q.resposta_correta) {
      correctEl.innerHTML = `Resposta esperada: <strong>${escapeHtml(q.resposta_correta)}</strong>`;
      correctEl.classList.remove('hidden');
    } else {
      correctEl.classList.add('hidden');
    }

    $('feedbackExplanation').textContent = q.explicacao || '';

    const tipBox = $('feedbackMemoryTip');
    if (!isCorrect && q.dica_memoria) {
      $('feedbackMemoryTipText').textContent = q.dica_memoria;
      tipBox.classList.remove('hidden');
    } else {
      tipBox.classList.add('hidden');
    }

    const markBtn = $('btnMarkAsRight');
    markBtn.classList.toggle('hidden', !(allowOverride && !isCorrect));
  }

  function handleMarkAsRight() {
    if (!session || !session.lastAnsweredItem || session.lastWasCorrect) return;
    const item = session.lastAnsweredItem;

    for (let i = session.queue.length - 1; i >= 0; i--) {
      if (session.queue[i].qKey === item.qKey) {
        session.queue.splice(i, 1);
        break;
      }
    }

    if (state.settings.livesEnabled && state.lives < MAX_LIVES) {
      state.lives++;
    }

    if (!item.isRetry) session.firstTryCorrect++;
    session.completedSteps++;
    session.lastWasCorrect = true;

    playTone('correct');
    addXp(20, item.courseId);
    updateSRS(item.qKey, 'good');
    saveState();

    $('studyLivesDisplay').textContent = state.settings.livesEnabled ? `♥ ${state.lives}` : '♥ ∞';
    const drawer = $('feedbackDrawer');
    drawer.classList.remove('is-wrong');
    drawer.classList.add('is-correct');
    $('feedbackIcon').textContent = '✓';
    $('feedbackTitle').textContent = 'Marcada como certa! +20 XP';
    $('btnMarkAsRight').classList.add('hidden');
  }

  function showFeynmanSelfAssessment(item) {
    const q = item.question;
    $('studyActions').classList.add('hidden');
    const textarea = $('questionBody').querySelector('textarea');
    if (textarea) textarea.disabled = true;

    const pointsHtml = (q.pontos_chave || []).length
      ? (q.pontos_chave || [])
          .map(
            (pt) => `
          <li>
            <input type="checkbox" />
            <span>${escapeHtml(pt)}</span>
          </li>`
          )
          .join('')
      : '<li><span>Compare sua explicação com a referência abaixo.</span></li>';

    const box = $('feynmanReviewBox');
    box.innerHTML = `
      <h4>Pontos-Chave para Conferir</h4>
      <ul class="keypoints-list">${pointsHtml}</ul>
      <h4>Explicação de Referência</h4>
      <p class="feedback-explanation">${escapeHtml(q.explicacao || '')}</p>
      ${
        q.dica_memoria
          ? `<div class="memory-tip"><span class="memory-tip-label">💡 Dica de Memória</span><p>${escapeHtml(q.dica_memoria)}</p></div>`
          : ''
      }
      <div class="feynman-eval-grid">
        <button class="btn btn-primary btn-sm" data-feynman="good">Expliquei bem</button>
        <button class="btn btn-secondary btn-sm" data-feynman="partial">Faltou algum ponto</button>
        <button class="btn btn-danger btn-sm" data-feynman="again">Preciso revisar</button>
      </div>
    `;
    box.classList.remove('hidden');

    box.querySelectorAll('[data-feynman]').forEach((btn) => {
      btn.addEventListener('click', () => handleFeynmanChoice(item, btn.dataset.feynman));
    });
  }

  function handleFeynmanChoice(item, choice) {
    session.attempts++;
    const current = session.queue.shift();

    if (choice === 'good') {
      playTone('correct');
      if (!item.isRetry) session.firstTryCorrect++;
      session.completedSteps++;
      addXp(30, item.courseId);
      updateSRS(item.qKey, 'good');
    } else if (choice === 'partial') {
      playTone('correct');
      session.completedSteps++;
      addXp(15, item.courseId);
      updateSRS(item.qKey, 'partial');
    } else {
      playTone('wrong');
      updateSRS(item.qKey, 'again');
      session.queue.push({ ...current, isRetry: true });
    }

    renderCurrentItem();
  }

  function handleNextQuestion() {
    if (state.settings.livesEnabled && state.lives <= 0 && session.queue.length > 0) {
      $('noLivesModal').classList.remove('hidden');
      return;
    }
    renderCurrentItem();
  }

  function addXp(amount, courseId) {
    state.xp += amount;
    session.xpEarned += amount;
    if (courseId) {
      state.xpByCourse[courseId] = (state.xpByCourse[courseId] || 0) + amount;
    }
    saveState();
  }

  function finishSession() {
    playTone('finish');
    recordStudyToday();

    if (session.mode === 'module' && session.courseId !== null && session.moduleIndex !== null) {
      state.completedModules[moduleKey(session.courseId, session.moduleIndex)] = true;
    }

    saveState();
    renderHud();

    $('studyProgressBar').style.width = '100%';
    $('questionCard').classList.add('hidden');
    $('studyActions').classList.add('hidden');
    $('feedbackDrawer').classList.add('hidden');

    const acc = session.initialQuestionCount
      ? Math.round((session.firstTryCorrect / session.initialQuestionCount) * 100)
      : 100;
    const streak = getCurrentStreak();

    $('summaryTitle').textContent = `${session.title} concluído!`;
    $('summarySubtitle').textContent = 'Seu progresso e a próxima revisão espaçada foram salvos.';
    $('summaryXp').textContent = `+${session.xpEarned} XP`;
    $('summaryAccuracy').textContent = `${acc}%`;
    $('summaryStreak').textContent = `${streak} ${streak === 1 ? 'dia' : 'dias'}`;
    $('lessonSummary').classList.remove('hidden');
  }

  // ==================== GERENCIAR CURSOS & BACKUP ====================
  function showStatus(elId, message, isError = false) {
    const el = $(elId);
    el.textContent = message;
    el.className = `status-msg ${isError ? 'err' : 'ok'}`;
    el.classList.remove('hidden');
  }

  function validateCourseJson(data) {
    if (!data || typeof data !== 'object') throw new Error('O JSON precisa ser um objeto válido.');
    if (!data.titulo || typeof data.titulo !== 'string') throw new Error('Campo obrigatório ausente: "titulo".');
    if (!Array.isArray(data.modulos) || data.modulos.length === 0) {
      throw new Error('O curso precisa ter pelo menos 1 módulo em "modulos".');
    }

    const allowedTypes = ['multipla_escolha', 'lacuna', 'resposta_curta', 'feynman'];
    data.modulos.forEach((mod, mi) => {
      if (mod.aula && !Array.isArray(mod.aula)) {
        throw new Error(`O campo "aula" do módulo ${mi + 1} precisa ser uma lista.`);
      }
      if (!Array.isArray(mod.questoes) || mod.questoes.length === 0) {
        throw new Error(`O módulo ${mi + 1} precisa conter ao menos 1 questão em "questoes".`);
      }
      mod.questoes.forEach((q, qi) => {
        if (!q.id) q.id = `m${mi + 1}-q${qi + 1}`;
        if (!allowedTypes.includes(q.tipo)) {
          throw new Error(`Tipo inválido "${q.tipo}" no módulo ${mi + 1}, questão ${qi + 1}.`);
        }
        if (!q.enunciado) {
          throw new Error(`Enunciado ausente no módulo ${mi + 1}, questão ${qi + 1}.`);
        }
      });
    });

    return {
      id: data.id || `course-${Date.now()}`,
      titulo: data.titulo.trim(),
      categoria: (data.categoria || 'Geral').trim(),
      descricao: (data.descricao || '').trim(),
      modulos: data.modulos
    };
  }

  function handleSaveCourse() {
    const raw = $('courseJsonInput').value.trim();
    if (!raw) {
      showStatus('importMessage', 'Cole um JSON ou selecione um arquivo .json antes de importar.', true);
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      const course = validateCourseJson(parsed);

      if (editingCourseId) {
        course.id = editingCourseId;
        const idx = state.courses.findIndex((c) => c.id === editingCourseId);
        if (idx >= 0) state.courses[idx] = course;
        editingCourseId = null;
        $('editorHeading').textContent = 'Adicionar Curso (JSON)';
        $('btnSaveCourse').textContent = 'Importar Curso';
        $('btnCancelEdit').classList.add('hidden');
        showStatus('importMessage', `Curso "${course.titulo}" atualizado com sucesso!`);
      } else {
        state.courses.push(course);
        state.selectedCourseId = course.id;
        showStatus('importMessage', `Curso "${course.titulo}" importado e pronto na trilha!`);
      }

      $('courseJsonInput').value = '';
      saveState();
      renderCoursesManager();
      renderHud();
    } catch (err) {
      showStatus('importMessage', `Erro no JSON: ${err.message}`, true);
    }
  }

  function restoreUpdatedSampleCourses() {
    const sampleIds = new Set(SAMPLE_COURSES.map((c) => c.id));
    const userCustomCourses = state.courses.filter((c) => !sampleIds.has(c.id));
    state.courses = [...JSON.parse(JSON.stringify(SAMPLE_COURSES)), ...userCustomCourses];
    state.selectedCourseId = SAMPLE_COURSES[0].id;
    saveState();
    renderCoursesManager();
    showStatus('importMessage', 'Cursos de exemplo atualizados para o modo Aula + 1 Desafio por módulo!');
  }

  function renderCoursesManager() {
    $('toggleSound').checked = state.settings.soundEnabled;
    $('toggleLives').checked = state.settings.livesEnabled;

    const list = $('managedCoursesList');
    list.innerHTML = '';

    if (!state.courses.length) {
      list.innerHTML = '<p class="muted">Nenhum curso instalado no momento.</p>';
    } else {
      state.courses.forEach((course) => {
        const totalQ = (course.modulos || []).reduce((acc, m) => acc + (m.questoes || []).length, 0);
        const totalL = (course.modulos || []).reduce((acc, m) => acc + (Array.isArray(m.aula) ? m.aula.length : 0), 0);
        const row = document.createElement('div');
        row.className = 'managed-item';
        row.innerHTML = `
          <div>
            <strong>${escapeHtml(course.titulo)}</strong>
            <p class="muted">${escapeHtml(course.categoria || 'Geral')} • ${(course.modulos || []).length} módulos • ${totalL} lições • ${totalQ} desafios</p>
          </div>
          <div class="managed-item-actions">
            <button class="btn btn-secondary btn-sm" data-edit="${escapeHtml(course.id)}">Editar</button>
            <button class="btn btn-danger btn-sm" data-delete="${escapeHtml(course.id)}">Excluir</button>
          </div>
        `;
        list.appendChild(row);
      });

      list.querySelectorAll('[data-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const course = state.courses.find((c) => c.id === btn.dataset.edit);
          if (!course) return;
          editingCourseId = course.id;
          $('editorHeading').textContent = `Editando: ${course.titulo}`;
          $('btnSaveCourse').textContent = 'Salvar Alterações';
          $('btnCancelEdit').classList.remove('hidden');
          $('courseJsonInput').value = JSON.stringify(course, null, 2);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });

      list.querySelectorAll('[data-delete]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const course = state.courses.find((c) => c.id === btn.dataset.delete);
          if (!course) return;
          if (!confirm(`Excluir o curso "${course.titulo}"?`)) return;
          state.courses = state.courses.filter((c) => c.id !== course.id);
          if (state.selectedCourseId === course.id) {
            state.selectedCourseId = state.courses[0]?.id || null;
          }
          saveState();
          renderCoursesManager();
        });
      });
    }

    // Botão para atualizar os cursos de exemplo sem apagar cursos próprios ou XP
    const restoreWrap = document.createElement('div');
    restoreWrap.className = 'restore-samples-wrap';
    restoreWrap.innerHTML = `
      <button id="btnRestoreSamples" class="btn btn-ghost btn-sm">
        ↻ Atualizar cursos de exemplo (modo Aula + 1 Desafio)
      </button>
    `;
    list.appendChild(restoreWrap);
    $('btnRestoreSamples').addEventListener('click', restoreUpdatedSampleCourses);
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `noctis-study-backup-${getTodayKey(0)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showStatus('backupMessage', 'Backup exportado com sucesso!');
  }

  function importBackup(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed.courses) || typeof parsed.xp !== 'number') {
          throw new Error('Arquivo não corresponde a um backup válido do Noctis Study.');
        }
        state = { ...createDefaultState(), ...parsed };
        saveState();
        renderHud();
        renderCoursesManager();
        showStatus('backupMessage', 'Backup restaurado com sucesso!');
      } catch (err) {
        showStatus('backupMessage', `Falha ao importar backup: ${err.message}`, true);
      }
    };
    reader.readAsText(file);
  }

  // ==================== ESTATÍSTICAS ====================
  function renderStats() {
    const mastered = Object.values(state.srs).filter((r) => (r.level || 0) >= 3).length;
    const streak = getCurrentStreak();

    $('statMastered').textContent = mastered;
    $('statStreak').textContent = `${streak} ${streak === 1 ? 'dia' : 'dias'}`;
    $('statTotalXp').textContent = state.xp;
    $('statReviews').textContent = state.totalReviews || 0;

    const cal = $('studyCalendar');
    cal.innerHTML = '';
    const studiedSet = new Set(state.studiedDates);

    for (let offset = -27; offset <= 0; offset++) {
      const key = getTodayKey(offset);
      const dayNum = Number(key.slice(-2));
      const cell = document.createElement('div');
      cell.className = `cal-day ${studiedSet.has(key) ? 'studied' : ''} ${offset === 0 ? 'today' : ''}`;
      cell.title = key;
      cell.textContent = dayNum;
      cal.appendChild(cell);
    }

    const xpList = $('xpBySubjectList');
    xpList.innerHTML = '';
    const maxXp = Math.max(50, ...state.courses.map((c) => state.xpByCourse[c.id] || 0));

    if (!state.courses.length) {
      xpList.innerHTML = '<p class="muted">Importe um curso para acompanhar o XP por matéria.</p>';
      return;
    }

    state.courses.forEach((course) => {
      const xp = state.xpByCourse[course.id] || 0;
      const pct = Math.round((xp / maxXp) * 100);
      const item = document.createElement('div');
      item.innerHTML = `
        <div class="subject-bar-head">
          <span>${escapeHtml(course.titulo)}</span>
          <strong>${xp} XP</strong>
        </div>
        <div class="subject-bar-track">
          <div class="subject-bar-fill" style="width: ${pct}%"></div>
        </div>
      `;
      xpList.appendChild(item);
    });
  }

  // ==================== EVENTOS E INICIALIZAÇÃO ====================
  function bindEvents() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => switchView(el.dataset.nav));
    });

    $('btnDailyReview').addEventListener('click', startDailyReviewSession);
    $('btnMixedChallenge').addEventListener('click', startMixedChallengeSession);

    $('hudLivesBtn').addEventListener('click', () => {
      if (!state.settings.livesEnabled) return;
      if (state.lives < MAX_LIVES) {
        state.lives = MAX_LIVES;
        saveState();
        renderHud();
      }
    });

    $('btnExitStudy').addEventListener('click', () => {
      session = null;
      switchView('home');
    });

    $('btnCheckAnswer').addEventListener('click', handleCheckAnswer);
    $('btnNextQuestion').addEventListener('click', handleNextQuestion);
    $('btnMarkAsRight').addEventListener('click', handleMarkAsRight);
    $('btnFinishSummary').addEventListener('click', () => {
      session = null;
      switchView('home');
    });

    $('btnRefillLives').addEventListener('click', () => {
      state.lives = MAX_LIVES;
      saveState();
      $('noLivesModal').classList.add('hidden');
      renderCurrentItem();
    });
    $('btnLeaveNoLives').addEventListener('click', () => {
      $('noLivesModal').classList.add('hidden');
      session = null;
      switchView('home');
    });

    $('btnSaveCourse').addEventListener('click', handleSaveCourse);
    $('btnCancelEdit').addEventListener('click', () => {
      editingCourseId = null;
      $('editorHeading').textContent = 'Adicionar Curso (JSON)';
      $('btnSaveCourse').textContent = 'Importar Curso';
      $('btnCancelEdit').classList.add('hidden');
      $('courseJsonInput').value = '';
    });

    $('courseFileInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        $('courseJsonInput').value = reader.result;
        showStatus('importMessage', `Arquivo "${file.name}" carregado. Clique em Importar Curso.`);
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    const formattedTemplate = JSON.stringify(JSON_TEMPLATE, null, 2);
    $('jsonModelPreview').textContent = formattedTemplate;

    $('btnShowJsonModel').addEventListener('click', () => {
      $('jsonModelModal').classList.remove('hidden');
    });
    $('btnCloseModal').addEventListener('click', () => {
      $('jsonModelModal').classList.add('hidden');
    });
    $('btnCopyJsonModel').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(formattedTemplate);
        $('btnCopyJsonModel').textContent = 'Copiado!';
        setTimeout(() => ($('btnCopyJsonModel').textContent = 'Copiar Modelo'), 1800);
      } catch (_) {}
    });
    $('btnUseJsonModel').addEventListener('click', () => {
      $('courseJsonInput').value = formattedTemplate;
      $('jsonModelModal').classList.add('hidden');
    });

    $('toggleSound').addEventListener('change', (e) => {
      state.settings.soundEnabled = e.target.checked;
      saveState();
    });

    $('toggleLives').addEventListener('change', (e) => {
      state.settings.livesEnabled = e.target.checked;
      if (state.settings.livesEnabled && state.lives <= 0) state.lives = MAX_LIVES;
      saveState();
      renderHud();
    });

    $('btnExportBackup').addEventListener('click', exportBackup);
    $('backupFileInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) importBackup(file);
      e.target.value = '';
    });
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    });
  }

function buildWildcardPrompt(moduleCount) {
    return `Atue como um especialista em design instrucional e neurociência da aprendizagem.
Analise os arquivos que estou anexando (PDF, TXT, slides, anotações) — ou o tema que vou informar abaixo — e crie um curso completo do zero em formato JSON pronto para importar no meu app de estudos.

REGRAS OBRIGATÓRIAS:
1. Divida o conteúdo em EXATAMENTE ${moduleCount} módulos progressivos (do básico ao avançado, ensinando de forma clara para iniciantes).
2. Cada módulo deve começar com o campo "aula" contendo de 1 a 3 cards curtos que ensinam o tópico com linguagem simples, um exemplo prático do dia a dia e uma dica curta para memorizar fácil.
3. Cada módulo deve conter EXATAMENTE 1 questão no campo "questoes" para praticar o que acabou de ser ensinado naquele módulo.
4. Varie os tipos de questão ao longo dos módulos usando:
   - "multipla_escolha" (4 opções claras em "opcoes" e resposta exata em "resposta_correta")
   - "lacuna" (use ___ no enunciado e uma palavra/termo curto em "resposta_correta")
   - "resposta_curta" (resposta direta de 1 a 3 palavras em "resposta_correta")
   - "feynman" (use obrigatoriamente no último módulo como Fase Chefão — e, se o curso tiver 6 ou mais módulos, também no meio do curso — pedindo para explicar com as próprias palavras e preenchendo "pontos_chave" com 3 a 4 itens essenciais).
5. Retorne APENAS o código JSON puro e válido, sem texto antes ou depois e sem comentários.

ESTRUTURA EXATA DO JSON:
{
  "titulo": "Nome do Curso",
  "categoria": "Categoria",
  "descricao": "Resumo curto do que o aluno vai aprender.",
  "modulos": [
    {
      "titulo": "Módulo 1: Título do Tópico",
      "aula": [
        {
          "titulo": "Título curto do conceito",
          "texto": "Explicação clara e direta do zero.",
          "exemplo": "Analogia ou exemplo prático fácil de visualizar.",
          "dica": "Frase curta ou mnemônico para fixar."
        }
      ],
      "questoes": [
        {
          "id": "mod1-q1",
          "tipo": "multipla_escolha",
          "enunciado": "Pergunta clara sobre o módulo.",
          "opcoes": ["Opção A", "Opção B", "Opção C", "Opção D"],
          "resposta_correta": "Opção A",
          "dica_memoria": "Associação visual ou mnemônico exibido se o aluno errar.",
          "explicacao": "Justificativa curta exibida após responder.",
          "pontos_chave": []
        }
      ]
    }
  ]
}

[Opcional: se não anexou arquivo, escreva o tema desejado aqui]`;
  }

  function initPromptGenerator() {
    const input = $('promptModuleCount');
    const preview = $('wildcardPromptPreview');
    const btnMinus = $('btnModMinus');
    const btnPlus = $('btnModPlus');
    const btnCopy = $('btnCopyWildcardPrompt');
    if (!input || !preview) return;

    const updatePreview = () => {
      let val = parseInt(input.value, 10);
      if (Number.isNaN(val) || val < 1) val = 1;
      if (val > 30) val = 30;
      input.value = val;
      preview.textContent = buildWildcardPrompt(val);
    };

    btnMinus.addEventListener('click', () => {
      input.value = Math.max(1, (parseInt(input.value, 10) || 6) - 1);
      updatePreview();
    });

    btnPlus.addEventListener('click', () => {
      input.value = Math.min(30, (parseInt(input.value, 10) || 6) + 1);
      updatePreview();
    });

    input.addEventListener('change', updatePreview);
    input.addEventListener('input', () => {
      const val = parseInt(input.value, 10);
      if (!Number.isNaN(val) && val >= 1 && val <= 30) {
        preview.textContent = buildWildcardPrompt(val);
      }
    });

    btnCopy.addEventListener('click', async () => {
      const text = preview.textContent;
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        const temp = document.createElement('textarea');
        temp.value = text;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      btnCopy.textContent = '✓ Prompt Copiado!';
      setTimeout(() => {
        btnCopy.textContent = '📋 Copiar Prompt';
      }, 2000);
    });

    updatePreview();
  }

  bindEvents();
  initPromptGenerator();
  renderHome();
})();
