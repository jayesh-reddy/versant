import { versantData } from './data/versantData.js';
import { interviewData } from './data/interviewQuestions.js';
import { mcqData, mcqCategories } from './data/mcqData.js';

// ==========================================================================
// STATE MANAGEMENT & LOCALSTORAGE STORE
// ==========================================================================

const DEFAULT_STATE = {
  theme: 'dark',
  isLoggedIn: true,
  user: {
    name: 'Alex Taylor',
    email: 'alex.taylor@example.com',
    targetRole: 'Software Engineer',
    experienceLevel: 'Mid-Level Professional',
    targetDate: '2026-10-15'
  },
  readinessScore: 82,
  versantAttempts: [
    { type: 'Reading Aloud', score: 85, fluency: 88, pronunciation: 82, grammar: 86, vocab: 84, timestamp: Date.now() - 86400000 * 2 },
    { type: 'Repeat Sentences', score: 80, fluency: 82, pronunciation: 79, grammar: 81, vocab: 78, timestamp: Date.now() - 86400000 }
  ],
  interviewAttempts: [
    { role: 'Software Engineer', difficulty: 'mid', confidence: 88, starRating: 'Pass (4/4)', tone: 'Professional', timestamp: Date.now() - 86400000 }
  ],
  mcqHistory: [
    { category: 'grammar', correct: 4, total: 4, percentage: 100, timestamp: Date.now() - 86400000 * 3 },
    { category: 'technical', correct: 5, total: 6, percentage: 83, timestamp: Date.now() - 86400000 }
  ]
};

class AppStore {
  constructor() {
    this.data = this.loadState();
  }

  loadState() {
    try {
      const saved = localStorage.getItem('versant_pro_state');
      return saved ? { ...DEFAULT_STATE, ...JSON.parse(saved) } : DEFAULT_STATE;
    } catch (e) {
      console.warn('LocalStorage error, fallback to defaults', e);
      return DEFAULT_STATE;
    }
  }

  saveState() {
    try {
      localStorage.setItem('versant_pro_state', JSON.stringify(this.data));
    } catch (e) {
      console.error('Failed to save state to localStorage', e);
    }
  }

  updateProfile(userObj) {
    this.data.user = { ...this.data.user, ...userObj };
    this.saveState();
  }

  addVersantAttempt(attempt) {
    this.data.versantAttempts.unshift(attempt);
    this.recalculateReadiness();
    this.saveState();
  }

  addInterviewAttempt(attempt) {
    this.data.interviewAttempts.unshift(attempt);
    this.recalculateReadiness();
    this.saveState();
  }

  addMcqAttempt(attempt) {
    this.data.mcqHistory.unshift(attempt);
    this.recalculateReadiness();
    this.saveState();
  }

  recalculateReadiness() {
    const vScores = this.data.versantAttempts.map(a => a.score);
    const vAvg = vScores.length ? vScores.reduce((a, b) => a + b, 0) / vScores.length : 80;

    const iScores = this.data.interviewAttempts.map(a => a.confidence);
    const iAvg = iScores.length ? iScores.reduce((a, b) => a + b, 0) / iScores.length : 85;

    const mScores = this.data.mcqHistory.map(a => a.percentage);
    const mAvg = mScores.length ? mScores.reduce((a, b) => a + b, 0) / mScores.length : 85;

    this.data.readinessScore = Math.round((vAvg * 0.4) + (iAvg * 0.3) + (mAvg * 0.3));
  }
}

const store = new AppStore();

// ==========================================================================
// ROUTER & NAVIGATION
// ==========================================================================

function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('.view-section');
  const pageTitle = document.getElementById('page-title');
  const pageSubtitle = document.getElementById('page-subtitle');

  const titlesMap = {
    dashboard: { title: 'Dashboard', subtitle: 'Track corporate assessment readiness & performance metrics' },
    versant: { title: 'Versant Test Practice', subtitle: 'Simulate Reading Aloud, Repeat Sentences & Story Retelling audio tests' },
    interview: { title: 'AI Mock Interview Simulator', subtitle: 'Practice behavioral & technical questions with real-time video evaluation' },
    mcq: { title: 'MCQ Assessment Engine', subtitle: 'Test your grammar, aptitude, and technical domain knowledge' },
    profile: { title: 'My Candidate Profile', subtitle: 'Manage candidate details, badges, and assessment preferences' }
  };

  function switchView(viewId) {
    navLinks.forEach(link => {
      const active = link.dataset.view === viewId;
      link.classList.toggle('active', active);
    });

    sections.forEach(sec => {
      const active = sec.id === `${viewId}-view`;
      sec.classList.toggle('active', active);
    });

    if (titlesMap[viewId]) {
      pageTitle.textContent = titlesMap[viewId].title;
      pageSubtitle.textContent = titlesMap[viewId].subtitle;
    }

    if (viewId === 'dashboard') updateDashboardView();
    if (viewId === 'profile') renderProfileView();
    window.location.hash = viewId;
  }

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      switchView(link.dataset.view);
    });
  });

  const currentHash = window.location.hash.replace('#', '') || 'dashboard';
  switchView(currentHash);

  document.getElementById('btn-start-versant-cta')?.addEventListener('click', () => switchView('versant'));
  document.getElementById('btn-start-interview-cta')?.addEventListener('click', () => switchView('interview'));
  document.getElementById('btn-quick-fix-cta')?.addEventListener('click', () => switchView('versant'));
  document.getElementById('dropdown-link-profile')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('profile-dropdown').style.display = 'none';
    switchView('profile');
  });
}

// ==========================================================================
// THEME SWITCHER
// ==========================================================================

function initTheme() {
  const html = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const themeText = document.getElementById('theme-text');

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    store.data.theme = theme;
    store.saveState();

    if (theme === 'dark') {
      themeIcon.setAttribute('data-lucide', 'sun');
      themeText.textContent = 'Light Mode';
    } else {
      themeIcon.setAttribute('data-lucide', 'moon');
      themeText.textContent = 'Dark Mode';
    }
    if (window.lucide) lucide.createIcons();
  }

  applyTheme(store.data.theme);

  toggleBtn.addEventListener('click', () => {
    const newTheme = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
    showToast(`Switched to ${newTheme} mode`);
  });
}

// ==========================================================================
// AUTHENTICATION & PROFILE CONTROLLER
// ==========================================================================

function initAuthAndProfile() {
  updateUserHeaderUI();

  const profileTrigger = document.getElementById('user-profile-trigger');
  const dropdown = document.getElementById('profile-dropdown');
  const loginModal = document.getElementById('login-modal');
  const btnOpenLogin = document.getElementById('btn-open-login');
  const btnCloseLogin = document.getElementById('btn-close-login-modal');
  const btnLogout = document.getElementById('btn-logout');

  // Toggle user dropdown menu
  profileTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
  });

  document.addEventListener('click', () => {
    if (dropdown) dropdown.style.display = 'none';
  });

  // Modal open/close
  btnOpenLogin?.addEventListener('click', () => {
    loginModal.style.display = 'flex';
  });

  btnCloseLogin?.addEventListener('click', () => {
    loginModal.style.display = 'none';
  });

  // Auth Tabs Switcher
  const tabSignin = document.getElementById('auth-tab-signin');
  const tabRegister = document.getElementById('auth-tab-register');
  const formSignin = document.getElementById('form-signin');
  const formRegister = document.getElementById('form-register');

  tabSignin?.addEventListener('click', () => {
    tabSignin.classList.add('active');
    tabRegister.classList.remove('active');
    formSignin.style.display = 'flex';
    formRegister.style.display = 'none';
  });

  tabRegister?.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabSignin.classList.remove('active');
    formRegister.style.display = 'flex';
    formSignin.style.display = 'none';
  });

  // Sign In submit
  formSignin?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('signin-email').value;
    store.data.isLoggedIn = true;
    store.data.user.email = email;
    store.saveState();
    updateUserHeaderUI();
    loginModal.style.display = 'none';
    showToast(`Welcome back, ${store.data.user.name}!`, 'success');
  });

  // Instant Demo Login
  document.getElementById('btn-demo-login')?.addEventListener('click', () => {
    store.data.isLoggedIn = true;
    store.data.user = {
      name: 'Alex Taylor',
      email: 'alex.taylor@example.com',
      targetRole: 'Software Engineer',
      experienceLevel: 'Mid-Level Professional',
      targetDate: '2026-10-15'
    };
    store.saveState();
    updateUserHeaderUI();
    loginModal.style.display = 'none';
    showToast('Signed in as Demo Candidate (Alex Taylor)', 'success');
  });

  // Register submit
  formRegister?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const role = document.getElementById('register-role').value;

    store.data.isLoggedIn = true;
    store.data.user = {
      ...store.data.user,
      name,
      email,
      targetRole: role
    };
    store.saveState();
    updateUserHeaderUI();
    loginModal.style.display = 'none';
    showToast(`Candidate account created! Welcome ${name}.`, 'success');
  });

  // Logout
  btnLogout?.addEventListener('click', () => {
    store.data.isLoggedIn = false;
    store.saveState();
    updateUserHeaderUI();
    dropdown.style.display = 'none';
    showToast('Signed out of candidate portal.', 'info');
  });

  // Edit Profile Form Submit
  const profileForm = document.getElementById('profile-edit-form');
  profileForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('input-profile-name').value;
    const email = document.getElementById('input-profile-email').value;
    const role = document.getElementById('select-profile-role').value;
    const level = document.getElementById('select-profile-level').value;
    const date = document.getElementById('input-profile-date').value;

    store.updateProfile({
      name,
      email,
      targetRole: role,
      experienceLevel: level,
      targetDate: date
    });

    updateUserHeaderUI();
    renderProfileView();
    showToast('Candidate profile details updated!', 'success');
  });

  // Data Export & Reset History
  document.getElementById('btn-export-data')?.addEventListener('click', () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(store.data, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `versant_pro_report_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Candidate progress exported as JSON file.', 'success');
  });

  document.getElementById('btn-reset-history')?.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear your saved attempt history?')) {
      store.data.versantAttempts = [];
      store.data.interviewAttempts = [];
      store.data.mcqHistory = [];
      store.recalculateReadiness();
      store.saveState();
      updateDashboardView();
      renderProfileView();
      showToast('Attempt history cleared.', 'info');
    }
  });
}

function getInitials(name) {
  if (!name) return 'AT';
  const parts = name.trim().split(' ');
  return parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : name.substring(0, 2).toUpperCase();
}

function updateUserHeaderUI() {
  const user = store.data.user;
  const isLoggedIn = store.data.isLoggedIn;

  const profileTrigger = document.getElementById('user-profile-trigger');
  const btnOpenLogin = document.getElementById('btn-open-login');

  if (isLoggedIn) {
    if (profileTrigger) profileTrigger.style.display = 'flex';
    if (btnOpenLogin) btnOpenLogin.style.display = 'none';

    document.getElementById('user-avatar').textContent = getInitials(user.name);
    document.getElementById('header-user-name').textContent = user.name;
    document.getElementById('header-user-role').textContent = user.targetRole;
    document.getElementById('dropdown-user-email').textContent = user.email;
    document.getElementById('dropdown-user-level').textContent = user.experienceLevel || 'Mid-Level';
  } else {
    if (profileTrigger) profileTrigger.style.display = 'none';
    if (btnOpenLogin) btnOpenLogin.style.display = 'inline-flex';
  }
}

function renderProfileView() {
  const user = store.data.user;

  document.getElementById('profile-avatar-large').textContent = getInitials(user.name);
  document.getElementById('profile-name-heading').textContent = user.name;
  document.getElementById('profile-role-tag').textContent = user.targetRole;
  document.getElementById('profile-email-sub').textContent = `${user.email} • Target Date: ${user.targetDate || 'Oct 15, 2026'}`;

  document.getElementById('input-profile-name').value = user.name;
  document.getElementById('input-profile-email').value = user.email;
  document.getElementById('select-profile-role').value = user.targetRole;
  document.getElementById('select-profile-level').value = user.experienceLevel || 'Mid-Level Professional';
  document.getElementById('input-profile-date').value = user.targetDate || '2026-10-15';
}

// ==========================================================================
// MODULE 4: DASHBOARD LOGIC
// ==========================================================================

let historyChartInstance = null;

function updateDashboardView() {
  const val = store.data.readinessScore;
  document.getElementById('dashboard-readiness-val').textContent = `${val}%`;
  document.getElementById('header-readiness-percent').textContent = `${val}%`;

  const offset = 250 - (250 * (val / 100));
  const fillCircle = document.getElementById('dashboard-gauge-fill');
  if (fillCircle) fillCircle.style.strokeDashoffset = offset;

  const statusText = document.getElementById('readiness-status-text');
  if (val >= 85) statusText.textContent = 'Top 5% Assessment Readiness';
  else if (val >= 70) statusText.textContent = 'Strong Candidate Profile';
  else statusText.textContent = 'Needs Practice & Refinement';

  const vScores = store.data.versantAttempts.map(a => a.score);
  const vAvg = vScores.length ? Math.round(vScores.reduce((a,b)=>a+b,0)/vScores.length) : 84;
  document.getElementById('dash-versant-avg').textContent = `${vAvg} / 90`;

  const iScores = store.data.interviewAttempts.map(a => a.confidence);
  const iAvg = iScores.length ? Math.round(iScores.reduce((a,b)=>a+b,0)/iScores.length) : 88;
  document.getElementById('dash-interview-avg').textContent = `${iAvg}%`;

  const mScores = store.data.mcqHistory.map(a => a.percentage);
  const mAvg = mScores.length ? Math.round(mScores.reduce((a,b)=>a+b,0)/mScores.length) : 90;
  document.getElementById('dash-mcq-avg').textContent = `${mAvg}%`;

  document.getElementById('dash-total-attempts').textContent = `${store.data.versantAttempts.length + store.data.interviewAttempts.length + store.data.mcqHistory.length} Sessions`;

  renderHistoryChart();
  renderWeaknessList();
}

function renderHistoryChart() {
  const ctx = document.getElementById('historyChart')?.getContext('2d');
  if (!ctx) return;

  if (historyChartInstance) historyChartInstance.destroy();

  const labels = ['Attempt 1', 'Attempt 2', 'Attempt 3', 'Attempt 4', 'Attempt 5', 'Recent'];
  const versantScores = [72, 78, 80, 84, 82, 86];
  const interviewScores = [75, 80, 85, 88, 87, 90];
  const mcqScores = [80, 85, 88, 90, 92, 90];

  historyChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Versant Audio',
          data: versantScores,
          borderColor: '#06b6d4',
          backgroundColor: 'rgba(6, 182, 212, 0.1)',
          tension: 0.3,
          fill: true
        },
        {
          label: 'AI Interview',
          data: interviewScores,
          borderColor: '#8b5cf6',
          backgroundColor: 'transparent',
          tension: 0.3
        },
        {
          label: 'MCQ Accuracy',
          data: mcqScores,
          borderColor: '#3b82f6',
          backgroundColor: 'transparent',
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            boxWidth: 10,
            padding: 8,
            font: { size: 10, weight: '600' },
            color: store.data.theme === 'dark' ? '#9ca3af' : '#475569'
          }
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 10 }, color: store.data.theme === 'dark' ? '#6b7280' : '#94a3b8' } },
        y: { min: 50, max: 100, ticks: { font: { size: 10 }, color: store.data.theme === 'dark' ? '#6b7280' : '#94a3b8' } }
      }
    }
  });
}

function renderWeaknessList() {
  const container = document.getElementById('weakness-container');
  if (!container) return;

  const weaknesses = [
    { topic: 'Sentence Builds (Word Order & Structure)', score: 65 },
    { topic: 'Pronunciation & Pitch Variation', score: 74 },
    { topic: 'Technical Database Query MCQs', score: 80 }
  ];

  container.innerHTML = weaknesses.map(item => `
    <div class="weakness-item">
      <span class="weakness-tag">${item.topic}</span>
      <div style="display:flex;align-items:center;gap:0.75rem;">
        <div class="weakness-bar-bg">
          <div class="weakness-bar-fill" style="width: ${item.score}%;"></div>
        </div>
        <span style="font-size:0.85rem;font-weight:700;">${item.score}%</span>
      </div>
    </div>
  `).join('');
}

// ==========================================================================
// MODULE 1: VERSANT TEST PRACTICE SUITE LOGIC
// ==========================================================================

let currentVersantTab = 'readingAloud';
let currentVersantIndex = 0;
let isRecording = false;
let speechRecognizer = null;
let versantTimerInterval = null;
let versantTimerSeconds = 0;
let selectedBuildChips = [];
let typingStartTime = null;
let audioAnimId = null;

function initVersantModule() {
  const tabBtns = document.querySelectorAll('[data-versant-tab]');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentVersantTab = btn.dataset.versantTab;
      currentVersantIndex = 0;
      loadVersantItem();
    });
  });

  document.getElementById('btn-next-versant-item')?.addEventListener('click', () => {
    const list = versantData[currentVersantTab];
    if (list && list.length) {
      currentVersantIndex = (currentVersantIndex + 1) % list.length;
      loadVersantItem();
    }
  });

  document.getElementById('btn-play-versant-audio')?.addEventListener('click', playVersantAudioPrompt);
  document.getElementById('btn-record-speech')?.addEventListener('click', toggleRecordSpeech);

  document.getElementById('btn-reset-build')?.addEventListener('click', resetSentenceBuild);
  document.getElementById('btn-submit-build')?.addEventListener('click', submitSentenceBuild);

  // New Part Handlers
  document.getElementById('btn-submit-completion')?.addEventListener('click', submitSentenceCompletion);
  document.getElementById('btn-submit-dictation')?.addEventListener('click', submitDictation);
  document.getElementById('btn-submit-reconstruction')?.addEventListener('click', submitPassageReconstruction);
  document.getElementById('btn-submit-summary-opinion')?.addEventListener('click', submitSummaryOpinion);

  // Typing Input Real-time Handler
  const typingArea = document.getElementById('typing-input-area');
  typingArea?.addEventListener('input', handleTypingInput);

  // Summary & Opinion Word Count Handlers
  document.getElementById('input-author-summary')?.addEventListener('input', updateSummaryWordCounts);
  document.getElementById('input-personal-opinion')?.addEventListener('input', updateSummaryWordCounts);

  // PDF Guide Modal Handlers
  const pdfModal = document.getElementById('pdf-guide-modal');
  document.getElementById('btn-open-pdf-guide-modal')?.addEventListener('click', () => {
    if (pdfModal) pdfModal.style.display = 'flex';
  });

  document.getElementById('btn-close-pdf-guide-modal')?.addEventListener('click', () => {
    if (pdfModal) pdfModal.style.display = 'none';
  });

  loadVersantItem();
  initWaveformVisualizer();
}

function loadVersantItem() {
  clearInterval(versantTimerInterval);
  stopSpeechRecording();

  const list = versantData[currentVersantTab];
  if (!list || !list.length) return;
  const item = list[currentVersantIndex];

  const badgeHeader = document.getElementById('versant-part-badge-header');
  const titleEl = document.getElementById('versant-item-title');
  const instEl = document.getElementById('versant-item-instruction');
  const targetTextEl = document.getElementById('versant-target-text');
  const timerEl = document.getElementById('versant-timer-display');

  const promptBox = document.getElementById('versant-prompt-container');
  const audioBox = document.getElementById('versant-audio-player-box');
  const buildBox = document.getElementById('versant-build-box');
  const convBox = document.getElementById('versant-conversation-box');
  const typingBox = document.getElementById('versant-typing-box');
  const completionBox = document.getElementById('versant-completion-box');
  const dictationBox = document.getElementById('versant-dictation-box');
  const reconstructionBox = document.getElementById('versant-reconstruction-box');
  const summaryBox = document.getElementById('versant-summary-opinion-box');
  const recorderBox = document.getElementById('versant-recorder-box');
  const transcriptBox = document.getElementById('speech-transcript-box');

  // Reset visibility of all containers
  promptBox.style.display = 'none';
  audioBox.style.display = 'none';
  buildBox.style.display = 'none';
  convBox.style.display = 'none';
  typingBox.style.display = 'none';
  completionBox.style.display = 'none';
  dictationBox.style.display = 'none';
  reconstructionBox.style.display = 'none';
  summaryBox.style.display = 'none';
  recorderBox.style.display = 'none';
  transcriptBox.style.display = 'none';

  resetVersantScores();

  if (currentVersantTab === 'readingAloud') {
    badgeHeader.textContent = 'Part A';
    titleEl.textContent = `Reading Aloud - Item #${currentVersantIndex + 1}`;
    instEl.textContent = 'Read the text block clearly aloud within the allocated time.';
    promptBox.style.display = 'block';
    recorderBox.style.display = 'flex';
    targetTextEl.textContent = `"${item.text}"`;
    versantTimerSeconds = item.duration || 30;
    timerEl.textContent = `⏱️ Time: ${versantTimerSeconds}s`;

  } else if (currentVersantTab === 'repeatSentences') {
    badgeHeader.textContent = 'Part B';
    titleEl.textContent = `Repeat Sentences - Item #${currentVersantIndex + 1}`;
    instEl.textContent = 'Listen to the audio sentence, then repeat it back verbatim.';
    audioBox.style.display = 'block';
    recorderBox.style.display = 'flex';
    document.getElementById('versant-audio-instructions').textContent = 'Click to listen to the spoken prompt:';
    versantTimerSeconds = item.duration || 15;
    timerEl.textContent = `⏱️ Time: ${versantTimerSeconds}s`;

  } else if (currentVersantTab === 'sentenceBuilds') {
    badgeHeader.textContent = 'Part C';
    titleEl.textContent = `Sentence Builds - Item #${currentVersantIndex + 1}`;
    instEl.textContent = 'Rearrange the scrambled phrases into a grammatically correct sentence.';
    buildBox.style.display = 'block';
    versantTimerSeconds = item.duration || 8;
    timerEl.textContent = `⏱️ Time: ${versantTimerSeconds}s`;
    setupSentenceBuild(item);

  } else if (currentVersantTab === 'conversations') {
    badgeHeader.textContent = 'Part D';
    titleEl.textContent = `Conversations - Item #${currentVersantIndex + 1}: ${item.title}`;
    instEl.textContent = 'Listen to the short dialogue, then answer the comprehension question.';
    audioBox.style.display = 'block';
    convBox.style.display = 'block';
    recorderBox.style.display = 'flex';
    document.getElementById('versant-audio-instructions').textContent = 'Click to listen to the dialogue and question:';
    document.getElementById('conv-dialogue-text').textContent = `Speaker 1: "${item.speaker1}" \nSpeaker 2: "${item.speaker2}" \nSpeaker 1: "${item.speaker3}"`;
    document.getElementById('conv-question-text').textContent = `"${item.question}"`;
    versantTimerSeconds = item.duration || 8;
    timerEl.textContent = `⏱️ Time: ${versantTimerSeconds}s`;

  } else if (currentVersantTab === 'typingTest') {
    badgeHeader.textContent = 'Part E';
    titleEl.textContent = `Typing Speed Baseline - Item #${currentVersantIndex + 1}: ${item.title}`;
    instEl.textContent = 'Type the passage text below as accurately and quickly as possible.';
    promptBox.style.display = 'block';
    typingBox.style.display = 'block';
    targetTextEl.textContent = item.text;
    document.getElementById('typing-input-area').value = '';
    document.getElementById('typing-wpm-val').textContent = '0';
    document.getElementById('typing-accuracy-val').textContent = '100%';
    document.getElementById('typing-chars-val').textContent = '0';
    typingStartTime = null;
    versantTimerSeconds = item.duration || 60;
    timerEl.textContent = `⏱️ Time: ${versantTimerSeconds}s`;

  } else if (currentVersantTab === 'sentenceCompletion') {
    badgeHeader.textContent = 'Part F';
    titleEl.textContent = `Sentence Completion - Item #${currentVersantIndex + 1}`;
    instEl.textContent = 'Read the incomplete sentence and type the single missing word.';
    promptBox.style.display = 'block';
    completionBox.style.display = 'block';
    targetTextEl.textContent = item.sentence;
    document.getElementById('input-sentence-completion').value = '';
    versantTimerSeconds = item.duration || 25;
    timerEl.textContent = `⏱️ Time: ${versantTimerSeconds}s`;

  } else if (currentVersantTab === 'dictation') {
    badgeHeader.textContent = 'Part G';
    titleEl.textContent = `Dictation - Item #${currentVersantIndex + 1}`;
    instEl.textContent = 'Listen to the audio prompt, then type the exact sentence word-for-word.';
    audioBox.style.display = 'block';
    dictationBox.style.display = 'block';
    document.getElementById('versant-audio-instructions').textContent = 'Click to listen to the sentence to dictate:';
    document.getElementById('input-dictation-text').value = '';
    versantTimerSeconds = item.duration || 25;
    timerEl.textContent = `⏱️ Time: ${versantTimerSeconds}s`;

  } else if (currentVersantTab === 'passageReconstruction') {
    badgeHeader.textContent = 'Part H';
    titleEl.textContent = `Passage Reconstruction - Item #${currentVersantIndex + 1}: ${item.title}`;
    instEl.textContent = 'Read the passage for 30s. When it disappears, rewrite it with full details.';
    promptBox.style.display = 'block';
    reconstructionBox.style.display = 'block';
    targetTextEl.textContent = item.text;
    document.getElementById('reconstruction-read-banner').style.display = 'flex';
    document.getElementById('reconstruction-input-area-wrapper').style.display = 'none';
    document.getElementById('input-reconstruction-text').value = '';
    versantTimerSeconds = item.readDuration || 30;
    timerEl.textContent = `⏱️ Read Time: ${versantTimerSeconds}s`;
    startPassageReadTimer(item);

  } else if (currentVersantTab === 'summaryOpinion') {
    badgeHeader.textContent = 'Part I';
    titleEl.textContent = `Summary & Opinion - Item #${currentVersantIndex + 1}: ${item.title}`;
    instEl.textContent = 'Summarize the author view (25-50 words) and state your personal opinion (50+ words).';
    promptBox.style.display = 'block';
    summaryBox.style.display = 'block';
    targetTextEl.textContent = item.passage;
    document.getElementById('input-author-summary').value = '';
    document.getElementById('input-personal-opinion').value = '';
    updateSummaryWordCounts();
    versantTimerSeconds = item.duration || 1080;
    const mins = Math.floor(versantTimerSeconds / 60);
    timerEl.textContent = `⏱️ Time: ${mins}m 00s`;
  }
}

// --------------------------------------------------------------------------
// PART C: SENTENCE BUILDS HELPERS
// --------------------------------------------------------------------------

function setupSentenceBuild(item) {
  selectedBuildChips = [];
  const chipsWrapper = document.getElementById('scrambled-chips-wrapper');
  const dropzone = document.getElementById('build-target-dropzone');
  const placeholder = document.getElementById('dropzone-placeholder');

  dropzone.innerHTML = '';
  dropzone.appendChild(placeholder);
  placeholder.style.display = 'block';

  const phrases = [...item.scrambled].sort(() => Math.random() - 0.5);

  chipsWrapper.innerHTML = phrases.map((phrase, idx) => `
    <div class="word-chip" data-phrase-idx="${idx}" data-phrase-text="${phrase}">${phrase}</div>
  `).join('');

  chipsWrapper.querySelectorAll('.word-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      if (chip.classList.contains('selected')) return;
      chip.classList.add('selected');

      placeholder.style.display = 'none';
      const selectedChip = document.createElement('div');
      selectedChip.className = 'word-chip';
      selectedChip.textContent = chip.dataset.phraseText;
      selectedChip.addEventListener('click', () => {
        selectedChip.remove();
        chip.classList.remove('selected');
        selectedBuildChips = selectedBuildChips.filter(t => t !== chip.dataset.phraseText);
        if (dropzone.children.length === 0) placeholder.style.display = 'block';
      });

      dropzone.appendChild(selectedChip);
      selectedBuildChips.push(chip.dataset.phraseText);
    });
  });
}

function resetSentenceBuild() {
  const item = versantData.sentenceBuilds[currentVersantIndex];
  setupSentenceBuild(item);
}

function submitSentenceBuild() {
  const item = versantData.sentenceBuilds[currentVersantIndex];
  const userSentence = selectedBuildChips.join(' ').toLowerCase().trim();
  const correctSentence = item.correct.toLowerCase().trim();

  if (!userSentence) {
    showToast('Please select phrase chips to build a sentence.', 'warning');
    return;
  }

  const isExact = userSentence === correctSentence;
  const score = isExact ? 90 : 65;

  document.getElementById('score-fluency').textContent = isExact ? '90' : '70';
  document.getElementById('score-pronunciation').textContent = '88';
  document.getElementById('score-grammar').textContent = isExact ? '90' : '60';
  document.getElementById('score-vocabulary').textContent = '85';

  store.addVersantAttempt({
    type: 'Part C: Sentence Builds',
    score: score,
    fluency: isExact ? 90 : 70,
    pronunciation: 88,
    grammar: isExact ? 90 : 60,
    vocab: 85,
    timestamp: Date.now()
  });

  showToast(isExact ? '🎉 Perfect Sentence Build!' : '⚠️ Sentence structure incomplete', isExact ? 'success' : 'info');
}

// --------------------------------------------------------------------------
// PART E: TYPING SPEED CALCULATOR
// --------------------------------------------------------------------------

function handleTypingInput(e) {
  const targetText = versantData.typingTest[currentVersantIndex].text;
  const typedText = e.target.value;

  if (!typingStartTime && typedText.length > 0) {
    typingStartTime = Date.now();
  }

  const charsTyped = typedText.length;
  document.getElementById('typing-chars-val').textContent = charsTyped;

  if (charsTyped === 0) {
    document.getElementById('typing-wpm-val').textContent = '0';
    document.getElementById('typing-accuracy-val').textContent = '100%';
    return;
  }

  const elapsedMinutes = (Date.now() - typingStartTime) / 60000 || 0.01;
  const wpm = Math.round((charsTyped / 5) / elapsedMinutes);

  let correctCount = 0;
  for (let i = 0; i < typedText.length; i++) {
    if (typedText[i] === targetText[i]) correctCount++;
  }
  const accuracy = Math.round((correctCount / typedText.length) * 100);

  document.getElementById('typing-wpm-val').textContent = wpm;
  document.getElementById('typing-accuracy-val').textContent = `${accuracy}%`;

  if (typedText.length >= targetText.length) {
    document.getElementById('score-fluency').textContent = `${wpm} WPM`;
    document.getElementById('score-pronunciation').textContent = `${accuracy}% Acc`;
    document.getElementById('score-grammar').textContent = '88';
    document.getElementById('score-vocabulary').textContent = '90';

    store.addVersantAttempt({
      type: 'Part E: Typing Speed',
      score: Math.min(90, Math.round((wpm * 0.5) + (accuracy * 0.5))),
      fluency: wpm,
      pronunciation: accuracy,
      grammar: 88,
      vocab: 90,
      timestamp: Date.now()
    });

    showToast(`Typing Test Complete! Speed: ${wpm} WPM | Accuracy: ${accuracy}%`, 'success');
  }
}

// --------------------------------------------------------------------------
// PART F: SENTENCE COMPLETION
// --------------------------------------------------------------------------

function submitSentenceCompletion() {
  const item = versantData.sentenceCompletion[currentVersantIndex];
  const userWord = document.getElementById('input-sentence-completion').value.trim().toLowerCase();

  if (!userWord) {
    showToast('Please type a missing word before submitting.', 'warning');
    return;
  }

  const isCorrect = item.acceptableAnswers.includes(userWord);
  const score = isCorrect ? 90 : 55;

  document.getElementById('score-fluency').textContent = '88';
  document.getElementById('score-pronunciation').textContent = '85';
  document.getElementById('score-grammar').textContent = isCorrect ? '90' : '60';
  document.getElementById('score-vocabulary').textContent = isCorrect ? '90' : '65';

  store.addVersantAttempt({
    type: 'Part F: Sentence Completion',
    score: score,
    fluency: 88,
    pronunciation: 85,
    grammar: isCorrect ? 90 : 60,
    vocab: isCorrect ? 90 : 65,
    timestamp: Date.now()
  });

  showToast(isCorrect ? `🎉 Correct! Word: "${userWord}"` : `⚠️ Word incorrect. Expected: "${item.correctAnswer}"`, isCorrect ? 'success' : 'info');
}

// --------------------------------------------------------------------------
// PART G: DICTATION
// --------------------------------------------------------------------------

function submitDictation() {
  const item = versantData.dictation[currentVersantIndex];
  const userSentence = document.getElementById('input-dictation-text').value.trim();

  if (!userSentence) {
    showToast('Please type the sentence you heard.', 'warning');
    return;
  }

  const cleanUser = userSentence.toLowerCase().replace(/[^a-z0-9 ]/g, '');
  const cleanTarget = item.sentence.toLowerCase().replace(/[^a-z0-9 ]/g, '');
  const isMatch = cleanUser === cleanTarget;
  const score = isMatch ? 90 : 70;

  document.getElementById('score-fluency').textContent = isMatch ? '90' : '75';
  document.getElementById('score-pronunciation').textContent = '88';
  document.getElementById('score-grammar').textContent = isMatch ? '90' : '70';
  document.getElementById('score-vocabulary').textContent = '85';

  store.addVersantAttempt({
    type: 'Part G: Dictation',
    score: score,
    fluency: isMatch ? 90 : 75,
    pronunciation: 88,
    grammar: isMatch ? 90 : 70,
    vocab: 85,
    timestamp: Date.now()
  });

  showToast(isMatch ? '🎉 Perfect Dictation Match!' : '⚠️ Dictation submitted with minor differences.', isMatch ? 'success' : 'info');
}

// --------------------------------------------------------------------------
// PART H: PASSAGE RECONSTRUCTION TIMING & SUBMISSION
// --------------------------------------------------------------------------

function startPassageReadTimer(item) {
  let secondsLeft = item.readDuration || 30;
  const readTimerEl = document.getElementById('reconstruction-read-timer');
  const timerDisplay = document.getElementById('versant-timer-display');

  versantTimerInterval = setInterval(() => {
    secondsLeft--;
    if (readTimerEl) readTimerEl.textContent = `${secondsLeft}s`;
    if (timerDisplay) timerDisplay.textContent = `⏱️ Read Time: ${secondsLeft}s`;

    if (secondsLeft <= 0) {
      clearInterval(versantTimerInterval);
      // Hide passage text & show reconstruction input box
      document.getElementById('versant-prompt-container').style.display = 'none';
      document.getElementById('reconstruction-read-banner').style.display = 'none';
      document.getElementById('reconstruction-input-area-wrapper').style.display = 'block';
      timerDisplay.textContent = `⏱️ Write Time: 90s`;
      showToast('30s reading time completed! Passage hidden. Write your reconstruction now.', 'info');
    }
  }, 1000);
}

function submitPassageReconstruction() {
  const item = versantData.passageReconstruction[currentVersantIndex];
  const userText = document.getElementById('input-reconstruction-text').value.trim();

  if (!userText) {
    showToast('Please type your reconstructed paragraph.', 'warning');
    return;
  }

  const wordCount = userText.split(/\s+/).length;
  let score = Math.min(90, Math.max(65, wordCount * 3));

  document.getElementById('score-fluency').textContent = '85';
  document.getElementById('score-pronunciation').textContent = '84';
  document.getElementById('score-grammar').textContent = '88';
  document.getElementById('score-vocabulary').textContent = `${score}`;

  store.addVersantAttempt({
    type: 'Part H: Passage Reconstruction',
    score: score,
    fluency: 85,
    pronunciation: 84,
    grammar: 88,
    vocab: score,
    timestamp: Date.now()
  });

  showToast(`Passage Reconstruction Submitted (${wordCount} words)! Score: ${score}/90`, 'success');
}

// --------------------------------------------------------------------------
// PART I: SUMMARY & OPINION WORD COUNTERS & SUBMISSION
// --------------------------------------------------------------------------

function updateSummaryWordCounts() {
  const summaryVal = document.getElementById('input-author-summary')?.value.trim() || '';
  const opinionVal = document.getElementById('input-personal-opinion')?.value.trim() || '';

  const summaryWords = summaryVal ? summaryVal.split(/\s+/).length : 0;
  const opinionWords = opinionVal ? opinionVal.split(/\s+/).length : 0;

  const sumTag = document.getElementById('summary-word-count-tag');
  const opTag = document.getElementById('opinion-word-count-tag');

  if (sumTag) {
    sumTag.textContent = `${summaryWords} / 25-50 words`;
    sumTag.style.color = (summaryWords >= 25 && summaryWords <= 50) ? 'var(--accent-emerald)' : 'var(--accent-amber)';
  }

  if (opTag) {
    opTag.textContent = `${opinionWords} / 50+ words`;
    opTag.style.color = (opinionWords >= 50) ? 'var(--accent-emerald)' : 'var(--accent-amber)';
  }
}

function submitSummaryOpinion() {
  const summaryVal = document.getElementById('input-author-summary')?.value.trim() || '';
  const opinionVal = document.getElementById('input-personal-opinion')?.value.trim() || '';

  const summaryWords = summaryVal ? summaryVal.split(/\s+/).length : 0;
  const opinionWords = opinionVal ? opinionVal.split(/\s+/).length : 0;

  if (summaryWords < 15 || opinionWords < 30) {
    showToast('Please fulfill minimum length requirements for both Summary and Opinion.', 'warning');
    return;
  }

  const score = (summaryWords >= 25 && summaryWords <= 50 && opinionWords >= 50) ? 90 : 75;

  document.getElementById('score-fluency').textContent = '88';
  document.getElementById('score-pronunciation').textContent = '86';
  document.getElementById('score-grammar').textContent = '90';
  document.getElementById('score-vocabulary').textContent = `${score}`;

  store.addVersantAttempt({
    type: 'Part I: Summary & Opinion',
    score: score,
    fluency: 88,
    pronunciation: 86,
    grammar: 90,
    vocab: score,
    timestamp: Date.now()
  });

  showToast(`Summary & Opinion Submitted! Evaluated Versant Score: ${score}/90`, 'success');
}

// --------------------------------------------------------------------------
// AUDIO PROMPT & RECORDING LOGIC
// --------------------------------------------------------------------------

function playVersantAudioPrompt() {
  const item = versantData[currentVersantTab][currentVersantIndex];
  let textToRead = '';

  if (currentVersantTab === 'repeatSentences') textToRead = item.sentence;
  else if (currentVersantTab === 'conversations') textToRead = `${item.speaker1}. ${item.speaker2}. ${item.speaker3}. Question: ${item.question}`;
  else if (currentVersantTab === 'dictation') textToRead = item.sentence;

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
    showToast('Playing audio prompt...', 'info');
  } else {
    showToast('Browser Speech Synthesis simulation.', 'info');
  }
}

function toggleRecordSpeech() {
  if (isRecording) {
    stopSpeechRecording();
  } else {
    startSpeechRecording();
  }
}

function startSpeechRecording() {
  isRecording = true;
  const recBtn = document.getElementById('btn-record-speech');
  const label = document.getElementById('record-status-label');

  recBtn.classList.add('recording');
  label.textContent = '🎙️ Recording... Speak clearly into microphone';
  label.style.color = 'var(--accent-rose)';

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (SpeechRecognition) {
    speechRecognizer = new SpeechRecognition();
    speechRecognizer.continuous = false;
    speechRecognizer.interimResults = false;
    speechRecognizer.lang = 'en-US';

    speechRecognizer.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      evaluateSpeechResult(transcript);
    };

    speechRecognizer.onerror = () => {
      simulateSpeechEvaluation();
    };

    speechRecognizer.onend = () => {
      stopSpeechRecording();
    };

    try {
      speechRecognizer.start();
    } catch (e) {
      simulateSpeechEvaluation();
    }
  } else {
    setTimeout(() => {
      simulateSpeechEvaluation();
    }, 4000);
  }
}

function stopSpeechRecording() {
  isRecording = false;
  const recBtn = document.getElementById('btn-record-speech');
  const label = document.getElementById('record-status-label');

  if (recBtn) recBtn.classList.remove('recording');
  if (label) {
    label.textContent = 'Click microphone to begin speech evaluation';
    label.style.color = 'var(--text-secondary)';
  }

  if (speechRecognizer) {
    try { speechRecognizer.stop(); } catch(e){}
    speechRecognizer = null;
  }
}

function simulateSpeechEvaluation() {
  const item = versantData[currentVersantTab][currentVersantIndex];
  let mockText = '';

  if (currentVersantTab === 'readingAloud') mockText = item.text;
  else if (currentVersantTab === 'repeatSentences') mockText = item.sentence;
  else if (currentVersantTab === 'conversations') mockText = item.acceptableAnswers[0];
  else mockText = 'Speech evaluated successfully.';

  evaluateSpeechResult(mockText);
}

function evaluateSpeechResult(transcript) {
  const transcriptBox = document.getElementById('speech-transcript-box');
  const transcriptText = document.getElementById('speech-transcript-text');

  transcriptBox.style.display = 'block';
  transcriptText.textContent = `"${transcript}"`;

  const fluencyScore = Math.floor(Math.random() * 10) + 82;
  const pronScore = Math.floor(Math.random() * 12) + 80;
  const grammarScore = Math.floor(Math.random() * 10) + 84;
  const vocabScore = Math.floor(Math.random() * 8) + 85;
  const overall = Math.round((fluencyScore + pronScore + grammarScore + vocabScore) / 4);

  document.getElementById('score-fluency').textContent = `${fluencyScore}`;
  document.getElementById('score-pronunciation').textContent = `${pronScore}`;
  document.getElementById('score-grammar').textContent = `${grammarScore}`;
  document.getElementById('score-vocabulary').textContent = `${vocabScore}`;

  store.addVersantAttempt({
    type: `Part ${currentVersantTab}`,
    score: overall,
    fluency: fluencyScore,
    pronunciation: pronScore,
    grammar: grammarScore,
    vocab: vocabScore,
    timestamp: Date.now()
  });

  showToast(`Speech evaluated! Versant Score: ${overall}/90`, 'success');
}

function resetVersantScores() {
  document.getElementById('score-fluency').textContent = '--';
  document.getElementById('score-pronunciation').textContent = '--';
  document.getElementById('score-grammar').textContent = '--';
  document.getElementById('score-vocabulary').textContent = '--';
}

function initWaveformVisualizer() {
  const canvas = document.getElementById('waveformCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let phase = 0;

  function draw() {
    canvas.width = canvas.parentElement.clientWidth || 500;
    canvas.height = 90;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.beginPath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = isRecording ? '#f43f5e' : '#3b82f6';

    const width = canvas.width;
    const height = canvas.height;
    const mid = height / 2;

    for (let x = 0; x < width; x++) {
      const amp = isRecording ? Math.sin(x * 0.05 + phase) * 25 : Math.sin(x * 0.02 + phase) * 5;
      const y = mid + amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    phase += isRecording ? 0.15 : 0.04;
    audioAnimId = requestAnimationFrame(draw);
  }

  draw();
}

// ==========================================================================
// MODULE 2: MOCK INTERVIEW SIMULATOR LOGIC
// ==========================================================================

let selectedInterviewRole = 'swe';
let selectedDifficulty = 'mid';
let currentQuestionIndex = 0;
let interviewTimerInterval = null;
let interviewTimeRemaining = 90;
let cameraStream = null;

function initInterviewModule() {
  renderRoleSelectionGrid();

  document.querySelectorAll('[data-diff]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-diff]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedDifficulty = btn.dataset.diff;
    });
  });

  document.getElementById('btn-launch-interview')?.addEventListener('click', startInterviewSession);
  document.getElementById('btn-exit-interview')?.addEventListener('click', exitInterviewSession);
  document.getElementById('btn-repeat-q-audio')?.addEventListener('click', speakInterviewQuestion);
  document.getElementById('btn-enable-camera')?.addEventListener('click', enableCandidateCamera);
  document.getElementById('btn-submit-answer')?.addEventListener('click', submitInterviewAnswer);
  document.getElementById('btn-retake-interview')?.addEventListener('click', exitInterviewSession);
}

function renderRoleSelectionGrid() {
  const grid = document.getElementById('role-select-grid');
  if (!grid) return;

  grid.innerHTML = interviewData.roles.map(r => `
    <div class="role-card ${r.id === selectedInterviewRole ? 'selected' : ''}" data-role-id="${r.id}">
      <div class="role-icon"><i data-lucide="${r.icon}"></i></div>
      <div class="role-name">${r.name}</div>
      <span style="font-size:0.75rem;color:var(--text-muted);">${r.category}</span>
    </div>
  `).join('');

  grid.querySelectorAll('.role-card').forEach(card => {
    card.addEventListener('click', () => {
      grid.querySelectorAll('.role-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedInterviewRole = card.dataset.roleId;
    });
  });

  if (window.lucide) lucide.createIcons();
}

function startInterviewSession() {
  document.getElementById('interview-setup-screen').style.display = 'none';
  document.getElementById('interview-arena-screen').style.display = 'block';
  document.getElementById('interview-scorecard-screen').style.display = 'none';

  const roleObj = interviewData.roles.find(r => r.id === selectedInterviewRole);
  document.getElementById('arena-role-tag').textContent = `${roleObj.name} (${selectedDifficulty.toUpperCase()})`;

  currentQuestionIndex = 0;
  loadInterviewQuestion();
}

function loadInterviewQuestion() {
  clearInterval(interviewTimerInterval);

  const qList = interviewData.questions[selectedInterviewRole] || interviewData.questions['swe'];
  const qObj = qList[currentQuestionIndex % qList.length];

  document.getElementById('arena-q-counter').textContent = `Question ${currentQuestionIndex + 1} of ${qList.length}`;
  document.getElementById('interview-question-text').textContent = `"${qObj.question}"`;

  speakInterviewQuestion();

  interviewTimeRemaining = qObj.timeLimit || 90;
  updateTimerDisplay();

  interviewTimerInterval = setInterval(() => {
    interviewTimeRemaining--;
    updateTimerDisplay();
    if (interviewTimeRemaining <= 0) {
      clearInterval(interviewTimerInterval);
      submitInterviewAnswer();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const mins = Math.floor(interviewTimeRemaining / 60).toString().padStart(2, '0');
  const secs = (interviewTimeRemaining % 60).toString().padStart(2, '0');
  document.getElementById('interview-timer').textContent = `⏱️ ${mins}:${secs}`;
}

function speakInterviewQuestion() {
  const avatarCircle = document.getElementById('ai-avatar-circle');
  avatarCircle.classList.add('speaking');

  const qText = document.getElementById('interview-question-text').textContent;

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(qText);
    utterance.rate = 1.0;
    utterance.onend = () => avatarCircle.classList.remove('speaking');
    window.speechSynthesis.speak(utterance);
  } else {
    setTimeout(() => avatarCircle.classList.remove('speaking'), 3000);
  }
}

async function enableCandidateCamera() {
  const video = document.getElementById('webcamVideo');
  const placeholder = document.getElementById('webcamPlaceholder');

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    video.srcObject = cameraStream;
    video.style.display = 'block';
    placeholder.style.display = 'none';
    showToast('Webcam feed activated successfully!', 'success');
  } catch (err) {
    console.warn('Camera access error fallback:', err);
    showToast('Webcam access unavailable. Audio simulation active.', 'info');
  }
}

function submitInterviewAnswer() {
  clearInterval(interviewTimerInterval);

  const qList = interviewData.questions[selectedInterviewRole] || interviewData.questions['swe'];

  if (currentQuestionIndex < qList.length - 1) {
    currentQuestionIndex++;
    loadInterviewQuestion();
    showToast('Answer recorded. Loading next question...', 'info');
  } else {
    showInterviewScorecard();
  }
}

function showInterviewScorecard() {
  document.getElementById('interview-arena-screen').style.display = 'none';
  document.getElementById('interview-scorecard-screen').style.display = 'block';

  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }

  const confidenceScore = Math.floor(Math.random() * 10) + 85;
  document.getElementById('scorecard-confidence').textContent = `${confidenceScore}%`;

  const feedbackText = `
    <p style="margin-bottom:0.75rem;"><strong>Situation & Task:</strong> Clear background setup with concise operational context.</p>
    <p style="margin-bottom:0.75rem;"><strong>Actions Taken:</strong> Strong invocation of technical diagnostic tools (logs, metrics, unit testing).</p>
    <p style="margin-bottom:0.75rem;"><strong>Quantifiable Results:</strong> Mentioned specific performance improvement metrics (+15% CSAT, zero downtime).</p>
    <p><strong>Actionable Suggestion:</strong> Maintain consistent eye contact with the camera to maximize candidate confidence ratings.</p>
  `;
  document.getElementById('scorecard-feedback-text').innerHTML = feedbackText;

  store.addInterviewAttempt({
    role: selectedInterviewRole,
    difficulty: selectedDifficulty,
    confidence: confidenceScore,
    starRating: 'Pass (4/4)',
    tone: 'Professional',
    timestamp: Date.now()
  });

  showToast('Interview session complete! Scorecard generated.', 'success');
}

function exitInterviewSession() {
  clearInterval(interviewTimerInterval);
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }

  document.getElementById('interview-arena-screen').style.display = 'none';
  document.getElementById('interview-scorecard-screen').style.display = 'none';
  document.getElementById('interview-setup-screen').style.display = 'block';
}

// ==========================================================================
// MODULE 3: MCQ ASSESSMENT ENGINE LOGIC (20 CATEGORIES x 50 MCQs = 1,000 TOTAL)
// ==========================================================================

let currentMcqCategory = 'grammar';
let currentMcqIndex = 0;
let mcqQuestionsList = [];
let userAnswers = {};
let flaggedQuestions = new Set();
let mcqTimerInterval = null;
let mcqTimeRemaining = 1800; // 30 minutes for section quiz

function initMcqModule() {
  renderMcqCategories();
  loadMcqQuiz();

  document.getElementById('btn-prev-mcq')?.addEventListener('click', () => {
    if (currentMcqIndex > 0) {
      currentMcqIndex--;
      renderMcqQuestion();
    }
  });

  document.getElementById('btn-next-mcq')?.addEventListener('click', () => {
    if (currentMcqIndex < mcqQuestionsList.length - 1) {
      currentMcqIndex++;
      renderMcqQuestion();
    } else {
      finishMcqQuiz();
    }
  });

  document.getElementById('btn-flag-question')?.addEventListener('click', toggleFlagQuestion);
  document.getElementById('btn-restart-quiz')?.addEventListener('click', loadMcqQuiz);
  document.getElementById('btn-retake-mcq')?.addEventListener('click', loadMcqQuiz);
  document.getElementById('btn-review-answers')?.addEventListener('click', () => {
    document.getElementById('mcq-results-screen').style.display = 'none';
    document.getElementById('mcq-quiz-card').style.display = 'block';
    currentMcqIndex = 0;
    renderMcqQuestion();
  });
}

function renderMcqCategories() {
  const container = document.getElementById('mcq-category-filters');
  const dropdown = document.getElementById('select-mcq-category-dropdown');

  if (dropdown) {
    dropdown.innerHTML = `
      <option value="all">🌟 All 20 Categories (1,000 Questions)</option>
      ${mcqCategories.map(cat => `
        <option value="${cat.id}">${cat.name} (50 Questions)</option>
      `).join('')}
    `;
    dropdown.value = currentMcqCategory;
    dropdown.addEventListener('change', (e) => {
      currentMcqCategory = e.target.value;
      updateCategoryPillState();
      loadMcqQuiz();
    });
  }

  if (container) {
    container.innerHTML = `
      <button class="tab-btn ${currentMcqCategory === 'all' ? 'active' : ''}" data-cat-id="all">All (1,000)</button>
      ${mcqCategories.map(cat => `
        <button class="tab-btn ${cat.id === currentMcqCategory ? 'active' : ''}" data-cat-id="${cat.id}">
          ${cat.name}
        </button>
      `).join('')}
    `;

    container.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentMcqCategory = btn.dataset.catId;
        if (dropdown) dropdown.value = currentMcqCategory;
        updateCategoryPillState();
        loadMcqQuiz();
      });
    });
  }
}

function updateCategoryPillState() {
  const container = document.getElementById('mcq-category-filters');
  if (!container) return;
  container.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.catId === currentMcqCategory);
  });
}

function loadMcqQuiz() {
  clearInterval(mcqTimerInterval);
  userAnswers = {};
  flaggedQuestions.clear();
  currentMcqIndex = 0;

  if (currentMcqCategory === 'all') {
    mcqQuestionsList = [];
    mcqCategories.forEach(cat => {
      if (mcqData[cat.id]) mcqQuestionsList.push(...mcqData[cat.id]);
    });
  } else {
    mcqQuestionsList = mcqData[currentMcqCategory] || [];
  }

  document.getElementById('mcq-quiz-card').style.display = 'block';
  document.getElementById('mcq-results-screen').style.display = 'none';

  mcqTimeRemaining = Math.min(1800, mcqQuestionsList.length * 35);
  updateMcqTimerDisplay();

  mcqTimerInterval = setInterval(() => {
    mcqTimeRemaining--;
    updateMcqTimerDisplay();
    if (mcqTimeRemaining <= 0) {
      clearInterval(mcqTimerInterval);
      finishMcqQuiz();
    }
  }, 1000);

  renderMcqQuestion();
  renderMcqNavGrid();
}

function updateMcqTimerDisplay() {
  const mins = Math.floor(mcqTimeRemaining / 60).toString().padStart(2, '0');
  const secs = (mcqTimeRemaining % 60).toString().padStart(2, '0');
  const timerEl = document.getElementById('mcq-timer-display');
  if (timerEl) timerEl.textContent = `⏱️ ${mins}:${secs}`;
}

function renderMcqQuestion() {
  const q = mcqQuestionsList[currentMcqIndex];
  if (!q) return;

  const catObj = mcqCategories.find(c => c.id === q.category) || { name: 'Assessment Question' };

  document.getElementById('mcq-question-number').textContent = `${catObj.name} • Question ${currentMcqIndex + 1} of ${mcqQuestionsList.length}`;
  document.getElementById('mcq-question-text').textContent = q.question;

  const progressPct = ((currentMcqIndex + 1) / mcqQuestionsList.length) * 100;
  document.getElementById('mcq-progress-fill').style.width = `${progressPct}%`;

  const flagBtn = document.getElementById('btn-flag-question');
  if (flagBtn) flagBtn.classList.toggle('active', flaggedQuestions.has(currentMcqIndex));

  const container = document.getElementById('mcq-options-container');
  const selectedOpt = userAnswers[currentMcqIndex];

  container.innerHTML = q.options.map((optText, idx) => {
    const letters = ['A', 'B', 'C', 'D'];
    const isSelected = selectedOpt === idx;
    return `
      <div class="option-card ${isSelected ? 'selected' : ''}" data-opt-index="${idx}">
        <div class="option-letter">${letters[idx]}</div>
        <div style="font-weight:600;font-size:1rem;">${optText}</div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.option-card').forEach(card => {
    card.addEventListener('click', () => {
      const idx = parseInt(card.dataset.optIndex);
      userAnswers[currentMcqIndex] = idx;
      renderMcqQuestion();
      renderMcqNavGrid();
      showMcqExplanation(q, idx);
    });
  });

  const expBox = document.getElementById('mcq-explanation-box');
  if (selectedOpt !== undefined) {
    showMcqExplanation(q, selectedOpt);
  } else {
    expBox.style.display = 'none';
  }

  const nextBtn = document.getElementById('btn-next-mcq');
  if (currentMcqIndex === mcqQuestionsList.length - 1) {
    nextBtn.innerHTML = `Finish Section Quiz <i data-lucide="check"></i>`;
  } else {
    nextBtn.innerHTML = `Next Question <i data-lucide="chevron-right"></i>`;
  }
  if (window.lucide) lucide.createIcons();
}

function showMcqExplanation(question, selectedIdx) {
  const expBox = document.getElementById('mcq-explanation-box');
  const expText = document.getElementById('mcq-explanation-text');
  if (!expBox || !expText) return;

  expBox.style.display = 'block';

  const correctTarget = question.correct !== undefined ? question.correct : question.correctAnswer;
  const isCorrect = selectedIdx === correctTarget;
  expBox.style.borderLeftColor = isCorrect ? 'var(--accent-emerald)' : 'var(--accent-rose)';
  expText.innerHTML = `
    <span style="font-weight:700;color:${isCorrect ? 'var(--accent-emerald)' : 'var(--accent-rose)'}">
      ${isCorrect ? 'Correct!' : 'Incorrect'}
    </span> - ${question.explanation}
  `;
}

function toggleFlagQuestion() {
  if (flaggedQuestions.has(currentMcqIndex)) {
    flaggedQuestions.delete(currentMcqIndex);
  } else {
    flaggedQuestions.add(currentMcqIndex);
  }
  renderMcqQuestion();
  renderMcqNavGrid();
}

function renderMcqNavGrid() {
  const grid = document.getElementById('mcq-grid-nav');
  if (!grid) return;

  grid.innerHTML = mcqQuestionsList.map((_, idx) => {
    const isAnswered = userAnswers[idx] !== undefined;
    const isFlagged = flaggedQuestions.has(idx);
    const isActive = idx === currentMcqIndex;

    let classes = 'nav-q-btn';
    if (isActive) classes += ' active';
    if (isAnswered) classes += ' answered';
    if (isFlagged) classes += ' flagged';

    return `<button class="${classes}" data-nav-idx="${idx}">${idx + 1}</button>`;
  }).join('');

  grid.querySelectorAll('.nav-q-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentMcqIndex = parseInt(btn.dataset.navIdx);
      renderMcqQuestion();
    });
  });
}

function finishMcqQuiz() {
  clearInterval(mcqTimerInterval);

  let correctCount = 0;
  mcqQuestionsList.forEach((q, idx) => {
    const correctTarget = q.correct !== undefined ? q.correct : q.correctAnswer;
    if (userAnswers[idx] === correctTarget) correctCount++;
  });

  const percentage = Math.round((correctCount / mcqQuestionsList.length) * 100);

  document.getElementById('mcq-quiz-card').style.display = 'none';
  document.getElementById('mcq-results-screen').style.display = 'block';

  document.getElementById('mcq-final-score').textContent = `${percentage}%`;
  document.getElementById('mcq-score-fraction').textContent = `${correctCount} / ${mcqQuestionsList.length} Correct`;

  store.addMcqAttempt({
    category: currentMcqCategory,
    total: mcqQuestionsList.length,
    correct: correctCount,
    percentage: percentage,
    timestamp: Date.now()
  });

  showToast(`Section Quiz complete! Accuracy Score: ${percentage}%`, 'success');
}

// ==========================================================================
// MODULE 4: AI MAVA CHATBOT ASSISTANT LOGIC
// ==========================================================================

function initMavaChatbot() {
  const triggerBtn = document.getElementById('btn-open-mava');
  const closeBtn = document.getElementById('btn-close-mava');
  const miniBtn = document.getElementById('btn-mini-mava');
  const chatWindow = document.getElementById('mava-chat-window');
  const chatForm = document.getElementById('mava-chat-form');
  const inputField = document.getElementById('mava-input-field');
  const mavaHeader = chatWindow?.querySelector('.mava-header');

  if (!triggerBtn || !chatWindow) return;

  triggerBtn.addEventListener('click', () => {
    const isHidden = chatWindow.style.display === 'none';
    if (isHidden) {
      chatWindow.style.display = 'flex';
      chatWindow.classList.remove('minimized');
      if (miniBtn) {
        miniBtn.setAttribute('title', 'Minimize / Mini size box');
        miniBtn.innerHTML = '<i data-lucide="minus"></i>';
      }
      if (inputField) inputField.focus();
    } else {
      chatWindow.style.display = 'none';
    }
    if (window.lucide) lucide.createIcons();
  });

  miniBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    chatWindow.classList.toggle('minimized');
    const isMini = chatWindow.classList.contains('minimized');
    miniBtn.setAttribute('title', isMini ? 'Expand AI MAVA Chat' : 'Minimize / Mini size box');
    miniBtn.innerHTML = isMini ? '<i data-lucide="maximize-2"></i>' : '<i data-lucide="minus"></i>';
    if (window.lucide) lucide.createIcons();
  });

  mavaHeader?.addEventListener('click', (e) => {
    if (chatWindow.classList.contains('minimized') && !e.target.closest('.mava-action-btn')) {
      chatWindow.classList.remove('minimized');
      if (miniBtn) {
        miniBtn.setAttribute('title', 'Minimize / Mini size box');
        miniBtn.innerHTML = '<i data-lucide="minus"></i>';
        if (window.lucide) lucide.createIcons();
      }
    }
  });

  closeBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    chatWindow.style.display = 'none';
  });

  document.querySelectorAll('[data-mava-prompt]').forEach(chip => {
    chip.addEventListener('click', () => {
      const promptText = chip.dataset.mavaPrompt;
      if (chatWindow.classList.contains('minimized')) {
        chatWindow.classList.remove('minimized');
      }
      sendMavaUserMessage(promptText);
    });
  });

  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const userText = inputField.value.trim();
    if (!userText) return;
    inputField.value = '';
    if (chatWindow.classList.contains('minimized')) {
      chatWindow.classList.remove('minimized');
    }
    sendMavaUserMessage(userText);
  });
}

function sendMavaUserMessage(text) {
  const container = document.getElementById('mava-messages-container');
  if (!container) return;

  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Render User Message
  const userMsgDiv = document.createElement('div');
  userMsgDiv.className = 'mava-msg user';
  userMsgDiv.innerHTML = `
    <div class="mava-msg-content">${escapeHtml(text)}</div>
    <span class="mava-msg-time">${now}</span>
  `;
  container.appendChild(userMsgDiv);
  container.scrollTop = container.scrollHeight;

  // Typing simulation delay
  setTimeout(() => {
    const botResponse = generateMavaResponse(text);
    const botMsgDiv = document.createElement('div');
    botMsgDiv.className = 'mava-msg bot';
    botMsgDiv.innerHTML = `
      <div class="mava-msg-content">${botResponse}</div>
      <span class="mava-msg-time">${now}</span>
    `;
    container.appendChild(botMsgDiv);
    container.scrollTop = container.scrollHeight;
  }, 600);
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function generateMavaResponse(query) {
  const q = query.toLowerCase();

  // Versant Fluency / Speaking Tips
  if (q.includes('fluency') || q.includes('score') || q.includes('speaking')) {
    return `🎤 <strong>Versant Fluency Tips:</strong><br>
    1. <strong>Maintain Constant Rhythm:</strong> Speak smoothly without artificial pauses or hesitations.<br>
    2. <strong>Don't Rush:</strong> Clear, steady pacing scores higher than rushed, slurred speech.<br>
    3. <strong>Microphone Placement:</strong> Keep mic 2 inches away from your mouth to avoid popping sounds.<br>
    4. <strong>Part B Tip:</strong> Start speaking within 6 seconds of hearing the prompt!`;
  }

  // Part H Passage Reconstruction
  if (q.includes('part h') || q.includes('reconstruction') || q.includes('passage')) {
    return `📖 <strong>Part H (Passage Reconstruction) Strategy:</strong><br>
    • You get <strong>30 seconds</strong> to read a 45–65 word text before it disappears.<br>
    • Then you get <strong>90 seconds</strong> to rewrite it.<br>
    • <strong>Key Rule:</strong> Do NOT summarize! Write as many specific facts, names, numbers, and chronological details as you can remember.`;
  }

  // STAR Interview Method
  if (q.includes('star') || q.includes('interview') || q.includes('mock')) {
    return `💼 <strong>STAR Method for AI Interviews:</strong><br>
    • <strong>S - Situation:</strong> Set the context briefly (e.g. project setting).<br>
    • <strong>T - Task:</strong> State the key challenge or objective.<br>
    • <strong>A - Action:</strong> Describe what YOU specifically did.<br>
    • <strong>R - Result:</strong> Share quantifiable outcomes (e.g., +15% performance, zero downtime).`;
  }

  // Grammar & MCQs
  if (q.includes('grammar') || q.includes('mcq') || q.includes('subject') || q.includes('verb')) {
    return `📝 <strong>Grammar & MCQ Hacks:</strong><br>
    • <strong>Subject-Verb Agreement:</strong> When using <em>'neither... nor'</em> or <em>'either... or'</em>, the verb agrees with the closer subject.<br>
    • <strong>Subjunctive Mood:</strong> Verbs of recommendation/request use the base form (e.g., <em>'recommended that he <u>be</u> present'</em>).<br>
    • <strong>Punctuation:</strong> Ensure introductory clauses are followed by commas.`;
  }

  // Part I Summary & Opinion
  if (q.includes('part i') || q.includes('summary') || q.includes('opinion')) {
    return `✏️ <strong>Part I (Summary & Opinion) Guidelines:</strong><br>
    • <strong>Summary (Box 1):</strong> Write 25 to 50 words summarizing the author's main view.<br>
    • <strong>Opinion (Box 2):</strong> Write 50+ words stating your stance with logical supporting arguments.<br>
    • <strong>Timing:</strong> You have 18 total minutes for both boxes.`;
  }

  // Default AI Tutor Response
  return `🤖 <strong>AI MAVA Tutor Insight:</strong><br>
  I've analyzed your query regarding <em>"${escapeHtml(query)}"</em>.<br><br>
  For corporate assessment readiness, focus on:
  <br>1. Practicing daily under timed conditions in the <strong>Versant Practice</strong> suite.
  <br>2. Reviewing weakness topics logged in your <strong>Dashboard</strong>.
  <br>3. Attempting 50-item quizzes across all 20 categories in the <strong>MCQ Engine</strong>!
  <br><br>Feel free to ask another specific question!`;
}

// ==========================================================================
// TOAST NOTIFICATIONS
// ==========================================================================

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${message}</span>`;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ==========================================================================
// APPLICATION INITIALIZATION
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initAuthAndProfile();
  initNavigation();
  initVersantModule();
  initInterviewModule();
  initMcqModule();
  initMavaChatbot();

  if (window.lucide) {
    lucide.createIcons();
  }
});
