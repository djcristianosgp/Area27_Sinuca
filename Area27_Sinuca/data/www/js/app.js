// Área27 Sinuca — Shared Shell, Components & Page Controllers
(function (global) {
  'use strict';

  const SVG = {
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    match: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/>',
    ranking: '<path d="M8 21V10H4v11h4zm6 0V3h-4v18h4zm6 0v-7h-4v7h4z"/>',
    players: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    history: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    hall: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    champ: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    seasons: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    tv: '<rect x="2" y="7" width="20" height="15" rx="2"/><polyline points="17 2 12 7 7 2"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    back: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    wifi: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'
  };

  function ico(name, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (SVG[name] || '') + '</svg>';
  }

  function esc(s) {
    if (s == null) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtElo(n) {
    const v = Number(n) || 0;
    return v.toLocaleString('pt-BR');
  }

  function initials(name) {
    const parts = String(name || '?').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  }

  function matchTypeLabel(t) {
    if (t === 'par_impar_4p') return 'Par ou Ímpar • Duplas (4J)';
    if (t === '5_bolas_3p') return 'Five Balls • 3 jogadores';
    return 'Par ou Ímpar • 2 jogadores';
  }

  function toast(msg, type) {
    let wrap = document.getElementById('toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'toast-wrap';
      wrap.className = 'toast-wrap';
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.innerHTML = '<span>' + esc(msg) + '</span><button type="button" aria-label="Fechar">' + ico('close', 'ico-sm') + '</button>';
    el.querySelector('button').onclick = function () { el.remove(); };
    wrap.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 4200);
  }

  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      const bd = document.createElement('div');
      bd.className = 'modal-backdrop';
      bd.innerHTML =
        '<div class="modal-box ' + (opts.danger ? 'card-error' : '') + '">' +
        '<h2 class="h2">' + esc(opts.title || 'Confirmar ação') + '</h2>' +
        '<p class="text-muted">' + esc(opts.message || '') + '</p>' +
        '<div class="grid grid-2">' +
        '<button type="button" class="btn btn-secondary" data-act="no">' + esc(opts.cancelLabel || 'Cancelar') + '</button>' +
        '<button type="button" class="btn ' + (opts.danger ? 'btn-danger-solid' : 'btn-primary') + '" data-act="yes">' + esc(opts.confirmLabel || 'Confirmar') + '</button>' +
        '</div></div>';
      function done(val) { bd.remove(); resolve(val); }
      bd.querySelector('[data-act="no"]').onclick = function () { done(false); };
      bd.querySelector('[data-act="yes"]').onclick = function () { done(true); };
      bd.onclick = function (e) { if (e.target === bd) done(false); };
      document.body.appendChild(bd);
    });
  }

  function promptAuth(mode) {
    return new Promise(function (resolve) {
      const isAdm = mode === 'admin';
      const bd = document.createElement('div');
      bd.className = 'modal-backdrop';
      bd.innerHTML =
        '<div class="modal-box">' +
        '<div class="flex items-center justify-between">' +
        '<h2 class="h2">' + (isAdm ? 'Acesso Administrativo' : 'Entrar como Jogador') + '</h2>' +
        '<button type="button" class="btn-icon btn-secondary" data-close>' + ico('close') + '</button>' +
        '</div>' +
        '<form id="auth-modal-form" class="flex flex-col gap-md">' +
        (isAdm
          ? '<p class="label-sm">Informe o PIN de administrador (padrão inicial: 0000).</p>'
          : '<label class="field"><span class="field-label">Jogador</span><select id="auth-player-sel" class="select"><option value="">Carregando...</option></select></label>'
        ) +
        '<label class="field"><span class="field-label">PIN (4+ dígitos)</span>' +
        '<input id="auth-pin-in" type="password" inputmode="numeric" minlength="4" maxlength="12" class="input input-pin" placeholder="••••" required autocomplete="off">' +
        '</label>' +
        '<p id="auth-err" class="label-sm text-error hidden"></p>' +
        '<button type="submit" class="btn btn-primary btn-full">' + (isAdm ? 'Liberar Admin' : 'Entrar') + '</button>' +
        '</form></div>';

      document.body.appendChild(bd);
      function close(ok) { bd.remove(); resolve(ok); }
      bd.querySelector('[data-close]').onclick = function () { close(false); };

      if (!isAdm) {
        Api.get('/players').then(function (list) {
          const sel = document.getElementById('auth-player-sel');
          if (!sel) return;
          sel.innerHTML = '<option value="">Selecione seu nome...</option>' +
            (list || []).map(function (p) { return '<option value="' + p.id + '">' + esc(p.nome) + '</option>'; }).join('');
        }).catch(function () {});
      }

      const form = bd.querySelector('#auth-modal-form');
      form.onsubmit = async function (e) {
        e.preventDefault();
        const pin = document.getElementById('auth-pin-in').value.trim();
        const errEl = document.getElementById('auth-err');
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        errEl.classList.add('hidden');
        try {
          if (isAdm) {
            const res = await Api.post('/settings/auth', { pin: pin });
            Api.setSession(res.token, true, null);
            toast('Modo Administrador ativado');
            updateAuthPill();
            close(true);
          } else {
            const pid = Number(document.getElementById('auth-player-sel').value);
            if (!pid) throw new Error('Selecione um jogador.');
            const res = await Api.post('/players/login', { id: pid, senha: pin });
            Api.setSession(res.token, false, res.player);
            toast('Bem-vindo, ' + res.player.nome);
            updateAuthPill();
            close(true);
          }
        } catch (err) {
          errEl.textContent = err.message || 'Falha na autenticação';
          errEl.classList.remove('hidden');
          btn.disabled = false;
        }
      };
    });
  }

  function updateAuthPill() {
    const el = document.getElementById('auth-status-btn');
    if (!el) return;
    if (Api.isAdmin()) {
      el.className = 'badge badge-gold';
      el.innerHTML = ico('lock', 'ico-sm') + '<span>Admin</span>';
    } else if (Api.getCurrentUser()) {
      const u = Api.getCurrentUser();
      el.className = 'badge badge-primary';
      el.innerHTML = ico('user', 'ico-sm') + '<span>' + esc(u.nome.split(' ')[0]) + '</span>';
    } else {
      el.className = 'badge badge-muted';
      el.innerHTML = ico('user', 'ico-sm') + '<span>Entrar</span>';
    }
  }

  const NAV_ITEMS = [
    { id: 'dashboard', href: 'index.html', label: 'Início', icon: 'home' },
    { id: 'match', href: 'match.html', label: 'Partidas', icon: 'match' },
    { id: 'ranking', href: 'ranking.html', label: 'Ranking', icon: 'ranking' },
    { id: 'players', href: 'players.html', label: 'Jogadores', icon: 'players' },
    { id: 'history', href: 'history.html', label: 'Histórico', icon: 'history' },
    { id: 'hall', href: 'hall.html', label: 'Hall da Fama', icon: 'hall' },
    { id: 'championship', href: 'championship.html', label: 'Campeonato', icon: 'champ' },
    { id: 'seasons', href: 'seasons.html', label: 'Temporadas', icon: 'seasons' },
    { id: 'settings', href: 'settings.html', label: 'Configurações', icon: 'settings' }
  ];

  const LOGO_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="#20C875" stroke-width="2"/><circle cx="12" cy="12" r="4.5" fill="#F4F7F4"/><text x="12" y="14.5" text-anchor="middle" font-size="6.5" font-weight="700" fill="#101412" font-family="monospace">8</text></svg>';

  function mountShell(opts) {
    const shell = document.getElementById('app-shell');
    if (!shell) return;
    const active = opts.page;
    const isMoreActive = ['history', 'hall', 'championship', 'seasons', 'settings', 'about'].indexOf(active) !== -1;

    const sidebarHtml =
      '<aside class="sidebar">' +
      '<div class="sidebar-brand"><div class="brand-mark">' + LOGO_SVG + '</div>' +
      '<div><div style="font-weight:700;font-size:15px">Área27 Sinuca</div><div class="mono label-sm">ESP8266 • Local</div></div></div>' +
      '<nav class="sidebar-nav" aria-label="Navegação principal">' +
      NAV_ITEMS.map(function (it) {
        return '<a href="' + it.href + '" class="snav-item ' + (it.id === active ? 'active' : '') + '">' + ico(it.icon) + '<span>' + it.label + '</span></a>';
      }).join('') +
      '</nav>' +
      '<div class="sidebar-foot">' +
      '<a href="tv.html" class="btn btn-secondary btn-full justify-between">' +
      '<span class="flex items-center gap-sm">' + ico('tv', 'text-primary') + '<span>Modo TV</span></span>' +
      '<span class="label-sm">↗</span></a></div></aside>';

    const topLeft = opts.backHref
      ? '<a href="' + opts.backHref + '" class="btn-icon btn-secondary" aria-label="Voltar">' + ico('back') + '</a>'
      : '<div class="brand-mark mobile-only">' + LOGO_SVG + '</div>';

    const topbarHtml =
      '<div id="offline-banner" class="offline-bar hidden">Dispositivo indisponível ou sem resposta. Tentando reconectar...</div>' +
      '<header class="topbar"><div class="topbar-left">' + topLeft +
      '<div class="min-w-0"><h1 class="page-title truncate">' + esc(opts.title) + '</h1>' +
      (opts.subtitle ? '<p class="page-sub truncate">' + esc(opts.subtitle) + '</p>' : '') +
      '</div></div><div class="topbar-right">' +
      '<button type="button" id="auth-status-btn" class="badge badge-muted"></button>' +
      (opts.actionHtml || '') +
      '</div></header>';

    const bottomItems = [
      { id: 'dashboard', href: 'index.html', label: 'Início', icon: 'home' },
      { id: 'match', href: 'match.html', label: 'Partidas', icon: 'match' },
      { id: 'ranking', href: 'ranking.html', label: 'Ranking', icon: 'ranking' },
      { id: 'players', href: 'players.html', label: 'Jogadores', icon: 'players' }
    ];

    const bottomNavHtml =
      '<nav class="bottom-nav" aria-label="Navegação inferior">' +
      bottomItems.map(function (it) {
        return '<a href="' + it.href + '" class="bnav-item ' + (it.id === active ? 'active' : '') + '">' + ico(it.icon) + '<span>' + it.label + '</span></a>';
      }).join('') +
      '<button type="button" id="btn-more-menu" class="bnav-item ' + (isMoreActive ? 'active' : '') + '">' + ico('menu') + '<span>Mais</span></button>' +
      '</nav>';

    const moreDrawerHtml =
      '<div id="more-drawer" class="modal-backdrop sheet hidden">' +
      '<div class="modal-box">' +
      '<div class="flex items-center justify-between"><h2 class="h3">Mais opções</h2>' +
      '<button type="button" id="btn-close-more" class="btn-icon btn-secondary" aria-label="Fechar">' + ico('close') + '</button></div>' +
      '<div class="grid grid-2">' +
      [
        { id: 'history', href: 'history.html', label: 'Histórico', icon: 'history' },
        { id: 'hall', href: 'hall.html', label: 'Hall da Fama', icon: 'hall' },
        { id: 'championship', href: 'championship.html', label: 'Campeonato', icon: 'champ' },
        { id: 'seasons', href: 'seasons.html', label: 'Temporadas', icon: 'seasons' },
        { id: 'tv', href: 'tv.html', label: 'Modo TV', icon: 'tv' },
        { id: 'settings', href: 'settings.html', label: 'Configurações', icon: 'settings' },
        { id: 'about', href: 'about.html', label: 'Sobre', icon: 'info' }
      ].map(function (it) {
        const cls = it.id === active ? 'btn btn-secondary card-primary' : 'btn btn-secondary';
        return '<a href="' + it.href + '" class="' + cls + '" style="justify-content:flex-start">' + ico(it.icon, 'text-primary') + '<span>' + it.label + '</span></a>';
      }).join('') +
      '</div></div></div>';

    const mainEl = document.getElementById('page-main');
    const wrap = document.createElement('div');
    wrap.className = 'main-wrap';
    wrap.innerHTML = topbarHtml;
    if (mainEl) wrap.appendChild(mainEl);

    shell.innerHTML = sidebarHtml;
    shell.appendChild(wrap);
    shell.insertAdjacentHTML('beforeend', bottomNavHtml + moreDrawerHtml);

    updateAuthPill();
    document.getElementById('auth-status-btn').onclick = function () {
      if (Api.getToken()) {
        confirmDialog({ title: 'Encerrar sessão?', message: 'Deseja sair da conta atual neste dispositivo?', confirmLabel: 'Sair' })
          .then(function (yes) { if (yes) { Api.clearAuth(); updateAuthPill(); toast('Sessão encerrada'); } });
      } else {
        promptAuth('player');
      }
    };
    document.getElementById('btn-more-menu').onclick = function () {
      document.getElementById('more-drawer').classList.remove('hidden');
    };
    document.getElementById('btn-close-more').onclick = function () {
      document.getElementById('more-drawer').classList.add('hidden');
    };
    document.getElementById('more-drawer').onclick = function (e) {
      if (e.target.id === 'more-drawer') e.target.classList.add('hidden');
    };
  }

  window.addEventListener('area27:unauthorized', function () {
    updateAuthPill();
    toast('Sessão expirada ou sem permissão. Faça login novamente.', 'error');
  });

  // --- PAGE CONTROLLERS ---
  const Pages = {
    dashboard: async function () {
      mountShell({
        page: 'dashboard',
        title: 'Painel Principal',
        subtitle: 'Operação do salão',
        actionHtml: '<a href="match.html" class="btn btn-primary btn-sm">' + ico('plus', 'ico-sm') + '<span>Nova partida</span></a>'
      });

      const activeBox = document.getElementById('dash-active-match');
      const statsPlayers = document.getElementById('stat-players');
      const statsMatches = document.getElementById('stat-matches');
      const statsSeason = document.getElementById('stat-season');
      const top3Box = document.getElementById('dash-top3');
      const recentBox = document.getElementById('dash-recent');

      try {
        const results = await Promise.allSettled([
          Api.get('/match/active'),
          Api.get('/api/v1/stats'),
          Api.get('/ranking'),
          Api.get('/api/v1/history'),
          Api.get('/api/v1/seasons')
        ]);

        const match = results[0].status === 'fulfilled' ? results[0].value : null;
        const stats = results[1].status === 'fulfilled' ? results[1].value : null;
        const players = results[2].status === 'fulfilled' ? (results[2].value || []) : [];
        const history = results[3].status === 'fulfilled' ? (results[3].value || []) : [];
        const seasons = results[4].status === 'fulfilled' ? (results[4].value || []) : [];

        if (stats) {
          statsPlayers.textContent = stats.totalPlayers;
          statsMatches.textContent = stats.totalMatches;
        }
        statsSeason.textContent = '#' + (seasons.length + 1);

        if (match && match.active) {
          const p = match.players || [];
          const p1 = p[0] || { nome: 'Jogador 1', elo: 1000 };
          const p2 = p[1] || { nome: 'Aguardando...', elo: 1000 };
          activeBox.innerHTML =
            '<article class="card card-action">' +
            '<div class="flex items-center justify-between gap-sm">' +
            '<span class="badge badge-primary">' + (match.status === 'in_progress' ? 'Ao vivo' : 'Aguardando') + '</span>' +
            '<span class="mono badge badge-sq badge-primary">#' + esc(match.code) + '</span>' +
            '</div>' +
            '<p class="label-sm">' + esc(matchTypeLabel(match.matchType)) + '</p>' +
            '<div class="vs-box">' +
            '<div><div style="font-weight:700">' + esc(p1.nome) + '</div><div class="mono label-sm">' + fmtElo(p1.elo) + ' ELO</div></div>' +
            '<span class="vs-pill">VS</span>' +
            '<div class="ta-right"><div style="font-weight:700">' + esc(p2.nome) + '</div><div class="mono label-sm">' + fmtElo(p2.elo) + ' ELO</div></div>' +
            '</div>' +
            '<div class="grid sm-grid-2"><a href="match.html" class="btn btn-primary">Gerenciar partida</a>' +
            '<a href="tv.html" class="btn btn-secondary">Abrir Modo TV</a></div></article>';
        } else {
          activeBox.innerHTML =
            '<article class="card card-low">' +
            '<div class="flex items-center justify-between gap-md flex-wrap">' +
            '<div><h3 class="h3">Nenhuma partida na mesa</h3><p class="label-sm">Inicie uma partida ou entre com o código da sala.</p></div>' +
            '<a href="match.html" class="btn btn-primary">' + ico('plus', 'ico-sm') + '<span>Iniciar partida</span></a>' +
            '</div></article>';
        }

        const sorted = players.slice().sort(function (a, b) { return b.elo - a.elo; }).slice(0, 3);
        if (sorted.length) {
          top3Box.innerHTML = sorted.map(function (pl, i) {
            return '<a href="profile.html?id=' + pl.id + '" class="card card-interactive ' + (i === 0 ? 'card-gold' : '') + '">' +
              '<div class="flex items-center justify-between gap-md">' +
              '<div class="flex items-center gap-md min-w-0">' +
              '<span class="rank-num rank-' + (i + 1) + '">' + (i + 1) + '</span>' +
              '<div class="min-w-0"><div class="truncate" style="font-weight:700">' + esc(pl.nome) + '</div>' +
              '<div class="label-sm">' + pl.vitorias + 'V • ' + pl.derrotas + 'D</div></div></div>' +
              '<div class="ta-right"><div class="mono ' + (i === 0 ? 'text-gold' : 'text-primary') + '" style="font-weight:700">' + fmtElo(pl.elo) + '</div>' +
              '<div class="label-sm">ELO</div></div></div></a>';
          }).join('');
        } else {
          top3Box.innerHTML = '<div class="empty-state">Nenhum jogador cadastrado ainda.</div>';
        }

        const recent = history.slice(-4).reverse();
        if (recent.length) {
          recentBox.innerHTML = '<div class="card divide-list">' + recent.map(function (m) {
            const loser = m.winner_nome === m.p1_nome ? m.p2_nome : m.p1_nome;
            const cap = m.loser_balls === 0 || m.loser_balls === 7;
            return '<div class="flex items-center justify-between gap-md" style="padding:10px 0">' +
              '<div class="min-w-0"><div><strong class="text-primary">' + esc(m.winner_nome) + '</strong> venceu ' + esc(loser) + '</div>' +
              '<div class="label-sm">' + esc(m.date_str) + ' • ' + m.loser_balls + ' bolas' + (cap ? ' (Capote)' : '') + '</div></div>' +
              '<span class="mono text-primary" style="font-weight:700">+' + m.elo_delta + '</span></div>';
          }).join('') + '</div>';
        } else {
          recentBox.innerHTML = '<div class="empty-state">Nenhuma partida finalizada ainda.</div>';
        }
      } catch (err) {
        toast('Erro ao carregar painel: ' + err.message, 'error');
      }
    },

    match: async function () {
      mountShell({ page: 'match', title: 'Partidas', subtitle: 'Mesa ativa ou nova partida', backHref: 'index.html' });

      const activeView = document.getElementById('match-active-view');
      const createView = document.getElementById('match-create-view');
      let playersCache = [];
      let selectedType = 'par_impar_2p';
      let selectedWinner = 0;
      let selectedBalls = 3;
      let submitting = false;

      async function ensureAuth() {
        if (Api.getToken()) return true;
        return await promptAuth('player');
      }

      async function loadState() {
        try {
          const res = await Promise.all([Api.get('/match/active'), Api.get('/players')]);
          const match = res[0];
          playersCache = res[1] || [];
          if (match && match.active) {
            renderActive(match);
          } else {
            renderCreate();
          }
        } catch (err) {
          toast('Erro ao carregar partida: ' + err.message, 'error');
        }
      }

      function renderActive(match) {
        createView.classList.add('hidden');
        activeView.classList.remove('hidden');

        const slots = (match.players || []).filter(function (p) { return p.id > 0; });
        if (!selectedWinner && slots.length) selectedWinner = slots[0].id;

        const acceptedCount = slots.filter(function (p) { return p.invite === 'creator' || p.invite === 'accepted'; }).length;
        const me = Api.getCurrentUser();
        const mySlot = me ? slots.find(function (p) { return p.id === me.id; }) : null;

        let inviteActions = '';
        if (mySlot && mySlot.invite === 'pending') {
          inviteActions =
            '<div class="card card-primary">' +
            '<p style="font-weight:700">Você foi convidado para esta partida!</p>' +
            '<div class="grid grid-2">' +
            '<button type="button" id="btn-accept-inv" class="btn btn-primary">Aceitar convite</button>' +
            '<button type="button" id="btn-reject-inv" class="btn btn-danger">Recusar</button>' +
            '</div></div>';
        } else if (match.status === 'waiting' && slots.length < match.maxPlayers) {
          inviteActions =
            '<div class="card card-low">' +
            '<div class="flex items-center justify-between gap-md flex-wrap">' +
            '<div><div style="font-weight:600">Aguardando jogadores (' + acceptedCount + '/' + match.maxPlayers + ')</div>' +
            '<div class="label-sm">Compartilhe o código <strong class="mono text-primary">' + esc(match.code) + '</strong> para os demais entrarem.</div></div>' +
            '<button type="button" id="btn-join-self" class="btn btn-secondary btn-sm">Entrar na vaga</button>' +
            '</div></div>';
        }

        const winnerCards = slots.map(function (p, idx) {
          const sel = p.id === selectedWinner;
          const sideLabel = match.matchType === '5_bolas_3p' ? ('Jogador ' + (idx + 1)) : (idx % 2 === 0 ? 'Lado Ímpar' : 'Lado Par');
          const invText = p.invite === 'pending' ? 'Convite pendente' : 'Confirmado';
          return '<button type="button" class="winner-card ' + (sel ? 'selected' : '') + '" data-wid="' + p.id + '">' +
            '<div class="flex items-center justify-between">' +
            '<span class="badge badge-sq ' + (sel ? 'badge-primary' : 'badge-muted') + '">' + sideLabel + '</span>' +
            '<span class="label-sm ' + (p.invite === 'pending' ? 'text-gold' : 'text-primary') + '">' + invText + '</span></div>' +
            '<div class="h2">' + esc(p.nome) + '</div>' +
            '<div class="mono label-sm">' + fmtElo(p.elo) + ' ELO</div></button>';
        }).join('');

        const ballsHtml = [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) {
          const isCap = n === 7 || n === 0;
          const label = n === 7 ? '7 (Capote)' : String(n);
          return '<button type="button" class="ball-btn ' + (isCap ? 'capote ' : '') + (selectedBalls === n ? 'selected' : '') + '" data-ball="' + n + '">' + label + '</button>';
        }).join('');

        activeView.innerHTML =
          '<section class="card card-low">' +
          '<div class="flex items-center justify-between gap-sm flex-wrap">' +
          '<div class="flex items-center gap-sm">' +
          '<span class="badge ' + (match.status === 'in_progress' ? 'badge-primary' : 'badge-gold') + '">' + (match.status === 'in_progress' ? 'Em andamento' : 'Aguardando') + '</span>' +
          '<span class="label-sm">' + esc(matchTypeLabel(match.matchType)) + '</span>' +
          '</div>' +
          '<button type="button" id="btn-copy-code" class="badge badge-sq badge-primary mono" title="Copiar código">' +
          ico('copy', 'ico-sm') + '<span>#' + esc(match.code) + '</span></button>' +
          '</div></section>' +
          inviteActions +
          '<section class="flex flex-col gap-md"><h2 class="h2">1. Selecione o vencedor</h2>' +
          '<div class="grid sm-grid-2">' + winnerCards + '</div></section>' +
          '<section class="card"><div class="flex items-center justify-between"><h2 class="h3">2. Bolas restantes do perdedor</h2>' +
          '<span id="balls-label" class="mono text-primary" style="font-weight:700">' + selectedBalls + (selectedBalls === 1 ? ' bola' : ' bolas') + '</span></div>' +
          '<div class="balls-grid">' + ballsHtml + '</div></section>' +
          '<section class="flex flex-col gap-sm">' +
          '<button type="button" id="btn-finish-match" class="btn btn-primary btn-lg btn-full">' + ico('check') + '<span>Finalizar partida</span></button>' +
          '<button type="button" id="btn-cancel-match" class="btn btn-danger btn-full">' + ico('close') + '<span>Cancelar partida</span></button>' +
          '</section>';

        document.getElementById('btn-copy-code').onclick = function () {
          if (navigator.clipboard) navigator.clipboard.writeText(match.code);
          toast('Código #' + match.code + ' copiado!');
        };

        if (document.getElementById('btn-accept-inv')) {
          document.getElementById('btn-accept-inv').onclick = async function () {
            try {
              await Api.post('/match/respond', { playerId: me.id, action: 'accept' });
              toast('Convite aceito!');
              loadState();
            } catch (e) { toast(e.message, 'error'); }
          };
          document.getElementById('btn-reject-inv').onclick = async function () {
            try {
              await Api.post('/match/respond', { playerId: me.id, action: 'reject' });
              toast('Convite recusado');
              loadState();
            } catch (e) { toast(e.message, 'error'); }
          };
        }

        if (document.getElementById('btn-join-self')) {
          document.getElementById('btn-join-self').onclick = async function () {
            if (!(await ensureAuth())) return;
            const u = Api.getCurrentUser();
            if (!u) { toast('Entre com uma conta de jogador para ocupar vaga.', 'error'); return; }
            try {
              await Api.post('/match/join', { code: match.code, playerId: u.id });
              toast('Você entrou na sala!');
              loadState();
            } catch (e) { toast(e.message, 'error'); }
          };
        }

        activeView.querySelectorAll('.winner-card').forEach(function (btn) {
          btn.onclick = function () {
            selectedWinner = Number(btn.dataset.wid);
            renderActive(match);
          };
        });

        activeView.querySelectorAll('.ball-btn').forEach(function (btn) {
          btn.onclick = function () {
            selectedBalls = Number(btn.dataset.ball);
            renderActive(match);
          };
        });

        document.getElementById('btn-finish-match').onclick = async function () {
          if (submitting) return;
          if (!selectedWinner) { toast('Selecione o vencedor.', 'error'); return; }
          if (!(await ensureAuth())) return;
          const winObj = slots.find(function (s) { return s.id === selectedWinner; });
          const ok = await confirmDialog({
            title: 'Confirmar resultado?',
            message: 'Vencedor: ' + (winObj ? winObj.nome : '') + ' • Bolas restantes: ' + selectedBalls + '.',
            confirmLabel: 'Registrar vitória'
          });
          if (!ok) return;
          submitting = true;
          const finishBtn = document.getElementById('btn-finish-match');
          if (finishBtn) { finishBtn.disabled = true; finishBtn.textContent = 'Salvando resultado...'; }
          try {
            await Api.post('/match/finish', { winner_id: selectedWinner, loser_balls: selectedBalls });
            toast('Partida registrada com sucesso!');
            loadState();
          } catch (e) {
            toast(e.message, 'error');
            submitting = false;
            if (finishBtn) { finishBtn.disabled = false; finishBtn.textContent = 'Finalizar partida'; }
          }
        };

        document.getElementById('btn-cancel-match').onclick = async function () {
          if (!(await ensureAuth())) return;
          const ok = await confirmDialog({
            title: 'Cancelar partida ativa?',
            message: 'A partida será descartada sem alterar o ranking ELO.',
            confirmLabel: 'Cancelar partida',
            danger: true
          });
          if (!ok) return;
          try {
            await Api.post('/match/cancel', {});
            toast('Partida cancelada');
            loadState();
          } catch (e) { toast(e.message, 'error'); }
        };
      }

      function renderCreate() {
        activeView.classList.add('hidden');
        createView.classList.remove('hidden');

        const optsHtml = '<option value="">Selecione um jogador...</option>' +
          playersCache.map(function (p) { return '<option value="' + p.id + '">' + esc(p.nome) + ' (' + fmtElo(p.elo) + ' ELO)</option>'; }).join('');

        createView.innerHTML =
          '<section class="card"><div class="flex items-center gap-sm">' + ico('match', 'text-primary') + '<h2 class="h3">Entrar em sala existente</h2></div>' +
          '<div class="flex gap-sm"><input id="join-code-in" type="text" maxlength="8" placeholder="Código (ex.: A27F1)" class="input mono" style="text-transform:uppercase">' +
          '<button type="button" id="btn-join-code" class="btn btn-high">Entrar</button></div></section>' +
          '<section class="flex flex-col gap-md"><h2 class="h2">1. Modalidade</h2>' +
          '<div class="grid">' +
          [
            { id: 'par_impar_2p', title: 'Par ou Ímpar — 2 jogadores', sub: 'Duelo clássico 1x1' },
            { id: 'par_impar_4p', title: 'Par ou Ímpar — 4 jogadores (Duplas)', sub: 'Duas duplas (2x2) — demais entram por código' },
            { id: '5_bolas_3p', title: 'Five Balls — 3 jogadores', sub: 'Todos contra todos — 3º entra por código' }
          ].map(function (f) {
            return '<button type="button" class="format-btn ' + (selectedType === f.id ? 'selected' : '') + '" data-fmt="' + f.id + '">' +
              '<div><div style="font-weight:700">' + f.title + '</div><div class="label-sm">' + f.sub + '</div></div>' +
              (selectedType === f.id ? ico('check', 'text-primary') : '') + '</button>';
          }).join('') +
          '</div></section>' +
          '<section class="card"><h2 class="h2">2. Jogadores iniciais</h2>' +
          '<label class="field"><span class="field-label">Buscar jogador</span>' +
          '<div class="input-wrap">' + ico('search', 'ico-left') + '<input id="match-player-filter" type="search" class="input" placeholder="Filtrar lista abaixo..."></div></label>' +
          '<label class="field"><span class="field-label">Jogador 1 (Anfitrião / Ímpar)</span>' +
          '<select id="sel-p1" class="select">' + optsHtml + '</select></label>' +
          '<label class="field"><span class="field-label">Jogador 2 (Convidado / Par)</span>' +
          '<select id="sel-p2" class="select">' + optsHtml + '</select></label>' +
          '<button type="button" id="btn-create-match" class="btn btn-primary btn-lg btn-full">' + ico('plus') + '<span>Criar partida</span></button>' +
          '</section>';

        const me = Api.getCurrentUser();
        if (me) {
          const s1 = document.getElementById('sel-p1');
          if (s1) s1.value = String(me.id);
        }

        createView.querySelectorAll('.format-btn').forEach(function (b) {
          b.onclick = function () {
            const p1Val = document.getElementById('sel-p1').value;
            const p2Val = document.getElementById('sel-p2').value;
            selectedType = b.dataset.fmt;
            renderCreate();
            document.getElementById('sel-p1').value = p1Val;
            document.getElementById('sel-p2').value = p2Val;
          };
        });

        document.getElementById('match-player-filter').oninput = function (e) {
          const q = e.target.value.toLowerCase();
          const filtered = playersCache.filter(function (p) { return p.nome.toLowerCase().indexOf(q) !== -1; });
          const html = '<option value="">Selecione um jogador...</option>' +
            filtered.map(function (p) { return '<option value="' + p.id + '">' + esc(p.nome) + ' (' + fmtElo(p.elo) + ' ELO)</option>'; }).join('');
          const s1 = document.getElementById('sel-p1');
          const s2 = document.getElementById('sel-p2');
          const v1 = s1.value, v2 = s2.value;
          s1.innerHTML = html; s2.innerHTML = html;
          s1.value = v1; s2.value = v2;
        };

        document.getElementById('btn-join-code').onclick = async function () {
          const code = document.getElementById('join-code-in').value.trim().toUpperCase();
          if (!code) { toast('Informe o código da sala.', 'error'); return; }
          if (!(await ensureAuth())) return;
          const u = Api.getCurrentUser();
          if (!u) { toast('Entre como jogador para ingressar na sala.', 'error'); return; }
          try {
            await Api.post('/match/join', { code: code, playerId: u.id });
            toast('Entrou na sala #' + code);
            loadState();
          } catch (e) { toast(e.message, 'error'); }
        };

        document.getElementById('btn-create-match').onclick = async function () {
          const p1 = Number(document.getElementById('sel-p1').value);
          const p2 = Number(document.getElementById('sel-p2').value);
          if (!p1) { toast('Selecione o Jogador 1.', 'error'); return; }
          if (p2 && p1 === p2) { toast('Selecione jogadores diferentes.', 'error'); return; }
          if (!(await ensureAuth())) return;
          const btn = document.getElementById('btn-create-match');
          btn.disabled = true;
          try {
            const res = await Api.post('/match/create', { matchType: selectedType, playerA: p1, playerB: p2 || 0 });
            toast('Sala #' + res.code + ' criada!');
            loadState();
          } catch (e) {
            toast(e.message, 'error');
            btn.disabled = false;
          }
        };
      }

      loadState();
    },

    players: async function () {
      mountShell({
        page: 'players',
        title: 'Jogadores',
        subtitle: 'Atletas cadastrados',
        actionHtml: '<button type="button" id="btn-new-player" class="btn btn-primary btn-sm">' + ico('plus', 'ico-sm') + '<span>Novo</span></button>'
      });

      const listEl = document.getElementById('players-list');
      const searchEl = document.getElementById('player-search');
      let allPlayers = [];

      function renderList(filter) {
        const q = (filter || '').toLowerCase();
        const items = allPlayers.filter(function (p) { return p.nome.toLowerCase().indexOf(q) !== -1; });
        if (!items.length) {
          listEl.innerHTML = '<div class="empty-state">Nenhum jogador encontrado.</div>';
          return;
        }
        listEl.innerHTML = items.map(function (p, i) {
          const isTop = i === 0 && !q;
          return '<a href="profile.html?id=' + p.id + '" class="card card-interactive">' +
            '<div class="flex items-center justify-between gap-md">' +
            '<div class="flex items-center gap-md min-w-0">' +
            '<div class="avatar ' + (isTop ? 'avatar-gold' : 'avatar-primary') + '">' + initials(p.nome) + '</div>' +
            '<div class="min-w-0"><div class="truncate" style="font-weight:700">' + esc(p.nome) + '</div>' +
            '<div class="label-sm">' + p.vitorias + 'V • ' + p.derrotas + 'D • Seq. ' + p.current_streak + 'V • ' + p.shutout_count + ' capotes</div></div></div>' +
            '<div class="ta-right"><div class="mono text-primary" style="font-weight:700">' + fmtElo(p.elo) + '</div>' +
            '<div class="label-sm">ELO</div></div></div></a>';
        }).join('');
      }

      async function load() {
        try {
          allPlayers = (await Api.get('/players')) || [];
          allPlayers.sort(function (a, b) { return b.elo - a.elo; });
          renderList(searchEl.value);
        } catch (e) { toast('Erro ao carregar jogadores: ' + e.message, 'error'); }
      }

      searchEl.oninput = function () { renderList(searchEl.value); };

      document.getElementById('btn-new-player').onclick = async function () {
        if (!Api.isAdmin()) {
          const ok = await promptAuth('admin');
          if (!ok) return;
        }
        const modal = document.getElementById('modal-new-player');
        modal.classList.remove('hidden');
      };

      document.getElementById('btn-close-new-player').onclick = function () {
        document.getElementById('modal-new-player').classList.add('hidden');
      };

      document.getElementById('form-new-player').onsubmit = async function (e) {
        e.preventDefault();
        const nome = document.getElementById('np-nome').value.trim();
        const tel = document.getElementById('np-tel').value.trim();
        const senha = document.getElementById('np-pin').value.trim() || '0000';
        const btn = e.target.querySelector('button[type="submit"]');
        btn.disabled = true;
        try {
          await Api.post('/players', { nome: nome, telefone: tel, senha: senha });
          toast('Jogador cadastrado!');
          e.target.reset();
          document.getElementById('modal-new-player').classList.add('hidden');
          await load();
        } catch (err) {
          toast(err.message, 'error');
        } finally {
          btn.disabled = false;
        }
      };

      load();
    },

    profile: async function () {
      mountShell({ page: 'players', title: 'Perfil do Jogador', subtitle: 'Ficha esportiva', backHref: 'players.html' });
      const box = document.getElementById('profile-root');
      const params = new URLSearchParams(window.location.search);
      let pid = Number(params.get('id'));

      try {
        const res = await Promise.all([Api.get('/players'), Api.get('/api/v1/history')]);
        const players = (res[0] || []).slice().sort(function (a, b) { return b.elo - a.elo; });
        const history = res[1] || [];
        if (!players.length) {
          box.innerHTML = '<div class="empty-state">Nenhum jogador cadastrado.</div>';
          return;
        }
        if (!pid) pid = (Api.getCurrentUser() && Api.getCurrentUser().id) || players[0].id;
        const rankIdx = players.findIndex(function (p) { return p.id === pid; });
        const p = rankIdx >= 0 ? players[rankIdx] : players[0];
        const pos = rankIdx >= 0 ? rankIdx + 1 : 1;

        const total = p.vitorias + p.derrotas;
        const rate = total > 0 ? Math.round((p.vitorias / total) * 100) : 0;

        const myMatches = history.filter(function (m) { return m.p1_nome === p.nome || m.p2_nome === p.nome; }).reverse();

        box.innerHTML =
          '<section class="card card-lg ' + (pos === 1 ? 'card-gold' : '') + '">' +
          '<div class="flex items-center justify-between gap-lg flex-wrap">' +
          '<div class="flex items-center gap-lg">' +
          '<div class="avatar avatar-lg ' + (pos === 1 ? 'avatar-gold' : 'avatar-primary') + '">' + initials(p.nome) + '</div>' +
          '<div><div class="flex items-center gap-sm flex-wrap"><h2 class="h2">' + esc(p.nome) + '</h2>' +
          '<span class="badge badge-sq ' + (pos === 1 ? 'badge-gold' : 'badge-primary') + '">#' + pos + ' Ranking</span></div>' +
          '<p class="label-sm">' + (total > 0 ? (rate + '% de aproveitamento • ' + total + ' partidas') : 'Sem partidas disputadas') + '</p></div></div>' +
          '<div class="card card-low" style="padding:10px 16px"><span class="label-caps">ELO Atual</span>' +
          '<span class="mono text-primary" style="font-size:24px;font-weight:700">' + fmtElo(p.elo) + '</span></div></div></section>' +
          '<section class="grid grid-2 sm-grid-3">' +
          '<div class="card"><span class="label-sm">Vitórias / Derrotas</span><div class="h2 tabular"><span class="text-primary">' + p.vitorias + 'V</span> / <span class="text-error">' + p.derrotas + 'D</span></div></div>' +
          '<div class="card"><span class="label-sm">Sequência atual</span><div class="h2 text-primary tabular">' + p.current_streak + 'V</div></div>' +
          '<div class="card"><span class="label-sm">Melhor sequência</span><div class="h2 tabular">' + p.max_win_streak + 'V</div></div>' +
          '<div class="card card-gold"><span class="label-sm">Títulos</span><div class="h2 text-gold tabular">' + p.titles_count + '</div></div>' +
          '<div class="card"><span class="label-sm">Capotes</span><div class="h2 tabular">' + p.shutout_count + '</div></div>' +
          '<div class="card"><span class="label-sm">Pico de ELO</span><div class="mono h2 tabular">' + fmtElo(p.peak_elo) + '</div></div>' +
          '</section>' +
          '<section class="flex flex-col gap-md"><h3 class="h3">Confronto Direto (H2H)</h3>' +
          '<div class="card"><select id="h2h-rival" class="select"><option value="">Selecione um adversário...</option>' +
          players.filter(function (x) { return x.id !== p.id; }).map(function (x) { return '<option value="' + esc(x.nome) + '">' + esc(x.nome) + '</option>'; }).join('') +
          '</select><div id="h2h-result" class="label-sm">Escolha um jogador para ver o histórico direto.</div></div></section>' +
          '<section class="flex flex-col gap-md"><div class="flex items-center justify-between"><h3 class="h3">Últimas partidas</h3><a href="history.html" class="label-sm text-primary">Ver todas</a></div>' +
          (myMatches.length
            ? '<div class="card divide-list">' + myMatches.slice(0, 10).map(function (m) {
                const won = m.winner_nome === p.nome;
                const opp = m.p1_nome === p.nome ? m.p2_nome : m.p1_nome;
                return '<div class="flex items-center justify-between gap-md" style="padding:10px 0">' +
                  '<div><div><strong>' + (won ? 'Vitória' : 'Derrota') + '</strong> vs. ' + esc(opp) + '</div>' +
                  '<div class="label-sm">' + esc(matchTypeLabel(m.matchType)) + ' • ' + esc(m.date_str) + ' • ' + m.loser_balls + ' bolas</div></div>' +
                  '<span class="mono ' + (won ? 'text-primary' : 'text-error') + '" style="font-weight:700">' + (won ? '+' : '-') + m.elo_delta + '</span></div>';
              }).join('') + '</div>'
            : '<div class="empty-state">Nenhuma partida registrada para este jogador.</div>') +
          '</section>';

        document.getElementById('h2h-rival').onchange = function (e) {
          const rName = e.target.value;
          const out = document.getElementById('h2h-result');
          if (!rName) { out.textContent = 'Escolha um jogador para ver o histórico direto.'; return; }
          const vs = myMatches.filter(function (m) { return m.p1_nome === rName || m.p2_nome === rName; });
          const wins = vs.filter(function (m) { return m.winner_nome === p.nome; }).length;
          const losses = vs.length - wins;
          out.innerHTML = vs.length
            ? '<strong>' + vs.length + ' confrontos:</strong> <span class="text-primary">' + wins + ' vitórias</span> e <span class="text-error">' + losses + ' derrotas</span>.'
            : 'Nenhum confronto registrado contra ' + esc(rName) + '.';
        };
      } catch (e) { toast('Erro ao carregar perfil: ' + e.message, 'error'); }
    },

    ranking: async function () {
      mountShell({ page: 'ranking', title: 'Ranking Geral', subtitle: 'Classificação por pontuação ELO' });
      const podium = document.getElementById('ranking-podium');
      const tbody = document.getElementById('ranking-tbody');
      try {
        const players = ((await Api.get('/ranking')) || []).slice().sort(function (a, b) { return b.elo - a.elo; });
        if (!players.length) {
          podium.innerHTML = '<div class="empty-state">Nenhum jogador no ranking ainda.</div>';
          tbody.innerHTML = '';
          return;
        }
        podium.innerHTML = players.slice(0, 3).map(function (p, i) {
          return '<a href="profile.html?id=' + p.id + '" class="card card-interactive ' + (i === 0 ? 'card-gold' : '') + '">' +
            '<div class="flex items-center justify-between gap-md">' +
            '<div class="flex items-center gap-md min-w-0"><span class="rank-num rank-' + (i + 1) + '">' + (i + 1) + '</span>' +
            '<div class="min-w-0"><div class="truncate" style="font-weight:700">' + esc(p.nome) + '</div>' +
            '<div class="label-sm">' + p.vitorias + 'V • ' + p.derrotas + 'D • Seq. ' + p.current_streak + 'V</div></div></div>' +
            '<div class="ta-right"><div class="mono ' + (i === 0 ? 'text-gold' : 'text-primary') + '" style="font-weight:700">' + fmtElo(p.elo) + '</div></div></div></a>';
        }).join('');

        tbody.innerHTML = players.map(function (p, i) {
          const pos = i + 1;
          const posCls = pos === 1 ? 'text-gold' : (pos === 2 ? 'text-silver' : (pos === 3 ? 'text-bronze' : 'text-muted'));
          return '<tr><td class="mono ' + posCls + '" style="font-weight:700">' + pos + '</td>' +
            '<td><a href="profile.html?id=' + p.id + '" style="font-weight:600">' + esc(p.nome) + '</a></td>' +
            '<td class="ta-right mono text-primary" style="font-weight:700">' + fmtElo(p.elo) + '</td>' +
            '<td class="ta-right mono label-sm">' + p.vitorias + ' / ' + p.derrotas + '</td>' +
            '<td class="ta-right mono hide-sm ' + (p.current_streak > 0 ? 'text-primary' : 'text-muted') + '">' + p.current_streak + 'V</td>' +
            '<td class="ta-right mono hide-sm">' + p.shutout_count + '</td></tr>';
        }).join('');
      } catch (e) { toast('Erro ao carregar ranking: ' + e.message, 'error'); }
    },

    history: async function () {
      mountShell({ page: 'history', title: 'Histórico de Partidas', subtitle: 'Registro das partidas finalizadas' });
      const listEl = document.getElementById('history-list');
      const fPlayer = document.getElementById('filter-player');
      const fType = document.getElementById('filter-type');
      const moreBtn = document.getElementById('btn-history-more');
      let allHistory = [];
      let limit = 20;

      function render() {
        const pVal = fPlayer.value;
        const tVal = fType.value;
        const filtered = allHistory.filter(function (m) {
          const okP = !pVal || m.p1_nome === pVal || m.p2_nome === pVal;
          const okT = !tVal || m.matchType === tVal;
          return okP && okT;
        });
        if (!filtered.length) {
          listEl.innerHTML = '<div class="empty-state">Nenhuma partida encontrada para os filtros selecionados.</div>';
          moreBtn.classList.add('hidden');
          return;
        }
        const slice = filtered.slice(0, limit);
        listEl.innerHTML = slice.map(function (m) {
          const loser = m.winner_nome === m.p1_nome ? m.p2_nome : m.p1_nome;
          const cap = m.loser_balls === 0 || m.loser_balls === 7;
          return '<article class="card"><div class="flex items-center justify-between gap-sm">' +
            '<span class="badge badge-sq badge-muted">' + esc(matchTypeLabel(m.matchType)) + '</span>' +
            '<span class="mono label-sm">' + esc(m.date_str) + '</span></div>' +
            '<div class="flex items-center justify-between gap-md">' +
            '<div><div style="font-weight:600"><span class="text-primary">' + esc(m.winner_nome) + '</span> venceu ' + esc(loser) + '</div>' +
            '<div class="label-sm ' + (cap ? 'text-gold' : '') + '">' + (cap ? 'Capote • ' : '') + m.loser_balls + ' bolas restantes</div></div>' +
            '<div class="ta-right mono label-sm"><div class="text-primary">+' + m.elo_delta + ' ELO</div>' +
            '<div class="text-error">-' + m.elo_delta + ' ELO</div></div></div></article>';
        }).join('');
        moreBtn.classList.toggle('hidden', filtered.length <= limit);
      }

      try {
        const res = await Promise.all([Api.get('/api/v1/history'), Api.get('/players')]);
        allHistory = (res[0] || []).slice().reverse();
        const players = res[1] || [];
        fPlayer.innerHTML = '<option value="">Todos os jogadores</option>' +
          players.map(function (p) { return '<option value="' + esc(p.nome) + '">' + esc(p.nome) + '</option>'; }).join('');
        fPlayer.onchange = function () { limit = 20; render(); };
        fType.onchange = function () { limit = 20; render(); };
        moreBtn.onclick = function () { limit += 20; render(); };
        render();
      } catch (e) { toast('Erro ao carregar histórico: ' + e.message, 'error'); }
    },

    tv: function () {
      const clockEl = document.getElementById('tv-clock');
      const statusEl = document.getElementById('tv-net-status');
      const rankBox = document.getElementById('tv-ranking');
      const matchBox = document.getElementById('tv-match');
      const histBox = document.getElementById('tv-history');
      const ipEl = document.getElementById('tv-url');
      if (ipEl) ipEl.textContent = window.location.origin;

      function tickClock() {
        const d = new Date();
        if (clockEl) clockEl.textContent = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      }
      tickClock();
      setInterval(tickClock, 10000);

      async function refresh() {
        if (document.hidden) return;
        try {
          const data = await Api.get('/api/v1/tv', 7000);
          if (statusEl) { statusEl.textContent = 'Ao vivo'; statusEl.className = 'badge badge-primary'; }

          const ranking = (data.ranking || []).slice().sort(function (a, b) { return b.elo - a.elo; }).slice(0, 6);
          rankBox.innerHTML = ranking.length
            ? ranking.map(function (p, i) {
                return '<div class="tv-row ' + (i === 0 ? 'top1' : '') + '">' +
                  '<div class="flex items-center gap-lg min-w-0">' +
                  '<span class="rank-num rank-' + (i + 1) + '">' + (i + 1) + '</span>' +
                  '<div class="min-w-0"><div class="tv-name truncate">' + esc(p.nome) + '</div>' +
                  '<div class="label-sm">' + p.vitorias + 'V • ' + p.derrotas + 'D • Seq. ' + p.current_streak + 'V</div></div></div>' +
                  '<div class="tv-elo ' + (i === 0 ? 'text-gold' : 'text-primary') + '">' + fmtElo(p.elo) + '</div></div>';
              }).join('')
            : '<div class="empty-state">Nenhum jogador cadastrado.</div>';

          if (data.activeMatch) {
            const am = await Api.get('/match/active', 6000);
            const ps = (am.players || []).filter(function (x) { return x.id > 0; });
            matchBox.className = 'card card-primary card-lg';
            matchBox.innerHTML =
              '<div class="flex items-center justify-between"><span class="label-caps text-primary">Partida na Mesa</span>' +
              '<span class="mono badge badge-primary">#' + esc(am.code) + '</span></div>' +
              '<p class="label-sm">' + esc(matchTypeLabel(am.matchType)) + '</p>' +
              '<div class="card card-low divide-list">' +
              ps.map(function (p) {
                return '<div class="flex items-center justify-between" style="padding:8px 0"><span class="tv-name">' + esc(p.nome) + '</span>' +
                  '<span class="mono text-primary" style="font-weight:700">' + fmtElo(p.elo) + '</span></div>';
              }).join('') + '</div>';
          } else {
            matchBox.className = 'card card-lg';
            matchBox.innerHTML = '<div class="label-caps">Partida na Mesa</div><div class="h2 text-muted">Mesa livre para desafio</div>';
          }

          const hist = (data.history || []).slice(-4).reverse();
          histBox.innerHTML = hist.length
            ? hist.map(function (m) {
                const loser = m.winner_nome === m.p1_nome ? m.p2_nome : m.p1_nome;
                return '<div class="flex items-center justify-between gap-md" style="padding:10px 0">' +
                  '<div class="min-w-0"><div style="font-size:16px;font-weight:600"><span class="text-primary">' + esc(m.winner_nome) + '</span> v. ' + esc(loser) + '</div>' +
                  '<div class="label-sm">' + esc(m.date_str) + ' • ' + m.loser_balls + ' bolas</div></div>' +
                  '<span class="mono text-primary" style="font-weight:700">+' + m.elo_delta + '</span></div>';
              }).join('')
            : '<div class="empty-state">Sem resultados recentes.</div>';
        } catch (_) {
          if (statusEl) { statusEl.textContent = 'Reconectando...'; statusEl.className = 'badge badge-error'; }
        }
      }
      refresh();
      setInterval(refresh, 5000);
    },

    championship: async function () {
      mountShell({ page: 'championship', title: 'Campeonato', subtitle: 'Chaveamento eliminatório local' });
      const KEY = 'area27_local_bracket';
      const box = document.getElementById('champ-root');
      let players = [];
      try { players = (await Api.get('/players')) || []; } catch (_) {}

      function loadBracket() {
        try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { return null; }
      }
      function saveBracket(b) {
        try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (_) {}
      }

      function render() {
        const br = loadBracket();
        if (!br) {
          box.innerHTML =
            '<div class="card"><div class="flex items-center justify-between flex-wrap gap-sm">' +
            '<div><h2 class="h2">Novo Torneio</h2><p class="label-sm">Selecione 4 ou 8 jogadores para gerar o chaveamento (salvo localmente neste navegador).</p></div>' +
            '<span class="badge badge-muted">Local</span></div>' +
            (players.length < 4
              ? '<div class="empty-state">Cadastre pelo menos 4 jogadores para iniciar um campeonato.</div>'
              : '<div class="grid sm-grid-2" id="champ-pick">' +
                players.map(function (p) {
                  return '<label class="card card-low flex items-center justify-between" style="flex-direction:row;cursor:pointer">' +
                    '<span>' + esc(p.nome) + ' <span class="mono label-sm">(' + fmtElo(p.elo) + ')</span></span>' +
                    '<input type="checkbox" value="' + p.id + '"></label>';
                }).join('') +
                '</div><button type="button" id="btn-gen-bracket" class="btn btn-primary">Gerar chaveamento (4 ou 8)</button>'
            ) + '</div>';
          const genBtn = document.getElementById('btn-gen-bracket');
          if (genBtn) {
            genBtn.onclick = function () {
              const ids = Array.from(document.querySelectorAll('#champ-pick input:checked')).map(function (c) { return Number(c.value); });
              if (ids.length !== 4 && ids.length !== 8) { toast('Selecione exatamente 4 ou 8 jogadores.', 'error'); return; }
              const picked = ids.map(function (id) { return players.find(function (p) { return p.id === id; }); });
              const rounds = [];
              const r1 = [];
              for (let i = 0; i < picked.length; i += 2) r1.push({ p1: picked[i].nome, p2: picked[i + 1].nome, win: null });
              rounds.push(r1);
              let n = r1.length / 2;
              while (n >= 1) {
                const rn = [];
                for (let j = 0; j < n; j++) rn.push({ p1: 'A definir', p2: 'A definir', win: null });
                rounds.push(rn);
                n = n / 2;
              }
              saveBracket({ rounds: rounds });
              render();
            };
          }
          return;
        }

        const champName = br.rounds[br.rounds.length - 1][0].win;
        box.innerHTML =
          (champName ? '<div class="card card-gold"><span class="label-caps text-gold">Campeão do Torneio</span><div class="h2 text-gold">' + esc(champName) + '</div></div>' : '') +
          br.rounds.map(function (r, rIdx) {
            const title = rIdx === br.rounds.length - 1 ? 'Final' : ('Fase ' + (rIdx + 1));
            return '<section class="flex flex-col gap-sm"><h3 class="h3">' + title + '</h3><div class="grid sm-grid-2">' +
              r.map(function (m, mIdx) {
                return '<div class="card"><div class="label-sm">Confronto ' + (mIdx + 1) + '</div>' +
                  '<button type="button" class="btn ' + (m.win === m.p1 ? 'btn-primary' : 'btn-secondary') + ' btn-full" data-r="' + rIdx + '" data-m="' + mIdx + '" data-s="1">' + esc(m.p1) + '</button>' +
                  '<button type="button" class="btn ' + (m.win === m.p2 ? 'btn-primary' : 'btn-secondary') + ' btn-full" data-r="' + rIdx + '" data-m="' + mIdx + '" data-s="2">' + esc(m.p2) + '</button></div>';
              }).join('') + '</div></section>';
          }).join('') +
          '<button type="button" id="btn-reset-bracket" class="btn btn-danger">Encerrar / Limpar chaveamento</button>';

        box.querySelectorAll('button[data-r]').forEach(function (b) {
          b.onclick = function () {
            const r = Number(b.dataset.r), m = Number(b.dataset.m), s = Number(b.dataset.s);
            const match = br.rounds[r][m];
            const winner = s === 1 ? match.p1 : match.p2;
            if (!winner || winner === 'A definir') return;
            match.win = winner;
            if (r + 1 < br.rounds.length) {
              const nextM = Math.floor(m / 2);
              if (m % 2 === 0) br.rounds[r + 1][nextM].p1 = winner;
              else br.rounds[r + 1][nextM].p2 = winner;
            }
            saveBracket(br);
            render();
          };
        });
        document.getElementById('btn-reset-bracket').onclick = function () {
          localStorage.removeItem(KEY);
          render();
        };
      }
      render();
    },

    seasons: async function () {
      mountShell({ page: 'seasons', title: 'Temporadas', subtitle: 'Ciclos competitivos e encerramento' });
      const curBox = document.getElementById('season-current');
      const listBox = document.getElementById('seasons-list');
      try {
        const res = await Promise.all([Api.get('/api/v1/seasons'), Api.get('/players'), Api.get('/api/v1/stats')]);
        const seasons = res[0] || [];
        const players = (res[1] || []).slice().sort(function (a, b) { return b.elo - a.elo; });
        const stats = res[2] || { totalPlayers: players.length, totalMatches: 0 };
        const leader = players[0];

        curBox.innerHTML =
          '<div class="flex items-center justify-between flex-wrap gap-sm"><div><span class="label-caps text-primary">Temporada Ativa</span>' +
          '<h2 class="h2">Temporada #' + (seasons.length + 1) + '</h2>' +
          '<p class="label-sm">' + (leader ? ('Líder atual: ' + esc(leader.nome) + ' (' + fmtElo(leader.elo) + ' ELO)') : 'Sem líder definido') + '</p></div>' +
          '<span class="badge badge-primary">Em curso</span></div>' +
          '<div class="grid grid-3 card card-low">' +
          '<div><div class="label-sm">Partidas</div><div class="h2 tabular">' + stats.totalMatches + '</div></div>' +
          '<div><div class="label-sm">Jogadores</div><div class="h2 tabular">' + stats.totalPlayers + '</div></div>' +
          '<div><div class="label-sm">Capotes</div><div class="h2 text-gold tabular">' + players.reduce(function (s, p) { return s + p.shutout_count; }, 0) + '</div></div></div>' +
          '<div class="flex justify-between items-center flex-wrap gap-sm">' +
          '<span class="label-sm">Encerrar coroa o 1º colocado e reinicia os ELOs para 1.000.</span>' +
          '<button type="button" id="btn-end-season" class="btn btn-danger">Encerrar temporada</button></div>';

        document.getElementById('btn-end-season').onclick = async function () {
          if (!Api.isAdmin() && !(await promptAuth('admin'))) return;
          const ok = await confirmDialog({
            title: 'Encerrar temporada atual?',
            message: 'O líder atual receberá +1 título e todos os ELOs voltarão para 1.000.',
            confirmLabel: 'Confirmar encerramento',
            danger: true
          });
          if (!ok) return;
          try {
            await Api.post('/api/v1/seasons/reset', {});
            toast('Temporada encerrada e campeão coroado!');
            Pages.seasons();
          } catch (e) { toast(e.message, 'error'); }
        };

        listBox.innerHTML = seasons.length
          ? seasons.slice().reverse().map(function (s) {
              return '<article class="card"><div class="flex items-center justify-between"><h3 class="h3">' + esc(s.name) + '</h3><span class="badge badge-gold">Campeão: ' + esc(s.champion) + '</span></div></article>';
            }).join('')
          : '<div class="empty-state">Nenhuma temporada encerrada registrada nesta sessão do ESP8266.</div>';
      } catch (e) { toast('Erro ao carregar temporadas: ' + e.message, 'error'); }
    },

    hall: async function () {
      mountShell({ page: 'hall', title: 'Hall da Fama', subtitle: 'Recordes históricos do salão' });
      const recBox = document.getElementById('hall-records');
      const champBox = document.getElementById('hall-champions');
      try {
        const res = await Promise.all([Api.get('/players'), Api.get('/api/v1/seasons')]);
        const players = res[0] || [];
        const seasons = res[1] || [];
        if (!players.length) {
          recBox.innerHTML = '<div class="empty-state">Sem jogadores para calcular recordes.</div>';
          return;
        }
        const byPeak = players.slice().sort(function (a, b) { return b.peak_elo - a.peak_elo; })[0];
        const byWins = players.slice().sort(function (a, b) { return b.vitorias - a.vitorias; })[0];
        const byStreak = players.slice().sort(function (a, b) { return b.max_win_streak - a.max_win_streak; })[0];
        const byShutout = players.slice().sort(function (a, b) { return b.shutout_count - a.shutout_count; })[0];

        recBox.innerHTML =
          '<article class="card card-gold"><span class="label-caps text-gold">Maior Pico de ELO</span><div class="h2">' + esc(byPeak.nome) + '</div><div class="mono text-gold" style="font-size:22px;font-weight:700">' + fmtElo(byPeak.peak_elo) + '</div></article>' +
          '<article class="card"><span class="label-caps">Mais Vitórias</span><div class="h2">' + esc(byWins.nome) + '</div><div class="mono text-primary" style="font-size:22px;font-weight:700">' + byWins.vitorias + 'V</div></article>' +
          '<article class="card"><span class="label-caps">Maior Sequência Invicta</span><div class="h2">' + esc(byStreak.nome) + '</div><div class="mono text-primary" style="font-size:22px;font-weight:700">' + byStreak.max_win_streak + 'V</div></article>' +
          '<article class="card"><span class="label-caps">Rei do Capote</span><div class="h2">' + esc(byShutout.nome) + '</div><div class="mono" style="font-size:22px;font-weight:700">' + byShutout.shutout_count + '</div></article>';

        const titled = players.filter(function (p) { return p.titles_count > 0; }).sort(function (a, b) { return b.titles_count - a.titles_count; });
        champBox.innerHTML = (seasons.length || titled.length)
          ? '<div class="card divide-list">' +
            titled.map(function (p) {
              return '<div class="flex items-center justify-between" style="padding:10px 0"><div><strong>' + esc(p.nome) + '</strong></div><span class="badge badge-gold">' + p.titles_count + ' título(s)</span></div>';
            }).join('') +
            seasons.map(function (s) {
              return '<div class="flex items-center justify-between" style="padding:10px 0"><div>' + esc(s.name) + ' • <strong>' + esc(s.champion) + '</strong></div><span class="badge badge-gold">Ouro</span></div>';
            }).join('') + '</div>'
          : '<div class="empty-state">Nenhum campeão coroado ainda.</div>';
      } catch (e) { toast('Erro ao carregar Hall da Fama: ' + e.message, 'error'); }
    },

    settings: async function () {
      mountShell({ page: 'settings', title: 'Configurações', subtitle: 'Administração do ESP8266' });
      const gate = document.getElementById('settings-gate');
      const body = document.getElementById('settings-body');

      function syncAuth() {
        const ok = Api.isAdmin();
        gate.classList.toggle('hidden', ok);
        body.classList.toggle('hidden', !ok);
        if (ok) {
          loadPlayersSelect();
        } else {
          Api.get('/settings/auth/status').then(function (st) {
            const box = document.getElementById('adm-first-setup');
            if (box && st) box.classList.toggle('hidden', !!st.configured);
          }).catch(function () {});
        }
      }

      async function loadPlayersSelect() {
        try {
          const list = (await Api.get('/players')) || [];
          const sel = document.getElementById('adm-player-sel');
          sel.innerHTML = '<option value="">Selecione um jogador...</option>' +
            list.map(function (p) { return '<option value="' + p.id + '">' + esc(p.nome) + ' (' + p.elo + ')</option>'; }).join('');
        } catch (_) {}
      }

      document.getElementById('form-adm-login').onsubmit = async function (e) {
        e.preventDefault();
        const pin = document.getElementById('adm-pin-in').value.trim();
        try {
          const res = await Api.post('/settings/auth', { pin: pin });
          Api.setSession(res.token, true, null);
          updateAuthPill();
          toast('Acesso administrativo liberado');
          syncAuth();
        } catch (err) { toast(err.message, 'error'); }
      };

      document.getElementById('btn-setup-pin').onclick = async function () {
        const pin = document.getElementById('adm-new-pin').value.trim();
        if (pin.length < 4) { toast('O PIN deve ter no mínimo 4 caracteres.', 'error'); return; }
        try {
          const res = await Api.post('/settings/auth/config', { pin: pin });
          toast(res.message || 'PIN configurado!');
        } catch (err) { toast(err.message, 'error'); }
      };

      document.getElementById('btn-adm-reset-pass').onclick = async function () {
        const id = Number(document.getElementById('adm-player-sel').value);
        if (!id) { toast('Selecione um jogador.', 'error'); return; }
        try {
          await Api.post('/players/reset-password', { id: id, senha: '0000' });
          toast('PIN do jogador resetado para 0000.');
        } catch (err) { toast(err.message, 'error'); }
      };

      document.getElementById('btn-adm-del-player').onclick = async function () {
        const id = Number(document.getElementById('adm-player-sel').value);
        if (!id) { toast('Selecione um jogador.', 'error'); return; }
        if (!(await confirmDialog({ title: 'Excluir jogador?', message: 'Esta ação remove o jogador permanentemente.', confirmLabel: 'Excluir', danger: true }))) return;
        try {
          await Api.post('/players/delete', { id: id });
          toast('Jogador excluído.');
          loadPlayersSelect();
        } catch (err) { toast(err.message, 'error'); }
      };

      document.getElementById('btn-export-backup').onclick = async function () {
        try {
          const data = await Api.get('/api/v1/backup/export');
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'area27_backup.json';
          a.click();
          toast('Backup exportado!');
        } catch (err) { toast(err.message, 'error'); }
      };

      document.getElementById('file-import-backup').onchange = function (e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async function () {
          try {
            const payload = JSON.parse(reader.result);
            await Api.post('/api/v1/backup/import', payload, 15000);
            toast('Backup restaurado com sucesso!');
            loadPlayersSelect();
          } catch (err) { toast('Falha ao importar: ' + err.message, 'error'); }
        };
        reader.readAsText(file);
      };

      document.getElementById('btn-wifi-reset').onclick = async function () {
        if (!(await confirmDialog({ title: 'Reiniciar Wi-Fi em modo AP?', message: 'O ESP8266 criará a rede Area27-Sinuca-Config.', confirmLabel: 'Reiniciar Wi-Fi', danger: true }))) return;
        try {
          await Api.post('/wifi/reset', {});
          toast('Wi-Fi resetado! Conecte-se ao AP Area27-Sinuca-Config.');
        } catch (err) { toast(err.message, 'error'); }
      };

      let updateUrl = '';
      document.getElementById('btn-check-ota').onclick = async function () {
        const st = document.getElementById('ota-status');
        st.textContent = 'Verificando no GitHub...';
        try {
          const info = await Api.get('/api/v1/update/check', 15000);
          if (info.update_available) {
            updateUrl = info.firmware_url || '';
            st.innerHTML = '<span class="text-primary">Nova versão: ' + esc(info.latest_version) + '</span> — ' + esc(info.changelog || '');
            document.getElementById('btn-start-ota').classList.remove('hidden');
          } else {
            st.textContent = 'Sistema atualizado (' + (info.current_version || 'v2.0.7') + ').';
          }
        } catch (err) { st.textContent = 'Erro: ' + err.message; }
      };

      document.getElementById('btn-start-ota').onclick = async function () {
        if (!(await confirmDialog({ title: 'Atualizar firmware OTA?', message: 'Não desligue o ESP8266 durante a atualização.', confirmLabel: 'Atualizar agora' }))) return;
        try {
          const res = await Api.post('/api/v1/update/start', updateUrl ? { url: updateUrl } : {});
          toast(res.message || 'Atualização iniciada!');
        } catch (err) { toast(err.message, 'error'); }
      };

      document.getElementById('btn-reset-ranking').onclick = async function () {
        if (!(await confirmDialog({ title: 'Zerar todo o ranking?', message: 'Vitórias, derrotas e ELO serão zerados.', confirmLabel: 'Zerar ranking', danger: true }))) return;
        try {
          await Api.post('/ranking/reset', {});
          toast('Ranking zerado!');
        } catch (err) { toast(err.message, 'error'); }
      };

      document.getElementById('btn-clear-players').onclick = async function () {
        if (!(await confirmDialog({ title: 'Apagar TODOS os jogadores?', message: 'Ação irreversível! Todo o elenco será excluído.', confirmLabel: 'Apagar tudo', danger: true }))) return;
        try {
          await Api.post('/players/clear', {});
          toast('Jogadores removidos.');
          loadPlayersSelect();
        } catch (err) { toast(err.message, 'error'); }
      };

      syncAuth();
    },

    wifi: function () {
      let chosenSsid = '';
      function go(step) {
        for (let i = 1; i <= 4; i++) {
          document.getElementById('w-step-' + i).classList.toggle('hidden', i !== step);
        }
        document.getElementById('w-badge').textContent = 'Passo ' + step + '/4';
      }

      async function scan() {
        const list = document.getElementById('w-networks');
        list.innerHTML = '<div class="label-sm">Buscando redes Wi-Fi próximas...</div>';
        try {
          const nets = (await Api.get('/wifi/scan', 15000)) || [];
          if (!nets.length) {
            list.innerHTML = '<div class="empty-state">Nenhuma rede encontrada.</div>';
            return;
          }
          nets.sort(function (a, b) { return b.rssi - a.rssi; });
          list.innerHTML = nets.map(function (n) {
            const sig = n.rssi > -60 ? 'Sinal excelente' : (n.rssi > -75 ? 'Sinal bom' : 'Sinal fraco');
            return '<button type="button" class="btn btn-secondary btn-full justify-between" data-ssid="' + esc(n.ssid) + '">' +
              '<span class="flex items-center gap-sm">' + ico('wifi', 'text-primary') + '<span>' + esc(n.ssid) + '</span></span>' +
              '<span class="label-sm">' + sig + ' (' + n.rssi + ' dBm)</span></button>';
          }).join('');
          list.querySelectorAll('button[data-ssid]').forEach(function (b) {
            b.onclick = function () {
              chosenSsid = b.dataset.ssid;
              document.getElementById('w-ssid-in').value = chosenSsid;
              document.getElementById('w-ssid-label').textContent = chosenSsid;
              go(3);
            };
          });
        } catch (err) {
          list.innerHTML = '<div class="empty-state text-error">Erro ao buscar redes: ' + esc(err.message) + '</div>';
        }
      }

      document.getElementById('w-start').onclick = function () { go(2); scan(); };
      document.getElementById('w-rescan').onclick = scan;
      document.getElementById('w-back-1').onclick = function () { go(1); };
      document.getElementById('w-back-2').onclick = function () { go(2); };
      document.getElementById('w-manual-btn').onclick = function () { go(3); };
      document.getElementById('w-toggle-pass').onclick = function () {
        const inp = document.getElementById('w-pass-in');
        inp.type = inp.type === 'password' ? 'text' : 'password';
      };

      document.getElementById('w-form').onsubmit = async function (e) {
        e.preventDefault();
        const ssid = document.getElementById('w-ssid-in').value.trim();
        const pass = document.getElementById('w-pass-in').value;
        if (!ssid) { toast('Informe o SSID da rede.', 'error'); return; }
        const btn = document.getElementById('w-submit');
        btn.disabled = true; btn.textContent = 'Salvando...';
        try {
          await Api.postForm('/wifi/save', { ssid: ssid, password: pass });
          go(4);
        } catch (_) {
          // ESP restarts immediately on /wifi/save
          go(4);
        }
      };
    },

    about: async function () {
      mountShell({ page: 'about', title: 'Sobre o Sistema', subtitle: 'Área27 Sinuca • ESP8266' });
      const verEl = document.getElementById('about-status');
      try {
        const info = await Api.get('/api/v1/update/check', 12000);
        verEl.textContent = info.update_available
          ? ('Nova versão disponível: ' + info.latest_version)
          : ('Versão atualizada (' + (info.current_version || 'v2.0.7') + ')');
      } catch (_) {
        verEl.textContent = 'Modo offline local ativo (sem internet para checar GitHub).';
      }
    }
  };

  global.A27 = { ico: ico, esc: esc, toast: toast, confirmDialog: confirmDialog };

  document.addEventListener('DOMContentLoaded', function () {
    const page = document.body.dataset.page;
    if (page && Pages[page]) Pages[page]();
  });
})(window);
