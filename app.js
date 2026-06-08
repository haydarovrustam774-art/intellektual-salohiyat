let appData = null;
let navigationStack = ['login-screen']; // Start with auth
let currentSection = null;
let currentTopic = null;

function escapeHTML(str) {
    if (!str) return '';
    return str.toString().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function hashPassword(str) {
    return btoa(encodeURIComponent(str)).split('').reverse().join('');
}

// Test variables
let currentQuestionIndex = 0;
let score = 0;
let selectedOptionIndex = null;
let isAnswered = false;
let currentWrongAnswers = [];

// Auth and DB variables
let currentUser = null;
let allUsers = [];
let allResults = [];
let allGameResults = [];
let allComments = {};

// Chat variables
let globalChat = [];
let adminChats = {}; // Keyed by username
let currentChatTab = 'global';
let currentAdminThread = null;

// Admin CP variable
let targetAdminUserToChange = null;

// Game variables
let gameCorrectAnswers = [];
let gameUserAnswers = [];

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initDB();
    fetchData();
    setupEventListeners();
    checkAuth();
});

function initTheme() {
    const savedTheme = localStorage.getItem('is_theme') || 'light';
    if(savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    if(currentTheme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('is_theme', 'light');
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('is_theme', 'dark');
    }
}

function initDB() {
    const usersStr = localStorage.getItem('is_users');
    if (usersStr && usersStr !== "undefined" && usersStr !== "null") {
        try {
            allUsers = JSON.parse(usersStr);
            if (!Array.isArray(allUsers)) allUsers = [];
            let modified = false;
            allUsers.forEach(u => {
                if (!u.isHashed) {
                    u.password = hashPassword(u.password);
                    u.isHashed = true;
                    modified = true;
                }
            });
            if (modified) saveUsers();
        } catch(e) { allUsers = []; }
    } else {
        allUsers = [];
    }
    
    const resultsStr = localStorage.getItem('is_results');
    if (resultsStr && resultsStr !== "undefined" && resultsStr !== "null") {
        try { allResults = JSON.parse(resultsStr); if(!Array.isArray(allResults)) allResults = []; } catch(e) { allResults = []; }
    }
    
    const gameResultsStr = localStorage.getItem('is_gameresults');
    if (gameResultsStr && gameResultsStr !== "undefined" && gameResultsStr !== "null") {
        try { allGameResults = JSON.parse(gameResultsStr); if(!Array.isArray(allGameResults)) allGameResults = []; } catch(e) { allGameResults = []; }
    }
    
    const commentsStr = localStorage.getItem('is_comments');
    if(commentsStr && commentsStr !== "undefined" && commentsStr !== "null") {
        try { allComments = JSON.parse(commentsStr); } catch(e) { allComments = {}; }
    }
    
    const gChatStr = localStorage.getItem('is_global_chat');
    if(gChatStr && gChatStr !== "undefined" && gChatStr !== "null") {
        try { globalChat = JSON.parse(gChatStr); if(!Array.isArray(globalChat)) globalChat = []; } catch(e) { globalChat = []; }
    }
    
    const aChatStr = localStorage.getItem('is_admin_messages');
    if(aChatStr && aChatStr !== "undefined" && aChatStr !== "null") {
        try { adminChats = JSON.parse(aChatStr); } catch(e) { adminChats = {}; }
    }
    
    // Force admin password to ZAQ!@WSX
    let adminUser = allUsers.find(u => u.username === 'admin');
    if (adminUser) {
        adminUser.password = hashPassword('ZAQ!@WSX');
        saveUsers();
    } else {
        allUsers.push({
            username: 'admin',
            password: hashPassword('ZAQ!@WSX'),
            fullname: 'Administrator',
            workplace: 'Tizim',
            isAdmin: true,
            isHashed: true
        });
        saveUsers();
    }
}

function saveUsers() { localStorage.setItem('is_users', JSON.stringify(allUsers)); }
function saveResults() { localStorage.setItem('is_results', JSON.stringify(allResults)); }
function saveGameResults() { localStorage.setItem('is_gameresults', JSON.stringify(allGameResults)); }

function checkAuth() {
    const sessionStr = localStorage.getItem('is_session');
    if (sessionStr && sessionStr !== "null" && sessionStr !== "undefined") {
        try {
            currentUser = JSON.parse(sessionStr);
            if (!currentUser) throw new Error("Null user");
            
            if (currentUser.isAdmin) {
                navigationStack = ['admin-screen'];
                renderAdmin();
                navigateTo('admin-screen');
            } else {
                navigationStack = ['dashboard-screen'];
                document.getElementById('welcome-text').textContent = `Salom, ${currentUser.fullname.split(' ')[0]}`;
                navigateTo('dashboard-screen');
            }
        } catch(e) {
            localStorage.removeItem('is_session');
            navigationStack = ['login-screen'];
            navigateTo('login-screen');
        }
    } else {
        navigationStack = ['login-screen'];
        navigateTo('login-screen');
    }
}

function fetchData() {
    try {
        const localData = localStorage.getItem('is_appdata');
        if (localData && localData !== "undefined" && localData !== "null") {
            appData = JSON.parse(localData);
        } else {
            appData = rawData;
        }
        renderDashboard();
    } catch (error) {
        console.error("Failed to load data:", error);
    }
}

function navigateTo(screenId, isBack = false) {
    const currentScreenId = navigationStack[navigationStack.length - 1];
    
    if (!isBack && currentScreenId !== screenId) {
        navigationStack.push(screenId);
    }
    
    // Update Header
    document.getElementById('back-btn').classList.toggle('hidden', navigationStack.length <= 1);
    
    // Animation logic
    document.querySelectorAll('.screen').forEach(screen => {
        if (screen.id === screenId) {
            screen.classList.add('active');
            screen.classList.remove('prev');
        } else {
            screen.classList.remove('active');
            if(navigationStack.indexOf(screen.id) > -1 && screen.id !== screenId) {
                 screen.classList.add('prev');
            } else {
                 screen.classList.remove('prev');
            }
        }
    });

    if(screenId === 'user-stats-screen') renderUserStats();
    if(screenId === 'admin-screen') renderAdmin();
    if(screenId === 'leaderboard-screen') renderLeaderboard();
    if(screenId === 'chat-screen') renderUserChat();
    if(screenId === 'admin-chat-screen') renderAdminChatList();
    
    updateHeaderTitle();
}

function goBack() {
    if (navigationStack.length > 1) {
        const currentScreenId = navigationStack.pop();
        const prevScreenId = navigationStack[navigationStack.length - 1];
        
        if(currentScreenId === 'test-screen') resetTest();
        
        navigateTo(prevScreenId, true);
    }
}

function updateHeaderTitle() {
    const screenId = navigationStack[navigationStack.length - 1];
    const headerTitle = document.getElementById('header-title');
    const mainHeader = document.getElementById('main-header');
    
    // Hide standard header on auth and dashboard/admin/chat
    if (['login-screen', 'register-screen', 'dashboard-screen', 'admin-screen', 'leaderboard-screen', 'chat-screen', 'admin-chat-screen'].includes(screenId)) {
        mainHeader.classList.add('hidden');
    } else {
        mainHeader.classList.remove('hidden');
        if (screenId === 'topic-list-screen' && currentSection) {
            headerTitle.textContent = currentSection.title;
        } else if (screenId === 'content-screen' && currentTopic) {
            headerTitle.textContent = currentTopic.title;
        } else if (screenId === 'test-screen') {
            headerTitle.textContent = `Test: 1/${currentTopic.questions.length}`;
        } else if (screenId === 'user-stats-screen') {
            headerTitle.textContent = 'Mening Natijalarim';
        }
    }
}

// Auth Handlers
function setupEventListeners() {
    document.getElementById('login-form').onsubmit = (e) => {
        e.preventDefault();
        const u = document.getElementById('login-username').value.trim().toLowerCase();
        const p = document.getElementById('login-password').value.trim();
        const hashedP = hashPassword(p);
        const err = document.getElementById('login-error');
        
        const user = allUsers.find(user => user.username === u && user.password === hashedP);
        if (user) {
            err.classList.add('hidden');
            currentUser = user;
            localStorage.setItem('is_session', JSON.stringify(user));
            document.getElementById('login-form').reset();
            checkAuth();
        } else {
            err.textContent = "Login yoki parol xato!";
            err.classList.remove('hidden');
        }
    };

    document.getElementById('register-form').onsubmit = (e) => {
        e.preventDefault();
        const fn = escapeHTML(document.getElementById('reg-fullname').value.trim());
        const reg = escapeHTML(document.getElementById('reg-region').value);
        const dist = escapeHTML(document.getElementById('reg-district').value.trim());
        const wp = escapeHTML(document.getElementById('reg-workplace').value.trim());
        const u = document.getElementById('reg-username').value.trim().toLowerCase();
        const p = hashPassword(document.getElementById('reg-password').value);
        const err = document.getElementById('reg-error');
        
        if (allUsers.find(user => user.username === u)) {
            err.textContent = "Bunday login mavjud. Boshqa login tanlang.";
            err.classList.remove('hidden');
            return;
        }
        
        const newUser = { username: u, password: p, fullname: fn, region: reg, district: dist, workplace: wp, isAdmin: false, isHashed: true };
        allUsers.push(newUser);
        saveUsers();
        
        currentUser = newUser;
        localStorage.setItem('is_session', JSON.stringify(newUser));
        document.getElementById('register-form').reset();
        err.classList.add('hidden');
        checkAuth();
    };

    const startTestBtn = document.getElementById('start-test-btn');
    if(startTestBtn) {
        startTestBtn.onclick = () => {
            resetTest();
            renderQuestion();
            navigateTo('test-screen');
        };
    }
    
    const startBtn = document.getElementById('start-game-btn');
    if(startBtn) {
        startBtn.onclick = () => {
            if(!currentTopic || !currentTopic.game) return;
            renderGame();
            navigateTo('game-screen');
        };
    }
    
    const submitGBtn = document.getElementById('submit-game-btn');
    if(submitGBtn) submitGBtn.onclick = submitGame;
    
    document.getElementById('submit-answer-btn').onclick = submitAnswer;
    
    document.getElementById('close-modal-btn').onclick = () => {
        document.getElementById('result-modal').classList.add('hidden');
        goBack();
    };

    document.getElementById('password-form').onsubmit = (e) => {
        e.preventDefault();
        const oldPw = hashPassword(document.getElementById('pw-old').value);
        const newPw = hashPassword(document.getElementById('pw-new').value);
        const err = document.getElementById('pw-error');
        const success = document.getElementById('pw-success');
        
        if(currentUser.password !== oldPw) {
            err.textContent = "Eski parol noto'g'ri!";
            err.classList.remove('hidden');
            success.style.display = 'none';
            return;
        }
        
        currentUser.password = newPw;
        const userIndex = allUsers.findIndex(u => u.username === currentUser.username);
        if(userIndex > -1) {
            allUsers[userIndex].password = newPw;
            saveUsers();
            localStorage.setItem('is_session', JSON.stringify(currentUser));
            
            err.classList.add('hidden');
            success.style.display = 'block';
            
            setTimeout(() => {
                closePasswordModal();
            }, 1500);
        }
    };

    const cmsForm = document.getElementById('cms-form');
    if (cmsForm) {
        cmsForm.onsubmit = (e) => {
            e.preventDefault();
            const sectionName = document.getElementById('cms-section').value.trim();
            const topicTitle = document.getElementById('cms-topic').value.trim();
            const topicContent = document.getElementById('cms-content').value.trim();
            
            const qBlocks = document.querySelectorAll('.cms-question-block');
            let questions = [];
            qBlocks.forEach(qb => {
                const qText = qb.querySelector('.cms-q-text').value.trim();
                const opt0 = qb.querySelector('.cms-q-opt0').value.trim();
                const opt1 = qb.querySelector('.cms-q-opt1').value.trim();
                const opt2 = qb.querySelector('.cms-q-opt2').value.trim();
                const opt3 = qb.querySelector('.cms-q-opt3').value.trim();
                const correctIdx = parseInt(qb.querySelector('.cms-q-correct').value);
                
                if(qText && opt0 && opt1 && opt2 && opt3) {
                    questions.push({
                        questionText: qText,
                        options: [opt0, opt1, opt2, opt3],
                        correctAnswerIndex: correctIdx
                    });
                }
            });
            
            let section = appData.sections.find(s => s.title.toLowerCase() === sectionName.toLowerCase());
            if(!section) {
                section = {
                    title: sectionName,
                    topics: []
                };
                appData.sections.push(section);
            }
            
            section.topics.push({
                id: 'topic_' + Date.now(),
                title: topicTitle,
                content: topicContent,
                questions: questions,
                game: { gameText: "", options: [], correctWords: [] }
            });
            
            localStorage.setItem('is_appdata', JSON.stringify(appData));
            alert('Muvaffaqiyatli saqlandi!');
            cmsForm.reset();
            document.getElementById('cms-questions-list').innerHTML = '';
            goBack();
            renderDashboard();
        };
    }
    
    const commentForm = document.getElementById('comment-form');
    if (commentForm) {
        commentForm.onsubmit = (e) => {
            e.preventDefault();
            if (!currentUser) return;
            const text = document.getElementById('comment-input').value.trim();
            if (!text) return;
            
            if (!allComments[currentTopic.id]) {
                allComments[currentTopic.id] = [];
            }
            
            allComments[currentTopic.id].push({
                username: currentUser.username,
                fullname: currentUser.fullname,
                text: text,
                date: new Date().toLocaleDateString('uz-UZ') + " " + new Date().toLocaleTimeString('uz-UZ', {hour: '2-digit', minute:'2-digit'})
            });
            
            localStorage.setItem('is_comments', JSON.stringify(allComments));
            commentForm.reset();
            renderComments();
        };
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('is_session');
    checkAuth();
}

// Password Modal
function openPasswordModal() {
    document.getElementById('password-modal').classList.remove('hidden');
    document.getElementById('pw-old').value = '';
    document.getElementById('pw-new').value = '';
    document.getElementById('pw-error').classList.add('hidden');
    document.getElementById('pw-success').style.display = 'none';
}

function closePasswordModal() {
    document.getElementById('password-modal').classList.add('hidden');
}

// Delete user function
function deleteUser(username) {
    if(confirm(username + " logini ostidagi foydalanuvchini va uning barcha natijalarini o'chirishni xohlaysizmi?")) {
        allUsers = allUsers.filter(u => u.username !== username);
        saveUsers();
        allResults = allResults.filter(r => r.username !== username);
        saveResults();
        renderAdmin();
    }
}

// Dashboard & UI
document.addEventListener('DOMContentLoaded', () => {
    const adminCpForm = document.getElementById('admin-change-password-form');
    if (adminCpForm) {
        adminCpForm.onsubmit = (e) => {
            e.preventDefault();
            const newPw = document.getElementById('admin-cp-new').value;
            
            if(!targetAdminUserToChange) return;
            const targetUser = allUsers.find(u => u.username === targetAdminUserToChange);
            if(targetUser) {
                targetUser.password = hashPassword(newPw);
                saveUsers();
                alert(targetUser.fullname + " uchun parol muvaffaqiyatli o'zgartirildi!");
                closeAdminPasswordModal();
            }
        };
    }
});

function openAdminPasswordModal(username) {
    targetAdminUserToChange = username;
    const user = allUsers.find(u => u.username === username);
    if(user) {
        document.getElementById('admin-cp-username').textContent = user.fullname + " (" + username + ")";
    }
    document.getElementById('admin-cp-new').value = '';
    document.getElementById('admin-change-password-modal').classList.remove('hidden');
}

function closeAdminPasswordModal() {
    targetAdminUserToChange = null;
    document.getElementById('admin-change-password-modal').classList.add('hidden');
}

function renderDashboard() {
    const sectionsList = document.getElementById('sections-list');
    sectionsList.innerHTML = '';
    
    const icons = [
        `<svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>`,
        `<svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5"></path></svg>`,
        `<svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5"></path></svg>`
    ];

    appData.sections.forEach((section, index) => {
        const btn = document.createElement('div');
        btn.className = 'dashboard-card';
        const icon = icons[index % icons.length];
        btn.innerHTML = `
            <div class="card-icon-wrapper">${icon}</div>
            <div class="card-info">
                <div class="card-title">${section.title}</div>
                <div class="card-subtitle">${section.topics.length} ta mavzu</div>
            </div>
            <div class="card-arrow"><svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"></path></svg></div>
        `;
        btn.onclick = () => {
            currentSection = section;
            renderTopicList();
            navigateTo('topic-list-screen');
        };
        sectionsList.appendChild(btn);
    });
    
    renderDashboardStats();
}

function renderDashboardStats() {
    const statsContainer = document.getElementById('dashboard-user-stats');
    const statsSection = document.querySelector('.dashboard-stats-section');
    
    if (!currentUser || currentUser.isAdmin) {
        statsSection.style.display = 'none';
        return;
    }
    
    statsSection.style.display = 'block';
    
    const myResults = allResults.filter(r => r.username === currentUser.username);
    
    if (myResults.length === 0) {
        statsContainer.innerHTML = '<p style="color:var(--text-light); text-align:center; padding:15px; background:var(--card-bg); border-radius:12px;">Hali hech qanday test ishlamadingiz.</p>';
        return;
    }

    const statsBySection = {};
    appData.sections.forEach(sec => {
        statsBySection[sec.title] = { score: 0, total: 0 };
    });

    myResults.forEach(res => {
        if (statsBySection[res.sectionTitle]) {
            statsBySection[res.sectionTitle].score += res.score;
            statsBySection[res.sectionTitle].total += res.total;
        } else {
            if(!statsBySection['Boshqa']) statsBySection['Boshqa'] = { score:0, total:0 };
            statsBySection['Boshqa'].score += res.score;
            statsBySection['Boshqa'].total += res.total;
        }
    });

    let html = '';
    
    Object.keys(statsBySection).forEach(secTitle => {
        const data = statsBySection[secTitle];
        if (data.total > 0) {
            const percent = Math.round((data.score / data.total) * 100);
            html += `
                <div class="visual-stat-card">
                    <div class="visual-stat-header">
                        <span class="visual-stat-title">${secTitle}</span>
                        <span class="visual-stat-score">${data.score} / ${data.total} (${percent}%)</span>
                    </div>
                    <div class="visual-progress-track">
                        <div class="visual-progress-fill" style="width: ${percent}%;"></div>
                    </div>
                </div>
            `;
        }
    });

    statsContainer.innerHTML = html || '<p style="color:var(--text-light); text-align:center; padding:15px; background:var(--card-bg); border-radius:12px;">Yetarli ma\'lumot yo\'q.</p>';
}

function renderTopicList() {
    const topicsList = document.getElementById('topics-list');
    topicsList.innerHTML = '';
    
    currentSection.topics.forEach(topic => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.innerHTML = `<span>${topic.title}</span> <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"></path></svg>`;
        div.onclick = () => {
            currentTopic = topic;
            renderContent();
            navigateTo('content-screen');
        };
        topicsList.appendChild(div);
    });
}

function renderContent() {
    const contentDiv = document.getElementById('topic-content');
    contentDiv.textContent = currentTopic.content;
    renderComments();
}

function renderComments() {
    const list = document.getElementById('comments-list');
    const countSpan = document.getElementById('comments-count');
    list.innerHTML = '';
    
    const comments = allComments[currentTopic.id] || [];
    countSpan.textContent = comments.length;
    
    if (comments.length === 0) {
        list.innerHTML = '<span style="color:var(--text-light); font-size:0.9rem;">Hozircha izohlar yo\'q. Birinchi bo\'lib fikr qoldiring!</span>';
        return;
    }
    
    comments.forEach(c => {
        const div = document.createElement('div');
        div.style = 'background:var(--card-bg); border:1px solid var(--border-color); border-radius:12px; padding:12px;';
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                <span style="font-weight:600; color:var(--primary-color); font-size:0.95rem;">${escapeHTML(c.fullname)}</span>
                <span style="font-size:0.8rem; color:var(--text-light);">${c.date}</span>
            </div>
            <p style="color:var(--text-color); font-size:0.95rem; line-height:1.5;">${escapeHTML(c.text).replace(/\\n/g, '<br>')}</p>
        `;
        list.appendChild(div);
    });
}

// Test Logic
function resetTest() {
    currentQuestionIndex = 0;
    score = 0;
    selectedOptionIndex = null;
    isAnswered = false;
    currentWrongAnswers = [];
    document.getElementById('submit-answer-btn').disabled = true;
    document.getElementById('progress-fill').style.width = '0%';
}

function renderQuestion() {
    if(!currentTopic || !currentTopic.questions || currentTopic.questions.length === 0) return;
    
    const question = currentTopic.questions[currentQuestionIndex];
    document.getElementById('question-text').textContent = question.questionText;
    document.getElementById('header-title').textContent = `Test: ${currentQuestionIndex + 1}/${currentTopic.questions.length}`;
    
    const progress = ((currentQuestionIndex) / currentTopic.questions.length) * 100;
    document.getElementById('progress-fill').style.width = `${progress}%`;
    
    const optionsList = document.getElementById('options-list');
    optionsList.innerHTML = '';
    
    question.options.forEach((optionText, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `<div class="circle"></div> ${optionText}`;
        btn.onclick = () => selectOption(index, btn);
        optionsList.appendChild(btn);
    });
    
    selectedOptionIndex = null;
    isAnswered = false;
    document.getElementById('submit-answer-btn').disabled = true;
}

function selectOption(index, btnElement) {
    if(isAnswered) return;
    selectedOptionIndex = index;
    const allOptions = document.querySelectorAll('.option-btn');
    allOptions.forEach(btn => btn.classList.remove('selected'));
    btnElement.classList.add('selected');
    document.getElementById('submit-answer-btn').disabled = false;
}

function submitAnswer() {
    if(selectedOptionIndex === null || isAnswered) return;
    
    isAnswered = true;
    const question = currentTopic.questions[currentQuestionIndex];
    const isCorrect = selectedOptionIndex === question.correctAnswerIndex;
    
    if(isCorrect) score++;
    
    const allOptions = document.querySelectorAll('.option-btn');
    allOptions[question.correctAnswerIndex].classList.add('correct');
    
    if(!isCorrect) {
        allOptions[selectedOptionIndex].classList.add('wrong');
        currentWrongAnswers.push({
            questionText: question.questionText,
            userAnswer: question.options[selectedOptionIndex],
            correctAnswer: question.options[question.correctAnswerIndex]
        });
    }
    
    document.getElementById('submit-answer-btn').disabled = true;
    
    setTimeout(() => {
        currentQuestionIndex++;
        if(currentQuestionIndex < currentTopic.questions.length) {
            renderQuestion();
        } else {
            showResult();
        }
    }, 1200);
}

function showResult() {
    document.getElementById('progress-fill').style.width = '100%';
    const resultText = document.getElementById('result-text');
    resultText.innerHTML = `Siz <b>${currentTopic.questions.length}</b> ta savoldan <br><br> <span style="font-size: 2.2rem; color: var(--primary-color); font-weight: 800;">${score}</span> <br><br> tasiga to'g'ri javob berdingiz.`;
    
    document.getElementById('review-errors-container').style.display = 'none';
    document.getElementById('review-errors-container').innerHTML = '';
    
    if (currentWrongAnswers.length > 0) {
        document.getElementById('review-btn').style.display = 'block';
    } else {
        document.getElementById('review-btn').style.display = 'none';
    }
    
    document.getElementById('result-modal').classList.remove('hidden');
    
    if (currentUser && !currentUser.isAdmin) {
        allResults.push({
            username: currentUser.username,
            fullname: currentUser.fullname,
            region: currentUser.region || 'Noma\'lum',
            district: currentUser.district || 'Noma\'lum',
            workplace: currentUser.workplace,
            sectionTitle: currentSection ? currentSection.title : 'Noma\'lum',
            topicId: currentTopic.id,
            topicTitle: currentTopic.title,
            score: score,
            total: currentTopic.questions.length,
            date: new Date().toLocaleDateString('uz-UZ') + " " + new Date().toLocaleTimeString('uz-UZ', {hour: '2-digit', minute:'2-digit'})
        });
        saveResults();
    }
}

function showReviewErrors() {
    const container = document.getElementById('review-errors-container');
    let html = `<h4 style="margin-bottom: 10px; color: var(--error-color);">Xatolaringiz:</h4>`;
    currentWrongAnswers.forEach((wa, index) => {
        html += `
            <div style="margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid var(--border-color);">
                <p style="font-weight: 600; margin-bottom: 5px; color: var(--text-color);">${index + 1}. ${escapeHTML(wa.questionText)}</p>
                <p style="color: var(--error-color); margin-bottom: 3px;">Sizning javob: ${escapeHTML(wa.userAnswer)}</p>
                <p style="color: var(--success-color);">To'g'ri javob: ${escapeHTML(wa.correctAnswer)}</p>
            </div>
        `;
    });
    container.innerHTML = html;
    container.style.display = 'block';
    document.getElementById('review-btn').style.display = 'none';
}

// Interactive Game Logic
function renderGame() {
    const game = currentTopic.game;
    const sentenceDiv = document.getElementById('game-sentence');
    const optionsDiv = document.getElementById('game-options');
    const messageDiv = document.getElementById('game-message');
    const submitBtn = document.getElementById('submit-game-btn');
    
    messageDiv.style.display = 'none';
    submitBtn.disabled = true;
    
    if(!game || game.correctWords.length === 0) {
        sentenceDiv.innerHTML = "Bu mavzuda o'yin uchun yetarli ma'lumot yo'q.";
        optionsDiv.innerHTML = "";
        return;
    }
    
    gameCorrectAnswers = game.correctWords;
    gameUserAnswers = new Array(gameCorrectAnswers.length).fill(null);
    
    let html = escapeHTML(game.gameText);
    let blankIndex = 0;
    while(html.includes("____")) {
        html = html.replace("____", `<span class="game-blank" data-index="${blankIndex}" onclick="removeWordFromBlank(${blankIndex})"></span>`);
        blankIndex++;
    }
    sentenceDiv.innerHTML = html;
    
    optionsDiv.innerHTML = '';
    game.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'game-word-btn';
        btn.textContent = escapeHTML(opt);
        btn.dataset.word = opt;
        btn.onclick = () => selectGameWord(btn, opt);
        optionsDiv.appendChild(btn);
    });
}

function selectGameWord(btn, word) {
    if(btn.classList.contains('used')) return;
    const emptyIndex = gameUserAnswers.findIndex(w => w === null);
    if(emptyIndex !== -1) {
        gameUserAnswers[emptyIndex] = word;
        btn.classList.add('used');
        btn.dataset.usedIndex = emptyIndex;
        const blankEl = document.querySelector(`.game-blank[data-index="${emptyIndex}"]`);
        blankEl.textContent = word;
        blankEl.classList.add('filled');
        checkGameComplete();
    }
}

function removeWordFromBlank(index) {
    if(gameUserAnswers[index] === null) return;
    gameUserAnswers[index] = null;
    const blankEl = document.querySelector(`.game-blank[data-index="${index}"]`);
    blankEl.textContent = '';
    blankEl.classList.remove('filled');
    const btn = document.querySelector(`.game-word-btn[data-used-index="${index}"]`);
    if(btn) {
        btn.classList.remove('used');
        delete btn.dataset.usedIndex;
    }
    document.getElementById('submit-game-btn').disabled = true;
    document.getElementById('game-message').style.display = 'none';
}

function checkGameComplete() {
    if(!gameUserAnswers.includes(null)) document.getElementById('submit-game-btn').disabled = false;
}

function submitGame() {
    let isCorrect = true;
    let correctCount = 0;
    for(let i=0; i<gameCorrectAnswers.length; i++) {
        if(gameUserAnswers[i] !== gameCorrectAnswers[i]) isCorrect = false;
        else correctCount++;
    }
    
    const messageDiv = document.getElementById('game-message');
    messageDiv.style.display = 'block';
    if(isCorrect) {
        messageDiv.style.color = 'var(--success-color)';
        messageDiv.innerHTML = "🎉 Barakalla! Barcha so'zlar to'g'ri topildi!";
    } else {
        messageDiv.style.color = '#ef4444';
        messageDiv.innerHTML = `Qayerdadir xatolik bor. ${correctCount} ta so'z to'g'ri.`;
    }
    
    if (currentUser && !currentUser.isAdmin) {
        allGameResults.push({
            type: 'O\'yin',
            username: currentUser.username,
            fullname: currentUser.fullname,
            region: currentUser.region || 'Noma\'lum',
            district: currentUser.district || 'Noma\'lum',
            workplace: currentUser.workplace,
            sectionTitle: currentSection ? currentSection.title : 'Noma\'lum',
            topicTitle: currentTopic.title,
            score: correctCount,
            total: gameCorrectAnswers.length,
            date: new Date().toLocaleDateString('uz-UZ') + " " + new Date().toLocaleTimeString('uz-UZ', {hour: '2-digit', minute:'2-digit'})
        });
        saveGameResults();
    }
    document.getElementById('submit-game-btn').disabled = true;
}

// Admin Panel Logic
function renderAdmin() {
    // KPIs
    const totalUsers = allUsers.filter(u => !u.isAdmin).length;
    const totalTests = allResults.length;
    let avg = 0;
    if(totalTests > 0) {
        let totalScore = 0;
        let totalPossible = 0;
        allResults.forEach(r => { totalScore += r.score; totalPossible += r.total; });
        avg = Math.round((totalScore / totalPossible) * 100);
    }
    document.getElementById('admin-kpi-users').textContent = totalUsers;
    document.getElementById('admin-kpi-tests').textContent = totalTests;
    document.getElementById('admin-kpi-avg').textContent = avg + '%';
    
    const adminGames = document.getElementById('admin-kpi-games');
    if(adminGames) adminGames.textContent = allGameResults.length + " ta";
    
    // Bar Chart
    const uniqueDates = [...new Set(allResults.map(r => r.date.split(' ')[0]))].slice(-5);
    const datesCount = {};
    allResults.forEach(r => {
        const d = r.date.split(' ')[0];
        datesCount[d] = (datesCount[d] || 0) + 1;
    });
    
    let maxCount = Math.max(...uniqueDates.map(d => datesCount[d]), 1);
    const barContainer = document.getElementById('admin-bar-chart');
    barContainer.innerHTML = '';
    uniqueDates.forEach(d => {
        const h = Math.round((datesCount[d] / maxCount) * 100);
        barContainer.innerHTML += `
            <div class="bar-col">
                <div class="bar-val">${datesCount[d]}</div>
                <div class="bar-fill" style="height: ${h}%"></div>
                <div class="bar-label">${d.substring(0,5)}</div>
            </div>
        `;
    });
    if(uniqueDates.length === 0) barContainer.innerHTML = '<span style="color:#94a3b8">Ma\'lumot yo\'q</span>';

    // Donut Chart
    const blockCounts = {};
    let totalBlockTests = 0;
    allResults.forEach(r => {
        const b = r.sectionTitle || 'Boshqa';
        blockCounts[b] = (blockCounts[b] || 0) + 1;
        totalBlockTests++;
    });
    
    const colors = ['#3b82f6', '#22c55e', '#eab308', '#ec4899', '#8b5cf6'];
    let gradientStops = [];
    let currentPercentage = 0;
    let legendHtml = '';
    
    Object.keys(blockCounts).forEach((b, i) => {
        const p = (blockCounts[b] / totalBlockTests) * 100;
        const color = colors[i % colors.length];
        gradientStops.push(`${color} ${currentPercentage}% ${currentPercentage + p}%`);
        currentPercentage += p;
        legendHtml += `
            <div class="legend-item">
                <div class="legend-color" style="background:${color}"></div>
                <span>${b} - ${Math.round(p)}%</span>
            </div>
        `;
    });
    
    const donut = document.getElementById('admin-donut-chart');
    const legend = document.getElementById('admin-donut-legend');
    if(totalBlockTests > 0) {
        donut.style.background = `conic-gradient(${gradientStops.join(', ')})`;
        legend.innerHTML = legendHtml;
    } else {
        donut.style.background = '#334155';
        legend.innerHTML = '<span style="color:#94a3b8">Ma\'lumot yo\'q</span>';
    }

    // Regions Bar Chart
    const regionStats = {};
    allResults.forEach(r => {
        const reg = r.region || 'Noma\'lum';
        if(!regionStats[reg]) regionStats[reg] = { score:0, total:0 };
        regionStats[reg].score += r.score;
        regionStats[reg].total += r.total;
    });
    
    const regContainer = document.getElementById('admin-region-chart');
    regContainer.innerHTML = '';
    const regions = Object.keys(regionStats);
    if(regions.length === 0) {
        regContainer.innerHTML = '<span style="color:#94a3b8">Ma\'lumot yo\'q</span>';
    } else {
        regions.forEach(reg => {
            const data = regionStats[reg];
            const p = Math.round((data.score / data.total) * 100);
            let shortReg = reg.replace(' v.', '').replace(' sh.', '').replace(' R.', '');
            if(shortReg.length > 7) shortReg = shortReg.substring(0,7) + '..';
            regContainer.innerHTML += `
                <div class="bar-col">
                    <div class="bar-val" style="color:#4ade80;">${p}%</div>
                    <div class="bar-fill" style="height: ${p}%; background: #22c55e;"></div>
                    <div class="bar-label" title="${reg}">${shortReg}</div>
                </div>
            `;
        });
    }

    // Workplaces Donut Chart
    const wpCounts = {};
    let totalWpTests = 0;
    allResults.forEach(r => {
        const wp = r.workplace || 'Noma\'lum';
        wpCounts[wp] = (wpCounts[wp] || 0) + 1;
        totalWpTests++;
    });
    
    const wpColors = ['#f43f5e', '#a855f7', '#0ea5e9', '#f59e0b', '#10b981'];
    let wpStops = [];
    let wpCurrent = 0;
    let wpLegend = '';
    
    Object.keys(wpCounts).forEach((wp, i) => {
        const p = (wpCounts[wp] / totalWpTests) * 100;
        const color = wpColors[i % wpColors.length];
        wpStops.push(`${color} ${wpCurrent}% ${wpCurrent + p}%`);
        wpCurrent += p;
        let shortWp = wp;
        if(shortWp.length > 15) shortWp = shortWp.substring(0,15) + '..';
        wpLegend += `
            <div class="legend-item">
                <div class="legend-color" style="background:${color}"></div>
                <span title="${wp}">${shortWp} - ${Math.round(p)}%</span>
            </div>
        `;
    });
    
    const wpDonut = document.getElementById('admin-workplace-chart');
    const wpLegendDiv = document.getElementById('admin-workplace-legend');
    if(totalWpTests > 0) {
        wpDonut.style.background = `conic-gradient(${wpStops.join(', ')})`;
        wpLegendDiv.innerHTML = wpLegend;
    } else {
        wpDonut.style.background = '#334155';
        wpLegendDiv.innerHTML = '<span style="color:#94a3b8">Ma\'lumot yo\'q</span>';
    }
    
    // Table
    const tbody = document.getElementById('admin-dash-table');
    tbody.innerHTML = '';
    
    const combinedResults = [...allResults.map(r => ({...r, type:'Test'})), ...allGameResults.map(r => ({...r, type:'O\'yin'}))];
    // sort by date (simplistic sort since format is DD.MM.YYYY HH:MM)
    const sorted = combinedResults.reverse();
    
    if(sorted.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:30px; color:#94a3b8;">Hali hech qanday natija yo'q</td></tr>`;
        return;
    }
    sorted.forEach(res => {
        const tr = document.createElement('tr');
        const badgeClass = res.score / res.total >= 0.7 ? 'badge-green' : (res.score / res.total >= 0.4 ? 'badge-yellow' : 'badge-blue');
        const typeBadge = res.type === 'Test' ? '<span class="badge badge-yellow">Test</span>' : '<span class="badge badge-green">O\'yin</span>';
        tr.innerHTML = `
            <td>${escapeHTML(res.fullname)}</td>
            <td>${escapeHTML(res.region) || '-'}</td>
            <td>${escapeHTML(res.workplace)}</td>
            <td>${typeBadge}</td>
            <td><span class="badge badge-blue">${escapeHTML(res.sectionTitle) || '-'}</span></td>
            <td>${escapeHTML(res.topicTitle)}</td>
            <td><span class="badge ${badgeClass}">${res.score} / ${res.total}</span></td>
        `;
        tbody.appendChild(tr);
    });

    // Users Management Table
    const uTbody = document.getElementById('admin-users-table');
    uTbody.innerHTML = '';
    const normalUsers = allUsers.filter(u => !u.isAdmin).reverse();
    if(normalUsers.length === 0) {
        uTbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:30px; color:#94a3b8;">Ro'yxatdan o'tgan foydalanuvchilar yo'q</td></tr>`;
    } else {
        normalUsers.forEach(u => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${escapeHTML(u.fullname)}</td>
                <td><span style="background:rgba(255,255,255,0.1); padding:2px 6px; border-radius:4px;">${escapeHTML(u.username)}</span></td>
                <td>${escapeHTML(u.region) || '-'}</td>
                <td>${escapeHTML(u.workplace) || '-'}</td>
                <td>
                    <button onclick="openAdminPasswordModal('${escapeHTML(u.username)}')" style="background:var(--primary-color); color:white; border:none; padding:6px 12px; border-radius:6px; font-weight:600; font-size:0.8rem; cursor:pointer; transition: opacity 0.2s; margin-right:5px;" onmouseover="this.style.opacity='0.8'" onmouseout="this.style.opacity='1'">Parol</button>
                    <button onclick="deleteUser('${escapeHTML(u.username)}')" style="background:#ef4444; color:white; border:none; padding:6px 12px; border-radius:6px; font-weight:600; font-size:0.8rem; cursor:pointer; transition: opacity 0.2s;" onmouseover="this.style.opacity='0.8'" onmouseout="this.style.opacity='1'">O'chirish</button>
                </td>
            `;
            uTbody.appendChild(tr);
        });
    }
}

// User Stats Logic
function renderUserStats() {
    const grid = document.getElementById('user-dash-grid');
    grid.innerHTML = '';
    
    const myTests = allResults.filter(r => r.username === currentUser.username).map(r => ({...r, type:'Test'}));
    const myGames = allGameResults.filter(r => r.username === currentUser.username).map(r => ({...r, type:'O\'yin'}));
    
    const combinedResults = [...myTests, ...myGames].reverse();
    
    const totalTests = myTests.length;
    let avg = 0;
    if(totalTests > 0) {
        let totalScore = 0;
        let totalPossible = 0;
        myTests.forEach(r => { totalScore += r.score; totalPossible += r.total; });
        avg = Math.round((totalScore / totalPossible) * 100);
    }
    
    grid.innerHTML = `
        <div class="dash-widget kpi-widget">
            <div class="kpi-title">Yechilgan Testlar</div>
            <div class="kpi-subtitle">Umumiy</div>
            <div class="kpi-value text-blue">${totalTests}</div>
        </div>
        <div class="dash-widget kpi-widget">
            <div class="kpi-title">O'rtacha Natija</div>
            <div class="kpi-subtitle">Testlarda foizda</div>
            <div class="kpi-value text-green">${avg}%</div>
        </div>
        <div class="dash-widget kpi-widget">
            <div class="kpi-title">O'ynalgan O'yinlar</div>
            <div class="kpi-subtitle">Umumiy</div>
            <div class="kpi-value text-yellow">${myGames.length} ta</div>
        </div>
        
        <div class="dash-widget table-widget span-3">
            <div class="kpi-title">Mening Tarixim</div>
            <div class="kpi-subtitle">Barcha o'tgan test va o'yinlar</div>
            <div class="dash-table-wrapper">
                <table class="dash-table">
                    <thead>
                        <tr>
                            <th>TUR</th>
                            <th>BLOK</th>
                            <th>MAVZU</th>
                            <th>NATIJA</th>
                            <th>SANA</th>
                        </tr>
                    </thead>
                    <tbody id="user-dash-table"></tbody>
                </table>
            </div>
        </div>
    `;
    
    const tbody = document.getElementById('user-dash-table');
    if(combinedResults.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:30px; color:#94a3b8;">Hali hech qanday test yechmadingiz</td></tr>`;
        return;
    }
    
    combinedResults.forEach(res => {
        const tr = document.createElement('tr');
        const badgeClass = res.score / res.total >= 0.7 ? 'badge-green' : (res.score / res.total >= 0.4 ? 'badge-yellow' : 'badge-blue');
        const typeBadge = res.type === 'Test' ? '<span class="badge badge-yellow">Test</span>' : '<span class="badge badge-green">O\'yin</span>';
        
        tr.innerHTML = `
            <td>${typeBadge}</td>
            <td><span class="badge badge-blue">${escapeHTML(res.sectionTitle) || '-'}</span></td>
            <td>${escapeHTML(res.topicTitle)}</td>
            <td><span class="badge ${badgeClass}">${res.score} / ${res.total}</span></td>
            <td>${res.date}</td>
        `;
        tbody.appendChild(tr);
    });
}

function renderLeaderboard() {
    const tbody = document.getElementById('leaderboard-table');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    // Calculate total scores per user
    const userScores = {};
    const combinedResults = [...allResults, ...allGameResults];
    combinedResults.forEach(r => {
        if(!userScores[r.username]) {
            userScores[r.username] = {
                fullname: r.fullname,
                region: r.region,
                totalScore: 0
            };
        }
        userScores[r.username].totalScore += r.score;
    });
    
    const sortedUsers = Object.values(userScores).sort((a, b) => b.totalScore - a.totalScore);
    
    if(sortedUsers.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:30px; color:#94a3b8;">Hech qanday natija yo'q</td></tr>`;
        return;
    }
    
    sortedUsers.forEach((u, index) => {
        const tr = document.createElement('tr');
        let rankBadge = '';
        if(index === 0) rankBadge = '🥇';
        else if(index === 1) rankBadge = '🥈';
        else if(index === 2) rankBadge = '🥉';
        else rankBadge = `${index + 1}`;
        
        tr.innerHTML = `
            <td style="font-size: 1.2rem; font-weight: bold; text-align: center;">${rankBadge}</td>
            <td>${escapeHTML(u.fullname)}</td>
            <td><span class="badge badge-blue">${escapeHTML(u.region) || '-'}</span></td>
            <td style="font-weight: bold; color: #22c55e;">${u.totalScore} ball</td>
        `;
        tbody.appendChild(tr);
    });
}

function exportToCSV() {
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    csvContent += "Tur,F.I.SH.,Login,Viloyat,Tuman,Ish joyi,Blok,Mavzu,Natija (Ball),Maksimal Ball,Sana\n";
    
    const combinedResults = [...allResults.map(r => ({...r, type:'Test'})), ...allGameResults.map(r => ({...r, type:'O\'yin'}))];
    
    combinedResults.forEach(r => {
        let row = [
            `"${r.type}"`,
            `"${r.fullname}"`,
            `"${r.username}"`,
            `"${r.region}"`,
            `"${r.district}"`,
            `"${r.workplace}"`,
            `"${r.sectionTitle}"`,
            `"${r.topicTitle}"`,
            `"${r.score}"`,
            `"${r.total}"`,
            `"${r.date}"`
        ];
        csvContent += row.join(",") + "\n";
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `natijalar_${new Date().toLocaleDateString('uz-UZ')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function addCmsQuestion() {
    const list = document.getElementById('cms-questions-list');
    const div = document.createElement('div');
    div.className = 'cms-question-block';
    div.style = 'border:1px solid #475569; padding:10px; border-radius:8px; display:flex; flex-direction:column; gap:8px;';
    div.innerHTML = `
        <input type="text" class="cms-q-text" placeholder="Savol matni" required style="padding:8px; border-radius:6px; background:#1e293b; color:white; border:1px solid #475569;">
        <input type="text" class="cms-q-opt0" placeholder="Variant 1" required style="padding:8px; border-radius:6px; background:#1e293b; color:white; border:1px solid #475569;">
        <input type="text" class="cms-q-opt1" placeholder="Variant 2" required style="padding:8px; border-radius:6px; background:#1e293b; color:white; border:1px solid #475569;">
        <input type="text" class="cms-q-opt2" placeholder="Variant 3" required style="padding:8px; border-radius:6px; background:#1e293b; color:white; border:1px solid #475569;">
        <input type="text" class="cms-q-opt3" placeholder="Variant 4" required style="padding:8px; border-radius:6px; background:#1e293b; color:white; border:1px solid #475569;">
        <select class="cms-q-correct" required style="padding:8px; border-radius:6px; background:#1e293b; color:white; border:1px solid #475569;">
            <option value="0">To'g'ri javob: Variant 1</option>
            <option value="1">To'g'ri javob: Variant 2</option>
            <option value="2">To'g'ri javob: Variant 3</option>
            <option value="3">To'g'ri javob: Variant 4</option>
        </select>
        <button type="button" onclick="this.parentElement.remove()" style="padding:5px; background:var(--error-color); color:white; border:none; border-radius:4px; cursor:pointer;">O'chirish</button>
    `;
    list.appendChild(div);
}

// Flashcard Logic
let currentFlashcards = [];
let flashcardIndex = 0;

function startFlashcards() {
    if(!currentTopic || !currentTopic.content) return;
    
    // Naive generation: split by sentences
    const sentences = currentTopic.content.split('.').map(s => s.trim()).filter(s => s.length > 10);
    currentFlashcards = sentences.map(s => {
        const words = s.split(' ');
        const term = words.slice(0, Math.min(3, words.length)).join(' ') + "...";
        return { term: term, definition: s + "." };
    });
    
    if(currentFlashcards.length === 0) {
        alert('Bu mavzuda yetarli ma\'lumot yo\'q.');
        return;
    }
    
    flashcardIndex = 0;
    renderFlashcard();
    navigateTo('flashcard-screen');
}

function renderFlashcard() {
    document.getElementById('fc-inner').classList.remove('flipped');
    setTimeout(() => {
        const fc = currentFlashcards[flashcardIndex];
        document.getElementById('fc-front').textContent = fc.term;
        document.getElementById('fc-back').textContent = fc.definition;
    }, 150); // wait for unflip animation before changing text
}

function prevFlashcard() {
    if(flashcardIndex > 0) {
        flashcardIndex--;
        renderFlashcard();
    }
}

function nextFlashcard() {
    if(flashcardIndex < currentFlashcards.length - 1) {
        flashcardIndex++;
        renderFlashcard();
    }
}

// Chat System Logic

window.addEventListener('storage', (e) => {
    if(e.key === 'is_global_chat') {
        globalChat = JSON.parse(e.newValue || '[]');
        if(navigationStack[navigationStack.length-1] === 'chat-screen' && currentChatTab === 'global') {
            renderUserChat();
        }
    }
    if(e.key === 'is_admin_messages') {
        adminChats = JSON.parse(e.newValue || '{}');
        if(navigationStack[navigationStack.length-1] === 'chat-screen' && currentChatTab === 'admin') {
            renderUserChat();
        }
        if(navigationStack[navigationStack.length-1] === 'admin-chat-screen') {
            renderAdminChatList();
            if(currentAdminThread) openAdminThread(currentAdminThread);
        }
    }
});

function switchChatTab(tab) {
    currentChatTab = tab;
    document.getElementById('tab-global').classList.toggle('active', tab === 'global');
    document.getElementById('tab-admin').classList.toggle('active', tab === 'admin');
    renderUserChat();
}

function renderUserChat() {
    const container = document.getElementById('chat-messages-container');
    container.innerHTML = '';
    
    let messages = [];
    if(currentChatTab === 'global') {
        messages = globalChat;
    } else {
        if(!adminChats[currentUser.username]) adminChats[currentUser.username] = [];
        messages = adminChats[currentUser.username];
    }
    
    if(messages.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:var(--text-light); margin-top:20px;">Hali xabarlar yo\'q.</p>';
    } else {
        messages.forEach(m => {
            const isMe = m.senderUsername === currentUser.username;
            const bubbleClass = isMe ? 'chat-sent' : 'chat-received';
            const name = isMe ? 'Siz' : (m.senderUsername === 'admin' ? 'Admin' : escapeHTML(m.senderName));
            const div = document.createElement('div');
            div.className = `chat-bubble ${bubbleClass}`;
            div.innerHTML = `
                <span class="sender-name">${name}</span>
                <span>${escapeHTML(m.text)}</span>
                <span class="time">${m.time}</span>
            `;
            container.appendChild(div);
        });
        container.scrollTop = container.scrollHeight;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    if(chatForm) {
        chatForm.onsubmit = (e) => {
            e.preventDefault();
            const input = document.getElementById('chat-input');
            const text = input.value.trim();
            if(!text || !currentUser) return;
            
            const msg = {
                id: Date.now().toString(),
                senderUsername: currentUser.username,
                senderName: currentUser.fullname,
                text: text,
                time: new Date().toLocaleTimeString('uz-UZ', {hour: '2-digit', minute:'2-digit'})
            };
            
            if(currentChatTab === 'global') {
                globalChat.push(msg);
                localStorage.setItem('is_global_chat', JSON.stringify(globalChat));
            } else {
                if(!adminChats[currentUser.username]) adminChats[currentUser.username] = [];
                adminChats[currentUser.username].push(msg);
                localStorage.setItem('is_admin_messages', JSON.stringify(adminChats));
            }
            
            input.value = '';
            renderUserChat();
        };
    }
    
    const adminChatForm = document.getElementById('admin-chat-form');
    if(adminChatForm) {
        adminChatForm.onsubmit = (e) => {
            e.preventDefault();
            const input = document.getElementById('admin-chat-input');
            const text = input.value.trim();
            if(!text || !currentAdminThread || !currentUser) return;
            
            const msg = {
                id: Date.now().toString(),
                senderUsername: 'admin',
                senderName: 'Admin',
                text: text,
                time: new Date().toLocaleTimeString('uz-UZ', {hour: '2-digit', minute:'2-digit'})
            };
            
            if(!adminChats[currentAdminThread]) adminChats[currentAdminThread] = [];
            adminChats[currentAdminThread].push(msg);
            localStorage.setItem('is_admin_messages', JSON.stringify(adminChats));
            
            input.value = '';
            openAdminThread(currentAdminThread);
            renderAdminChatList();
        };
    }
});

function renderAdminChatList() {
    const list = document.getElementById('admin-threads-list');
    list.innerHTML = '';
    
    const usernames = Object.keys(adminChats);
    if(usernames.length === 0) {
        list.innerHTML = '<p style="color:var(--text-light); text-align:center;">Murojaatlar yo\'q</p>';
        return;
    }
    
    usernames.sort((a,b) => {
        const lastA = adminChats[a][adminChats[a].length-1];
        const lastB = adminChats[b][adminChats[b].length-1];
        return (lastB ? parseInt(lastB.id) : 0) - (lastA ? parseInt(lastA.id) : 0);
    });
    
    usernames.forEach(username => {
        const thread = adminChats[username];
        if(thread.length === 0) return;
        const lastMsg = thread[thread.length-1];
        
        const user = allUsers.find(u => u.username === username);
        const fullname = user ? user.fullname : username;
        
        const div = document.createElement('div');
        div.className = 'admin-chat-item';
        if(lastMsg.senderUsername !== 'admin') div.classList.add('unread');
        
        div.onclick = () => openAdminThread(username, fullname);
        
        div.innerHTML = `
            <div style="flex-grow:1;">
                <div style="font-weight:bold; margin-bottom:5px; color:var(--text-color);">${escapeHTML(fullname)}</div>
                <div style="font-size:0.8rem; color:var(--text-light); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:180px;">${escapeHTML(lastMsg.text)}</div>
            </div>
            <div style="font-size:0.7rem; color:var(--text-light);">${lastMsg.time}</div>
        `;
        list.appendChild(div);
    });
}

function openAdminThread(username, fullname = null) {
    currentAdminThread = username;
    if(!fullname) {
        const user = allUsers.find(u => u.username === username);
        fullname = user ? user.fullname : username;
    }
    
    document.getElementById('admin-chat-header-title').textContent = fullname;
    document.getElementById('admin-chat-messages').style.display = 'flex';
    document.getElementById('admin-chat-form').style.display = 'flex';
    
    const container = document.getElementById('admin-chat-messages');
    container.innerHTML = '';
    
    const messages = adminChats[username] || [];
    messages.forEach(m => {
        const isMe = m.senderUsername === 'admin';
        const bubbleClass = isMe ? 'chat-sent' : 'chat-received';
        const name = isMe ? 'Siz' : escapeHTML(m.senderName);
        const div = document.createElement('div');
        div.className = `chat-bubble ${bubbleClass}`;
        div.innerHTML = `
            <span class="sender-name">${name}</span>
            <span>${escapeHTML(m.text)}</span>
            <span class="time">${m.time}</span>
        `;
        container.appendChild(div);
    });
    container.scrollTop = container.scrollHeight;
}

function goBackToAdminDashboard() {
    currentAdminThread = null;
    document.getElementById('admin-chat-messages').style.display = 'none';
    document.getElementById('admin-chat-form').style.display = 'none';
    document.getElementById('admin-chat-header-title').textContent = 'Xabarni tanlang';
    goBack();
}
