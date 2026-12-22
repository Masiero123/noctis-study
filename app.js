(() => {
  'use strict';

  const STORAGE_KEY = 'noctis_study_state_v1';
  const SRS_INTERVALS = [1, 3, 7, 14, 30]; // dias por nível (nível 0 = 1d, 1 = 1d, 2 = 3d, 3 = 7d, 4 = 14d, 5+ = 30d)
  const MAX_LIVES = 5;

  // Modelo de JSON exibido na tela de importação
  const JSON_TEMPLATE = {
    titulo: 'Fundamentos de Astronomia',
    categoria: 'Ciências',
    descricao: 'Conceitos essenciais sobre o Sistema Solar, estrelas e gravidade.',
    modulos: [
      {
        titulo: 'Módulo 1: Sistema Solar',
        questoes: [
          {
            id: 'astro-1',
            tipo: 'multipla_escolha',
            enunciado: 'Qual planeta do Sistema Solar possui o maior número de anéis visíveis e menor densidade que a água?',
            opcoes: ['Júpiter', 'Saturno', 'Urano', 'Netuno'],
            resposta_correta: 'Saturno',
            dica_memoria: 'Lembre-se de Saturno como uma boia com anéis flutuando em uma piscina gigante.',
            explicacao: 'Saturno é composto majoritariamente por hidrogênio e hélio, resultando em densidade média menor que a da água.',
            pontos_chave: []
          },
          {
            id: 'astro-2',
            tipo: 'lacuna',
            enunciado: 'A força que mantém os planetas em órbita ao redor do Sol é a ___.',
            opcoes: [],
            resposta_correta: 'gravidade',
            dica_memoria: 'Maçã de Newton caindo = mesma força que prende a Lua e os planetas.',
            explicacao: 'A gravidade atrai massas entre si, equilibrando a inércia orbital dos planetas.',
            pontos_chave: []
          },
          {
            id: 'astro-3',
            tipo: 'resposta_curta',
            enunciado: 'Qual é o nome da galáxia onde o Sistema Solar está localizado?',
            opcoes: [],
            resposta_correta: 'Via Láctea',
            dica_memoria: 'Láctea vem de leite — os antigos viam uma faixa esbranquiçada no céu noturno.',
            explicacao: 'O Sistema Solar orbita um dos braços espirais da galáxia Via Láctea.',
            pontos_chave: []
          },
          {
            id: 'astro-4',
            tipo: 'feynman',
            enunciado: 'Explique com suas próprias palavras por que temos estações do ano na Terra.',
            opcoes: [],
            resposta_correta: '',
            dica_memoria: 'Não é distância do Sol, é o eixo inclinado em 23,5°.',
            explicacao: 'As estações ocorrem por causa da inclinação do eixo da Terra (23,5°) durante sua translação ao redor do Sol, alterando o ângulo de incidência da luz solar nos hemisférios.',
            pontos_chave: [
              'Inclinação do eixo terrestre (~23,5 graus)',
              'Movimento de translação ao redor do Sol',
              'Variação na incidência direta de luz solar em cada hemisfério'
            ]
          }
        ]
      }
    ]
  };

  // Cursos de exemplo pré-carregados (permitem testar Trilha, Feynman e Desafio Misto imediatamente)
  const SAMPLE_COURSES = [
    {
      id: 'course-neuro-estudo',
      titulo: 'Ciência da Aprendizagem',
      categoria: 'Produtividade',
      descricao: 'Domine os mecanismos científicos da memória de longo prazo e técnicas de estudo eficazes.',
      modulos: [
        {
          titulo: 'Módulo 1: Memória & Recuperação Ativa',
          questoes: [
            {
              id: 'neuro-1',
              tipo: 'multipla_escolha',
              enunciado: 'Qual prática gera maior retenção de longo prazo segundo a neurociência cognitiva?',
              opcoes: [
                'Reler o texto grifado várias vezes',
                'Tentar lembrar a resposta sem consultar o material',
                'Copiar o resumo palavra por palavra',
                'Estudar tudo em uma única maratona de 6 horas'
              ],
              resposta_correta: 'Tentar lembrar a resposta sem consultar o material',
              dica_memoria: 'Músculo cresce com esforço: forçar o cérebro a puxar a informação fortalece a sinapse.',
              explicacao: 'A Recuperação Ativa (efeito de testagem) reconsolida os caminhos neurais muito melhor que a releitura passiva.',
              pontos_chave: []
            },
            {
              id: 'neuro-2',
              tipo: 'lacuna',
              enunciado: 'A tendência natural do cérebro de perder informações rapidamente sem revisão é chamada de curva do ___.',
              opcoes: [],
              resposta_correta: 'esquecimento',
              dica_memoria: 'Descrita por Hermann Ebbinghaus: sem revisão, o gráfico despenca.',
              explicacao: 'A Curva do Esquecimento mostra que perdemos grande parte de um conteúdo novo nas primeiras 24 a 72 horas sem revisões espaçadas.',
              pontos_chave: []
            },
            {
              id: 'neuro-3',
              tipo: 'resposta_curta',
              enunciado: 'Qual é o nome do fenômeno em que misturar matérias diferentes em uma sessão melhora a capacidade de distinguir conceitos?',
              opcoes: [],
              resposta_correta: 'intercalacao',
              dica_memoria: 'Pense em intercalar cartas de baralhos diferentes (Interleaving).',
              explicacao: 'O estudo intercalado (interleaving) obriga o cérebro a identificar qual estratégia aplicar em cada problema.',
              pontos_chave: []
            },
            {
              id: 'neuro-4',
              tipo: 'feynman',
              enunciado: 'Fase Chefão: Explique em 2 ou 3 frases como a Repetição Espaçada vence a Curva do Esquecimento.',
              opcoes: [],
              resposta_correta: '',
              dica_memoria: 'Revise bem perto da hora de esquecer e aumente o intervalo cada vez mais.',
              explicacao: 'A Repetição Espaçada agenda revisões pouco antes de o conteúdo ser esquecido. Cada recuperação bem-sucedida torna o traço de memória mais estável, permitindo intervalos cada vez maiores (1, 3, 7, 14, 30 dias).',
              pontos_chave: [
                'Revisar no momento próximo ao esquecimento',
                'Aumentar progressivamente o intervalo entre revisões',
                'Fortalecer a consolidação da memória de longo prazo'
              ]
            }
          ]
        },
        {
          titulo: 'Módulo 2: Consolidação & Sono',
          questoes: [
            {
              id: 'neuro-5',
              tipo: 'multipla_escolha',
              enunciado: 'Qual região cerebral atua como uma "estação temporária" essencial para transferir novas memórias para o neocórtex durante o sono?',
              opcoes: ['Cerebelo', 'Hipocampo', 'Bulbo', 'Tálamo'],
              resposta_correta: 'Hipocampo',
              dica_memoria: 'Hipocampo tem formato de cavalo-marinho que "carrega" memórias novas.',
              explicacao: 'O hipocampo reativa padrões neurais aprendidos durante o dia, consolidando-os no córtex durante o sono profundo.',
              pontos_chave: []
            },
            {
              id: 'neuro-6',
              tipo: 'lacuna',
              enunciado: 'Alternar entre o modo focado e o modo ___ ajuda o cérebro a criar conexões criativas sobre problemas difíceis.',
              opcoes: [],
              resposta_correta: 'difuso',
              dica_memoria: 'Foco = lanterna estreita; Difuso = luz espalhada quando você caminha ou descansa.',
              explicacao: 'No modo difuso, redes neurais amplas trabalham em segundo plano conectando ideias distantes.',
              pontos_chave: []
            },
            {
              id: 'neuro-7',
              tipo: 'feynman',
              enunciado: 'Fase Chefão: Explique por que dormir bem após estudar é parte ativa do aprendizado e não tempo perdido.',
              opcoes: [],
              resposta_correta: '',
              dica_memoria: 'O sono salva o arquivo da RAM (hipocampo) para o HD (neocórtex).',
              explicacao: 'Durante o sono, o cérebro limpa metabólitos acumulados e reativa as sinapses usadas no estudo, transferindo memórias frágeis do hipocampo para redes estáveis no córtex.',
              pontos_chave: [
                'Consolidação neural de memórias recentes',
                'Transferência do hipocampo para o neocórtex',
                'Restauração da atenção e capacidade cognitiva'
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'course-web-moderna',
      titulo: 'Fundamentos da Web & PWA',
      categoria: 'Tecnologia',
      descricao: 'Conceitos práticos sobre navegadores, armazenamento offline e aplicações web instaláveis.',
      modulos: [
        {
          titulo: 'Módulo 1: Arquitetura Offline',
          questoes: [
            {
              id: 'web-1',
              tipo: 'multipla_escolha',
              enunciado: 'Qual arquivo permite interceptar requisições de rede e servir arquivos em cache quando o usuário está offline?',
              opcoes: ['manifest.json', 'service-worker.js', 'robots.txt', 'package.json'],
              resposta_correta: 'service-worker.js',
              dica_memoria: 'Worker = trabalhador em segundo plano que intercepta a rede.',
              explicacao: 'O Service Worker atua como um proxy programável no navegador, viabilizando cache e funcionamento offline.',
              pontos_chave: []
            },
            {
              id: 'web-2',
              tipo: 'lacuna',
              enunciado: 'Para salvar dados simples em pares chave-valor no navegador de forma persistente, usamos a API ___.',
              opcoes: [],
              resposta_correta: 'localStorage',
              dica_memoria: 'Local (fica no dispositivo) + Storage (armazenamento).',
              explicacao: 'O localStorage persiste strings no navegador mesmo após fechar a aba ou reiniciar o dispositivo.',
              pontos_chave: []
            },
            {
              id: 'web-3',
              tipo: 'feynman',
              enunciado: 'Fase Chefão: Explique o que transforma um site comum em um Progressive Web App (PWA) instalável.',
              opcoes: [],
              resposta_correta: '',
              dica_memoria: 'Três pilares: HTTPS, Manifest (identidade) e Service Worker (offline).',
              explicacao: 'Um PWA combina um Web App Manifest (ícone, nome e modo standalone), um Service Worker para cache offline e entrega via HTTPS, permitindo instalação com experiência semelhante a um app nativo.',
              pontos_chave: [
                'Arquivo manifest.json (nome, ícone, modo standalone)',
                'Service Worker para cache e uso offline',
                'Servido em contexto seguro (HTTPS ou localhost)'
              ]
            }
          ]
        }
      ]
    }
  ];

  // Utilitários de data local (evita bugs de fuso horário UTC)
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

  // Sintetizador Web Audio sutil (funciona 100% offline, sem MP3 externos)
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

      if (type === 'correct') {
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
    } catch (_) {
      // Silencia erros de áudio caso o navegador bloqueie
    }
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
      srs: {}, // key -> { level, nextReview: 'YYYY-MM-DD', lastReviewed, reps }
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

  // Cálculo de Ofensiva e Nível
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
    // outcome: 'good' | 'partial' | 'again'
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
      // Acertou: avança nível -> intervalos 1d, 3d, 7d, 14d, 30d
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

  // Referências DOM
  const $ = (id) => document.getElementById(id);

  // Navegação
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

  // Renderização HUD Superior
  function renderHud() {
    $('hudStreak').textContent = getCurrentStreak();
    $('hudXp').textContent = state.xp;
    $('hudLevel').textContent = getUserLevel();
    $('hudLives').textContent = state.settings.livesEnabled ? state.lives : '∞';
  }

  // Renderização Tela 1: Início / Trilha
  function renderHome() {
    renderHud();

    // Revisão do Dia
    const due = getDueQuestions();
    $('dueCountBadge').textContent = due.length;
    $('dueSummaryText').textContent = due.length
      ? `${due.length} ${due.length === 1 ? 'questão vencida pronta' : 'questões vencidas prontas'} para revisar hoje.`
      : 'Tudo em dia! Complete lições para agendar novas revisões.';
    $('btnDailyReview').disabled = due.length === 0;

    // Seletor de Cursos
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
            <span>${(mod.questoes || []).length} desafios</span>
            ${hasBoss ? '<span class="boss-tag">★ Fase Chefão Feynman</span>' : ''}
            ${completed ? '<span>• Concluído</span>' : ''}
          </div>
        </div>
      `;
      btn.addEventListener('click', () => startModuleSession(activeCourse, idx));
      wrap.appendChild(btn);
      trail.appendChild(wrap);
    });
  }

  // ==================== MOTOR DE ESTUDO ====================
  let session = null;

  function startSession(items, config) {
    if (!items.length) return;
    if (state.settings.livesEnabled && state.lives <= 0) {
      state.lives = MAX_LIVES;
      saveState();
    }

    session = {
      mode: config.mode, // 'module' | 'review' | 'mixed'
      title: config.title,
      courseId: config.courseId || null,
      moduleIndex: config.moduleIndex ?? null,
      showCourseBadge: Boolean(config.showCourseBadge),
      queue: items.map((it) => ({ ...it, isRetry: false })),
      initialCount: items.length,
      masteredCount: 0,
      attempts: 0,
      firstTryCorrect: 0,
      xpEarned: 0,
      currentSelection: null,
      lastAnsweredItem: null,
      lastWasCorrect: false,
      feynmanChecked: false
    };

    $('lessonSummary').classList.add('hidden');
    $('questionCard').classList.remove('hidden');
    $('studyActions').classList.remove('hidden');
    $('feedbackDrawer').classList.add('hidden');
    switchView('study');
    renderCurrentQuestion();
  }

  function startModuleSession(course, modIndex) {
    const mod = course.modulos[modIndex];
    const items = (mod.questoes || []).map((q) => ({
      courseId: course.id,
      courseTitle: course.titulo,
      moduleIndex: modIndex,
      qKey: questionKey(course.id, q.id),
      question: q
    }));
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
      multipla_escolha: 'Múltipla Escolha',
      lacuna: 'Complete a Lacuna',
      resposta_curta: 'Resposta Curta',
      feynman: '★ Fase Chefão • Método Feynman'
    };
    return map[tipo] || 'Desafio';
  }

  function renderCurrentQuestion() {
    if (!session || !session.queue.length) {
      finishSession();
      return;
    }

    const item = session.queue[0];
    const q = item.question;
    session.currentSelection = null;
    session.feynmanChecked = false;

    const pct = Math.min(100, Math.round((session.masteredCount / session.initialCount) * 100));
    $('studyProgressBar').style.width = `${pct}%`;
    $('studyLivesDisplay').textContent = state.settings.livesEnabled ? `♥ ${state.lives}` : '♥ ∞';

    const courseBadge = $('studyCourseBadge');
    if (session.showCourseBadge) {
      courseBadge.textContent = item.courseTitle;
      courseBadge.classList.remove('hidden');
    } else {
      courseBadge.classList.add('hidden');
    }

    $('studyTypeBadge').textContent = getTypeLabel(q.tipo);
    $('studyRetryBadge').classList.toggle('hidden', !item.isRetry);

    $('feedbackDrawer').classList.add('hidden');
    $('studyActions').classList.remove('hidden');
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
          Explique o conceito como se estivesse ensinando a alguém em 2 ou 3 frases simples.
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
      // multipla_escolha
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
      session.masteredCount++;
      addXp(15, item.courseId);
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
      // Move a questão errada para o final da fila da lição atual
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
    $('feedbackTitle').textContent = isCorrect ? 'Excelente! +15 XP' : 'Quase lá — tente novamente depois';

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

    // Botão "Marcar como certa" apenas para respostas digitadas marcadas como incorretas
    const markBtn = $('btnMarkAsRight');
    markBtn.classList.toggle('hidden', !(allowOverride && !isCorrect));
  }

  function handleMarkAsRight() {
    if (!session || !session.lastAnsweredItem || session.lastWasCorrect) return;
    const item = session.lastAnsweredItem;

    // Remove a cópia recém-colocada no final da fila
    for (let i = session.queue.length - 1; i >= 0; i--) {
      if (session.queue[i].qKey === item.qKey) {
        session.queue.splice(i, 1);
        break;
      }
    }

    // Restaura vida se perdeu
    if (state.settings.livesEnabled && state.lives < MAX_LIVES) {
      state.lives++;
    }

    if (!item.isRetry) session.firstTryCorrect++;
    session.masteredCount++;
    session.lastWasCorrect = true;

    playTone('correct');
    addXp(15, item.courseId);
    updateSRS(item.qKey, 'good');
    saveState();

    $('studyLivesDisplay').textContent = state.settings.livesEnabled ? `♥ ${state.lives}` : '♥ ∞';
    const drawer = $('feedbackDrawer');
    drawer.classList.remove('is-wrong');
    drawer.classList.add('is-correct');
    $('feedbackIcon').textContent = '✓';
    $('feedbackTitle').textContent = 'Marcada como certa! +15 XP';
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
      session.masteredCount++;
      addXp(25, item.courseId);
      updateSRS(item.qKey, 'good');
    } else if (choice === 'partial') {
      playTone('correct');
      session.masteredCount++;
      addXp(15, item.courseId);
      updateSRS(item.qKey, 'partial');
    } else {
      playTone('wrong');
      updateSRS(item.qKey, 'again');
      session.queue.push({ ...current, isRetry: true });
    }

    renderCurrentQuestion();
  }

  function handleNextQuestion() {
    if (state.settings.livesEnabled && state.lives <= 0 && session.queue.length > 0) {
      $('noLivesModal').classList.remove('hidden');
      return;
    }
    renderCurrentQuestion();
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

    const acc = session.initialCount
      ? Math.round((session.firstTryCorrect / session.initialCount) * 100)
      : 100;
    const streak = getCurrentStreak();

    $('summaryTitle').textContent = `${session.title} concluído!`;
    $('summarySubtitle').textContent = 'Seu progresso e agendamentos de revisão foram salvos no dispositivo.';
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

  function renderCoursesManager() {
    $('toggleSound').checked = state.settings.soundEnabled;
    $('toggleLives').checked = state.settings.livesEnabled;

    const list = $('managedCoursesList');
    list.innerHTML = '';

    if (!state.courses.length) {
      list.innerHTML = '<p class="muted">Nenhum curso instalado no momento.</p>';
      return;
    }

    state.courses.forEach((course) => {
      const totalQ = (course.modulos || []).reduce((acc, m) => acc + (m.questoes || []).length, 0);
      const row = document.createElement('div');
      row.className = 'managed-item';
      row.innerHTML = `
        <div>
          <strong>${escapeHtml(course.titulo)}</strong>
          <p class="muted">${escapeHtml(course.categoria || 'Geral')} • ${(course.modulos || []).length} módulos • ${totalQ} questões</p>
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

    // Calendário de 28 dias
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

    // XP por Matéria
    const xpList = $('xpBySubjectList');
    xpList.innerHTML = '';
    const maxXp = Math.max(
      50,
      ...state.courses.map((c) => state.xpByCourse[c.id] || 0)
    );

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

    // Modal Sem Vidas
    $('btnRefillLives').addEventListener('click', () => {
      state.lives = MAX_LIVES;
      saveState();
      $('noLivesModal').classList.add('hidden');
      renderCurrentQuestion();
    });
    $('btnLeaveNoLives').addEventListener('click', () => {
      $('noLivesModal').classList.add('hidden');
      session = null;
      switchView('home');
    });

    // Gerenciar Cursos & Modelo JSON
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

    // Configurações e Backup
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

  // Registro do Service Worker para PWA
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    });
  }

  bindEvents();
  renderHome();
})();
