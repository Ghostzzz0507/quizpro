// ===== QuizMaster Pro — Full Stack =====

const API = {
  base: '/api',
  sessionId: localStorage.getItem('qm_session') || null,
  username: localStorage.getItem('qm_username') || null,

  headers() {
    const h = { 'Content-Type': 'application/json' };
    if (this.sessionId) h['X-Session-Id'] = this.sessionId;
    return h;
  },

  async post(path, body) {
    const res = await fetch(this.base + path, {
      method: 'POST', headers: this.headers(), body: JSON.stringify(body)
    });
    return res.json();
  },

  async get(path) {
    const res = await fetch(this.base + path, { headers: this.headers() });
    return res.json();
  },

  setSession(sessionId, username) {
    this.sessionId = sessionId;
    this.username = username;
    localStorage.setItem('qm_session', sessionId);
    localStorage.setItem('qm_username', username);
  },

  clearSession() {
    this.sessionId = null;
    this.username = null;
    localStorage.removeItem('qm_session');
    localStorage.removeItem('qm_username');
  }
};

// App state
const app = {
  quiz: { subject: '', module: 0, question: 0, score: 0, time: 8 }
};

// ===== QUESTIONS (15 Subjects x 10 Each) =====
const questions = {
  DSA: [
    {q: "Binary search complexity?", o: ["O(n)", "O(log n)", "O(n²)"], c: 1},
    {q: "Stack principle?", o: ["FIFO", "LIFO"], c: 1},
    {q: "Queue operations?", o: ["Insert rear, delete front", "Insert front, delete rear"], c: 0},
    {q: "Tree with one child?", o: ["Binary", "Unary", "Ternary"], c: 1},
    {q: "Bubble sort?", o: ["O(n log n)", "O(n²)"], c: 1},
    {q: "Linked list insertion?", o: ["O(1)", "O(n)"], c: 0},
    {q: "Hash table collision?", o: ["Chaining", "Probing"], c: 0},
    {q: "Graph cycle?", o: ["Tree", "Connected graph"], c: 0},
    {q: "Dijkstra finds?", o: ["Shortest path", "Longest path"], c: 0},
    {q: "AVL tree property?", o: ["Height balanced", "Weight balanced"], c: 0}
  ],
  Java: [
    {q: "Java platform?", o: ["Dependent", "Independent"], c: 1},
    {q: "Main method?", o: ["public static void main()", "static void main()"], c: 0},
    {q: "Inheritance keyword?", o: ["extends", "inherits"], c: 0},
    {q: "String property?", o: ["Mutable", "Immutable"], c: 1},
    {q: "Exception handling?", o: ["try-catch", "catch-try"], c: 0},
    {q: "ArrayList vs Array?", o: ["Dynamic size", "Fixed size"], c: 0},
    {q: "Multithreading?", o: ["Thread", "Runnable"], c: 1},
    {q: "Final variable?", o: ["Can change", "Cannot change"], c: 1},
    {q: "Garbage collection?", o: ["Manual", "Automatic"], c: 1},
    {q: "OOP principle?", o: ["Inheritance", "All"], c: 1}
  ],
  OS: [
    {q: "CPU scheduling?", o: ["Process management", "Memory management"], c: 0},
    {q: "Deadlock condition?", o: ["Mutual exclusion", "No exclusion"], c: 0},
    {q: "Page replacement?", o: ["FIFO", "LRU"], c: 0},
    {q: "Process states?", o: ["Ready, Running", "Only running"], c: 0},
    {q: "Virtual memory?", o: ["Paging", "No paging"], c: 0},
    {q: "FCFS type?", o: ["Preemptive", "Non-preemptive"], c: 1},
    {q: "Thrashing cause?", o: ["Too many processes", "Too few processes"], c: 0},
    {q: "Semaphore purpose?", o: ["Synchronization", "Scheduling"], c: 0},
    {q: "DMA means?", o: ["Direct Memory Access", "Dynamic Memory Allocation"], c: 0},
    {q: "Round Robin?", o: ["Time quantum", "Priority based"], c: 0}
  ],
  Networks: [
    {q: "OSI Layer 7?", o: ["Application", "Transport"], c: 0},
    {q: "TCP property?", o: ["Connection oriented", "Connectionless"], c: 0},
    {q: "HTTP port?", o: ["80", "443"], c: 0},
    {q: "IP address class A?", o: ["1-126", "128-191"], c: 0},
    {q: "MAC address layer?", o: ["Data Link", "Network"], c: 0},
    {q: "DNS resolves?", o: ["Name to IP", "IP to Name"], c: 0},
    {q: "UDP property?", o: ["Unreliable", "Reliable"], c: 0},
    {q: "Subnet mask C?", o: ["255.255.255.0", "255.255.0.0"], c: 0},
    {q: "Routing protocol?", o: ["RIP", "HTTP"], c: 0},
    {q: "Firewall layer?", o: ["Network", "Application"], c: 0}
  ],
  Mathematics: [
    {q: "π value?", o: ["3.14", "2.71"], c: 0},
    {q: "Quadratic formula?", o: ["-b±√(b²-4ac)/2a", "b±√(b²+4ac)/2a"], c: 0},
    {q: "sin(90°)?", o: ["0", "1"], c: 1},
    {q: "Triangle angles?", o: ["180°", "360°"], c: 0},
    {q: "log(1)?", o: ["0", "1"], c: 0},
    {q: "5! = ?", o: ["120", "60"], c: 0},
    {q: "Pythagoras?", o: ["a²+b²=c²", "a+b=c"], c: 0},
    {q: "Prime < 20?", o: ["17", "18"], c: 0},
    {q: "x² derivative?", o: ["2x", "x²"], c: 0},
    {q: "e value?", o: ["2.718", "3.14"], c: 0}
  ],
  'General Knowledge': [
    {q: "India capital?", o: ["Delhi", "Mumbai"], c: 0},
    {q: "World largest ocean?", o: ["Pacific", "Atlantic"], c: 0},
    {q: "Taj Mahal by?", o: ["Shah Jahan", "Akbar"], c: 0},
    {q: "Japan currency?", o: ["Yen", "Won"], c: 0},
    {q: "Longest river?", o: ["Nile", "Amazon"], c: 0},
    {q: "Olympics every?", o: ["4 years", "2 years"], c: 0},
    {q: "Moon first man?", o: ["Neil Armstrong", "Buzz Aldrin"], c: 0},
    {q: "India independence?", o: ["1947", "1950"], c: 0},
    {q: "World War II end?", o: ["1945", "1944"], c: 0},
    {q: "First PM India?", o: ["Nehru", "Gandhi"], c: 0}
  ],
  English: [
    {q: "'Happy' synonym?", o: ["Joyful", "Angry"], c: 0},
    {q: "Child plural?", o: ["Children", "Childs"], c: 0},
    {q: "'Big' antonym?", o: ["Small", "Large"], c: 0},
    {q: "Go past tense?", o: ["Went", "Goed"], c: 0},
    {q: "Articles?", o: ["a, an, the", "a, an, this"], c: 0},
    {q: "Good superlative?", o: ["Best", "Better"], c: 0},
    {q: "'Quickly' type?", o: ["Adverb", "Adjective"], c: 0},
    {q: "Passive voice?", o: ["Object becomes subject", "Subject becomes object"], c: 0},
    {q: "Present perfect?", o: ["have/has + past participle", "had + past participle"], c: 0},
    {q: "Pronoun example?", o: ["He, She", "Run, Walk"], c: 0}
  ],
  Physics: [
    {q: "Force unit?", o: ["Newton", "Joule"], c: 0},
    {q: "Newton's 1st law?", o: ["Inertia", "Acceleration"], c: 0},
    {q: "Light speed?", o: ["3×10⁸ m/s", "3×10⁶ m/s"], c: 0},
    {q: "Energy unit?", o: ["Joule", "Watt"], c: 0},
    {q: "Gravity Earth?", o: ["9.8 m/s²", "10.8 m/s²"], c: 0},
    {q: "Ohm's law?", o: ["V=IR", "P=IV"], c: 0},
    {q: "Power unit?", o: ["Watt", "Ampere"], c: 0},
    {q: "Frequency unit?", o: ["Hertz", "Ohm"], c: 0},
    {q: "Work formula?", o: ["Force × Distance", "Mass × Velocity"], c: 0},
    {q: "Buoyancy principle?", o: ["Archimedes", "Newton"], c: 0}
  ],
  History: [
    {q: "India independence?", o: ["1947", "1950"], c: 0},
    {q: "World War II?", o: ["1939-1945", "1914-1918"], c: 0},
    {q: "First Indian Emperor?", o: ["Chandragupta", "Ashoka"], c: 0},
    {q: "Mughal founder?", o: ["Babur", "Akbar"], c: 0},
    {q: "Quit India?", o: ["1942", "1947"], c: 0},
    {q: "First PM India?", o: ["Nehru", "Patel"], c: 0},
    {q: "Constitution India?", o: ["1950", "1947"], c: 0},
    {q: "Plassey battle?", o: ["1757", "1857"], c: 0},
    {q: "Gandhi birth?", o: ["1869", "1879"], c: 0},
    {q: "Non-Cooperation?", o: ["1920", "1930"], c: 0}
  ]
};

// ===== INIT =====
document.addEventListener('DOMContentLoaded', init);

async function init() {
  document.getElementById('authForm').onsubmit = handleAuth;
  document.getElementById('toggleLink').onclick = toggleAuth;
  renderSubjects();

  // Auto-login if session exists
  if (API.sessionId) {
    try {
      const data = await API.get('/auth/me');
      if (data.username) {
        API.username = data.username;
        document.getElementById('welcomeUser').textContent = `Welcome, ${data.username}!`;
        showScreen('dashboardScreen');
      } else {
        API.clearSession();
      }
    } catch {
      API.clearSession();
    }
  }
}

// ===== AUTH =====
let isLogin = true;

async function handleAuth(e) {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const btnText = document.getElementById('btnText');
  const btnSpinner = document.getElementById('btnSpinner');
  const errorEl = document.getElementById('authError');

  errorEl.textContent = '';
  btnText.style.display = 'none';
  btnSpinner.style.display = 'inline-block';

  try {
    if (isLogin) {
      const data = await API.post('/auth/login', { username, password });
      if (data.error) {
        errorEl.textContent = data.error;
        return;
      }
      API.setSession(data.sessionId, data.user.username);
      document.getElementById('welcomeUser').textContent = `Welcome, ${data.user.username}!`;
      showScreen('dashboardScreen');
      showToast(`Welcome back, ${data.user.username}!`, 'success');
    } else {
      const data = await API.post('/auth/signup', { username, password });
      if (data.error) {
        errorEl.textContent = data.error;
        return;
      }
      showToast('Account created! Please login.', 'success');
      toggleAuth();
    }
  } catch (err) {
    errorEl.textContent = 'Connection error. Please try again.';
  } finally {
    btnText.style.display = 'inline';
    btnSpinner.style.display = 'none';
  }
}

function toggleAuth() {
  isLogin = !isLogin;
  const btn = document.getElementById('btnText');
  const toggle = document.getElementById('toggleLink');
  const errorEl = document.getElementById('authError');
  errorEl.textContent = '';

  if (isLogin) {
    btn.textContent = 'Login';
    toggle.innerHTML = "Don't have account? <span>Sign Up</span>";
  } else {
    btn.textContent = 'Sign Up';
    toggle.innerHTML = 'Have account? <span>Login</span>';
  }
}

function logout() {
  API.clearSession();
  isLogin = true;
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
  document.getElementById('btnText').textContent = 'Login';
  document.getElementById('toggleLink').innerHTML = "Don't have account? <span>Sign Up</span>";
  document.getElementById('authError').textContent = '';
  showScreen('authScreen');
  showToast('Logged out successfully', 'info');
}

// ===== SUBJECTS & MODULES =====
function renderSubjects() {
  const container = document.getElementById('subjects');
  const allSubjects = Object.keys(questions);
  const techSubjects = ['DSA', 'Java', 'OS', 'Networks'];

  container.innerHTML = '';
  allSubjects.forEach(subject => {
    const isTech = techSubjects.includes(subject);
    const div = document.createElement('div');
    div.className = `subject ${isTech ? 'tech' : 'nontech'}`;
    div.innerHTML = `<h3>${subject}</h3><p>10 Questions</p>`;
    div.onclick = () => showModules(subject);
    container.appendChild(div);
  });
}

function showModules(subject) {
  app.quiz.subject = subject;
  document.getElementById('moduleTitle').textContent = subject;
  showScreen('modulesScreen');

  const container = document.getElementById('modules');
  container.innerHTML = '';
  for (let i = 1; i <= 6; i++) {
    const div = document.createElement('div');
    div.className = 'module';
    div.innerHTML = `<h3>Module ${i}</h3><p>10 Questions</p>`;
    div.onclick = () => startQuiz(i);
    container.appendChild(div);
  }
}

// ===== QUIZ ENGINE =====
let timerInterval;

function startQuiz(module) {
  app.quiz.module = module;
  app.quiz.question = 0;
  app.quiz.score = 0;
  showScreen('quizScreen');
  document.getElementById('quizTitle').textContent = `${app.quiz.subject} – Module ${module}`;
  nextQuestion();
}

function nextQuestion() {
  if (app.quiz.question >= 10) {
    showResults();
    return;
  }

  const qbank = questions[app.quiz.subject] || questions.DSA;
  const q = qbank[app.quiz.question % qbank.length];

  document.getElementById('questionNumber').textContent = `Question ${app.quiz.question + 1} of 10`;
  document.getElementById('question').textContent = q.q;

  const options = document.getElementById('options');
  options.innerHTML = '';

  q.o.forEach((opt, i) => {
    const div = document.createElement('div');
    div.className = 'option';
    div.innerHTML = `<strong>${String.fromCharCode(65 + i)}.</strong> ${opt}`;
    div.onclick = () => selectAnswer(i, q.c, div);
    options.appendChild(div);
  });

  startTimer();
  updateProgress();
}

function startTimer() {
  clearInterval(timerInterval);
  app.quiz.time = 8;
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    app.quiz.time--;
    updateTimerDisplay();
    if (app.quiz.time <= 0) {
      clearInterval(timerInterval);
      // Time's up — move to next
      highlightAnswer();
      setTimeout(() => {
        app.quiz.question++;
        nextQuestion();
      }, 600);
    }
  }, 1000);
}

function updateTimerDisplay() {
  document.getElementById('timer').textContent = app.quiz.time.toString().padStart(2, '0');
}

function updateProgress() {
  const progress = ((app.quiz.question + 1) / 10) * 100;
  document.getElementById('progressBar').style.width = progress + '%';
}

function selectAnswer(selected, correct, element) {
  clearInterval(timerInterval);

  // Disable all options
  const opts = document.querySelectorAll('.option');
  opts.forEach(o => o.style.pointerEvents = 'none');

  if (selected === correct) {
    app.quiz.score++;
    element.classList.add('correct');
  } else {
    element.classList.add('wrong');
    opts[correct]?.classList.add('correct');
  }

  setTimeout(() => {
    app.quiz.question++;
    nextQuestion();
  }, 800);
}

function highlightAnswer() {
  const qbank = questions[app.quiz.subject] || questions.DSA;
  const q = qbank[app.quiz.question % qbank.length];
  const opts = document.querySelectorAll('.option');
  opts.forEach(o => o.style.pointerEvents = 'none');
  opts[q.c]?.classList.add('correct');
}

// ===== RESULTS =====
async function showResults() {
  clearInterval(timerInterval);
  const percentage = Math.round((app.quiz.score / 10) * 100);
  const grade = percentage >= 80 ? 'A' : percentage >= 60 ? 'B' : percentage >= 40 ? 'C' : 'D';

  document.getElementById('resultUser').textContent = API.username;
  document.getElementById('resultSubject').textContent = app.quiz.subject;
  document.getElementById('resultModule').textContent = `Module ${app.quiz.module}`;
  document.getElementById('resultScore').textContent = `${app.quiz.score}/10 (${percentage}%)`;
  document.getElementById('grade').textContent = grade;
  document.getElementById('grade').className = `grade ${grade.toLowerCase()}`;

  showScreen('resultScreen');

  // Save to backend
  try {
    await API.post('/quiz/submit', {
      subject: app.quiz.subject,
      module: app.quiz.module,
      score: app.quiz.score,
      totalQuestions: 10,
      percentage,
      grade
    });
    showToast('Score saved! 🎉', 'success');
  } catch {
    showToast('Could not save score', 'error');
  }
}

// ===== PERSONAL DASHBOARD =====
async function showMyDashboard() {
  showScreen('myDashboardScreen');
  document.getElementById('dashboardLoading').style.display = 'block';
  document.getElementById('dashboardContent').style.display = 'none';
  document.getElementById('dashboardEmpty').style.display = 'none';

  try {
    const data = await API.get('/dashboard');
    if (data.error) {
      showToast(data.error, 'error');
      return;
    }

    if (data.stats.totalQuizzes === 0) {
      document.getElementById('dashboardLoading').style.display = 'none';
      document.getElementById('dashboardEmpty').style.display = 'block';
      return;
    }

    renderDashboard(data);
  } catch {
    showToast('Failed to load dashboard', 'error');
  }
}

function renderDashboard(data) {
  const { stats, subjectBreakdown, recentQuizzes } = data;

  // Stats cards
  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card">
      <div class="stat-icon">📝</div>
      <div class="stat-value">${stats.totalQuizzes}</div>
      <div class="stat-label">Total Quizzes</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">📊</div>
      <div class="stat-value">${stats.avgScore}%</div>
      <div class="stat-label">Average Score</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">🏆</div>
      <div class="stat-value">${stats.bestScore}%</div>
      <div class="stat-label">Best Score</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">✅</div>
      <div class="stat-value">${stats.totalCorrect}/${stats.totalQuestions}</div>
      <div class="stat-label">Correct Answers</div>
    </div>
  `;

  // Subject bars
  const barsEl = document.getElementById('subjectBars');
  if (subjectBreakdown.length > 0) {
    barsEl.innerHTML = subjectBreakdown.map(s => {
      const cls = s.avgScore >= 80 ? 'excellent' : s.avgScore >= 60 ? 'good' : s.avgScore >= 40 ? 'average' : 'poor';
      return `
        <div class="subject-bar">
          <div class="bar-label">${s.subject}</div>
          <div class="bar-track">
            <div class="bar-fill ${cls}" style="width: ${s.avgScore}%">${s.quizCount} quiz${s.quizCount > 1 ? 'zes' : ''}</div>
          </div>
          <div class="bar-score">${s.avgScore}%</div>
        </div>
      `;
    }).join('');
  } else {
    barsEl.innerHTML = '<p style="color:#64748b;text-align:center;">No subject data yet</p>';
  }

  // Recent quizzes table
  const tbody = document.getElementById('recentQuizzes');
  tbody.innerHTML = recentQuizzes.map(q => `
    <tr>
      <td>${q.subject}</td>
      <td>Module ${q.module}</td>
      <td>${q.score}/${q.totalQuestions} (${q.percentage}%)</td>
      <td><span class="grade-badge ${q.grade.toLowerCase()}">${q.grade}</span></td>
      <td>${new Date(q.completedAt).toLocaleDateString()}</td>
    </tr>
  `).join('');

  document.getElementById('dashboardLoading').style.display = 'none';
  document.getElementById('dashboardContent').style.display = 'block';
}

// ===== LEADERBOARD =====
let leaderboardData = null;

async function showLeaderboard() {
  showScreen('leaderboardScreen');
  document.getElementById('leaderboardLoading').style.display = 'block';
  document.getElementById('leaderboardContent').style.display = 'none';
  document.getElementById('leaderboardEmpty').style.display = 'none';

  try {
    const data = await API.get('/leaderboard');
    if (data.error) {
      showToast(data.error, 'error');
      return;
    }

    leaderboardData = data;

    if (data.overall.length === 0) {
      document.getElementById('leaderboardLoading').style.display = 'none';
      document.getElementById('leaderboardEmpty').style.display = 'block';
      return;
    }

    renderLeaderboard(data);
  } catch {
    showToast('Failed to load leaderboard', 'error');
  }
}

function renderLeaderboard(data) {
  const { overall, bySubject, recentActivity } = data;

  // Overall leaderboard
  const overallBody = document.getElementById('overallLeaderboard');
  overallBody.innerHTML = overall.map((entry, i) => {
    const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : 'normal';
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '';
    const isMe = entry.username === API.username?.toLowerCase();
    return `
      <tr>
        <td><span class="rank-badge ${rankClass}">${medal || (i + 1)}</span></td>
        <td><span class="player-name ${isMe ? 'current-user' : ''}">${entry.username}${isMe ? ' (You)' : ''}</span></td>
        <td>${entry.avgScore}%</td>
        <td>${entry.bestScore}%</td>
        <td>${entry.totalQuizzes}</td>
      </tr>
    `;
  }).join('');

  // Subject tabs
  const tabsEl = document.getElementById('subjectTabs');
  if (bySubject.length > 0) {
    tabsEl.innerHTML = bySubject.map((s, i) =>
      `<button class="subject-tab ${i === 0 ? 'active' : ''}" onclick="selectSubjectTab(${i})">${s.subject}</button>`
    ).join('');
    renderSubjectLeaderboard(0);
  }

  // Recent activity
  const activityEl = document.getElementById('recentActivity');
  if (recentActivity.length > 0) {
    activityEl.innerHTML = recentActivity.map(a => `
      <div class="activity-item">
        <div class="activity-avatar">${a.username.charAt(0).toUpperCase()}</div>
        <div class="activity-text">
          <strong>${a.username}</strong> scored <span class="grade-badge ${a.grade.toLowerCase()}">${a.grade}</span>
          on ${a.subject} Module ${a.module} (${a.percentage}%)
        </div>
        <div class="activity-time">${timeAgo(new Date(a.completedAt))}</div>
      </div>
    `).join('');
  } else {
    activityEl.innerHTML = '<p style="color:#64748b;text-align:center;">No activity yet</p>';
  }

  document.getElementById('leaderboardLoading').style.display = 'none';
  document.getElementById('leaderboardContent').style.display = 'block';
}

function selectSubjectTab(idx) {
  document.querySelectorAll('.subject-tab').forEach((t, i) => {
    t.classList.toggle('active', i === idx);
  });
  renderSubjectLeaderboard(idx);
}

function renderSubjectLeaderboard(idx) {
  if (!leaderboardData) return;
  const subject = leaderboardData.bySubject[idx];
  if (!subject) return;

  const tbody = document.getElementById('subjectLeaderboard');
  tbody.innerHTML = subject.topUsers.map((entry, i) => {
    const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : 'normal';
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '';
    const isMe = entry.username === API.username?.toLowerCase();
    return `
      <tr>
        <td><span class="rank-badge ${rankClass}">${medal || (i + 1)}</span></td>
        <td><span class="player-name ${isMe ? 'current-user' : ''}">${entry.username}${isMe ? ' (You)' : ''}</span></td>
        <td>${entry.avgScore}%</td>
        <td>${entry.bestScore}%</td>
      </tr>
    `;
  }).join('');
}

// ===== CERTIFICATE =====
function generateCertificate() {
  const percentage = Math.round(app.quiz.score / 10 * 100);
  const grade = percentage >= 80 ? 'A' : percentage >= 60 ? 'B' : 'C';
  const win = window.open('', '_blank');
  win.document.write(`
<!DOCTYPE html>
<html>
<head>
  <title>Certificate - ${API.username}</title>
  <style>
    @page { size: A4; margin: 0; }
    body { font-family: 'Georgia', serif; background: linear-gradient(135deg, #0f0c29, #302b63); padding: 40px; text-align: center; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
    .cert { background: white; padding: 60px; border-radius: 20px; max-width: 700px; margin: auto; box-shadow: 0 30px 60px rgba(0,0,0,0.4); position: relative; }
    .ribbon { background: linear-gradient(45deg, #ffd700, #ffed4a); color: #b8860b; padding: 20px 40px; border-radius: 50px; font-size: 24px; font-weight: bold; margin-bottom: 30px; display: inline-block; }
    .seal { position: absolute; top: 20px; right: 20px; width: 100px; height: 100px; background: radial-gradient(circle, gold 40%, orange 70%, transparent 75%); border-radius: 50%; font-size: 40px; display: flex; align-items: center; justify-content: center; }
    .grade { font-size: 80px; font-weight: bold; margin: 30px 0; color: ${grade === 'A' ? '#10b981' : grade === 'B' ? '#f59e0b' : '#f97316'}; }
    .name { font-size: 36px; color: #2d3748; margin: 20px 0; text-transform: uppercase; letter-spacing: 2px; }
    .details { font-size: 18px; color: #718096; margin: 12px 0; }
    button { background: linear-gradient(135deg, #7c3aed, #a855f7); color: white; border: none; padding: 15px 40px; border-radius: 50px; font-size: 16px; cursor: pointer; margin-top: 30px; }
    .watermark { position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); opacity: 0.06; font-size: 80px; color: #7c3aed; font-style: italic; pointer-events: none; }
  </style>
</head>
<body>
  <div class="cert">
    <div class="seal">🏆</div>
    <div class="ribbon">CERTIFICATE OF ACHIEVEMENT</div>
    <h1 style="color:#2d3748;">QuizMaster Pro</h1>
    <p style="font-size: 20px; margin-bottom: 30px; color: #718096;">This certifies that</p>
    <div class="name">${(API.username || 'Student').toUpperCase()}</div>
    <p class="details">has successfully completed <strong>${app.quiz.subject} – Module ${app.quiz.module}</strong></p>
    <div class="grade">Grade: ${grade}</div>
    <p class="details">Score: ${app.quiz.score}/10 (${percentage}%)</p>
    <p class="details">Date: ${new Date().toLocaleDateString()}</p>
    <div class="watermark">QuizMaster Pro</div>
    <button onclick="window.print()">🖨️ Print Certificate</button>
  </div>
</body>
</html>`);
  win.document.close();
}

// ===== NAVIGATION =====
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function showDashboard() {
  renderSubjects();
  showScreen('dashboardScreen');
}

// ===== UTILITIES =====
function showToast(msg, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function timeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
