// Backend API Base Configuration
const API_BASE = 'http://127.0.0.1:8000';

// Global Session Utilities
function getSessionUser() {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

function setSessionUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
}

function logoutUser() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// Check active session on protected pages
function checkSession(requiredType) {
    const user = getSessionUser();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    if (requiredType && user.user_type !== requiredType) {
        // Redirect to appropriate landing
        if (user.user_type === 'admin') window.location.href = 'admin_dashboard.html';
        else window.location.href = 'student_dashboard.html';
        return null;
    }
    return user;
}

// Update NavBar dynamically based on login status
function updateNavbar() {
    const user = getSessionUser();
    const authItem = document.getElementById('nav-auth-item');
    const dashLink = document.getElementById('nav-dash-link');
    
    if (user) {
        if (dashLink) {
            dashLink.style.display = 'block';
            if (user.user_type === 'admin') {
                dashLink.href = 'admin_dashboard.html';
                dashLink.textContent = 'Admin Panel';
            } else {
                dashLink.href = 'student_dashboard.html';
                dashLink.textContent = 'Dashboard';
            }
        }
        if (authItem) {
            authItem.innerHTML = `
                <div class="nav-user">
                    <div class="nav-avatar">${user.full_name.charAt(0).toUpperCase()}</div>
                    <button onclick="logoutUser()" class="btn btn-secondary" style="padding: 0.4rem 1rem; font-size: 0.85rem;">Logout</button>
                </div>
            `;
        }
    }
}

// Safe fetch wrapper with error alerts
async function apiFetch(endpoint, options = {}) {
    try {
        const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
        const response = await fetch(url, options);
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.error || `HTTP error! Status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`API Fetch Error [${endpoint}]:`, error);
        throw error;
    }
}

// =========================================================================
// PAGE INITIALIZATIONS
// =========================================================================

document.addEventListener('DOMContentLoaded', () => {
    updateNavbar();
    const page = window.location.pathname.split('/').pop();
    
    if (page === 'index.html' || page === '') {
        initHomePage();
    } else if (page === 'exams.html') {
        initExamsPage();
    } else if (page === 'login.html') {
        initLoginPage();
    } else if (page === 'register.html') {
        initRegisterPage();
    } else if (page === 'exam.html') {
        initExamQuizPage();
    } else if (page === 'results.html') {
        initResultsPage();
    } else if (page === 'student_dashboard.html') {
        initStudentDashboardPage();
    } else if (page === 'admin_dashboard.html') {
        initAdminDashboardPage();
    }
});

// =========================================================================
// 1. HOME PAGE
// =========================================================================
async function initHomePage() {
    try {
        const exams = await apiFetch('/exams/');
        const grid = document.getElementById('featured-exams-grid');
        if (!grid) return;
        
        if (exams.length === 0) {
            grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No examinations featured yet.</div>`;
            return;
        }
        
        // Take top 3 exams as featured
        const featured = exams.slice(0, 3);
        grid.innerHTML = featured.map(exam => `
            <div class="glass-card exam-card">
                <div class="exam-card-title">${exam.exam_title}</div>
                <div class="exam-subject">${exam.subject}</div>
                <div class="exam-details">
                    <div class="exam-detail-item">Duration <strong>${exam.duration} Min</strong></div>
                    <div class="exam-detail-item">Total Marks <strong>${exam.total_marks}</strong></div>
                </div>
                <button class="btn btn-primary" onclick="startExamRedirect(${exam.exam_id})">
                    Take Test <i class="fa-solid fa-arrow-right"></i>
                </button>
            </div>
        `).join('');

        // Adjust Hero CTA register button if user is already logged in
        const user = getSessionUser();
        const regBtn = document.getElementById('hero-register-btn');
        if (user && regBtn) {
            regBtn.style.display = 'none';
        }
    } catch (err) {
        console.error('Failed to load home page exams', err);
    }
}

// Redirect helpers
function startExamRedirect(examId) {
    const user = getSessionUser();
    if (!user) {
        window.location.href = 'login.html';
    } else if (user.user_type === 'admin') {
        window.location.href = 'admin_dashboard.html';
    } else {
        window.location.href = `exam.html?id=${examId}`;
    }
}

// =========================================================================
// 2. EXAMS CATALOG & LEADERBOARD
// =========================================================================
async function initExamsPage() {
    try {
        // Load Exams List
        const exams = await apiFetch('/exams/');
        const grid = document.getElementById('exams-list-grid');
        if (grid) {
            if (exams.length === 0) {
                grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 2rem;">No assessments available at this time.</div>`;
            } else {
                grid.innerHTML = exams.map(exam => `
                    <div class="glass-card exam-card">
                        <div class="exam-card-title">${exam.exam_title}</div>
                        <div class="exam-subject">${exam.subject}</div>
                        <div class="exam-details">
                            <div class="exam-detail-item">Duration <strong>${exam.duration} Min</strong></div>
                            <div class="exam-detail-item">Total Marks <strong>${exam.total_marks}</strong></div>
                        </div>
                        <button class="btn btn-primary" onclick="startExamRedirect(${exam.exam_id})">
                            Start Exam <i class="fa-solid fa-play"></i>
                        </button>
                    </div>
                `).join('');
            }
        }
        
        // Load Leaderboard
        await loadLeaderboard();
    } catch (err) {
        console.error('Failed to initialize exams page', err);
    }
}

async function loadLeaderboard() {
    const container = document.getElementById('leaderboard-container');
    if (!container) return;
    
    try {
        const [results, students] = await Promise.all([
            apiFetch('/results/'),
            apiFetch('/students/')
        ]);
        
        if (results.length === 0) {
            container.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 1rem 0;">No test results available.</div>`;
            return;
        }

        // Map students for college lookup
        const studentMap = {};
        students.forEach(s => {
            studentMap[s.full_name] = s.college;
        });
        
        // Sort results descending by score percentage
        const sorted = [...results].sort((a, b) => b.percentage - a.percentage).slice(0, 5);
        
        container.innerHTML = sorted.map((res, index) => {
            const rankClass = index < 3 ? `rank-${index + 1}` : 'rank-other';
            const college = studentMap[res.student_name] || 'Online Scholar';
            return `
                <div class="leaderboard-item">
                    <div class="leaderboard-rank ${rankClass}">${index + 1}</div>
                    <div class="leaderboard-info">
                        <div class="leaderboard-name">${res.student_name}</div>
                        <div class="leaderboard-college">${college} | ${res.exam_title}</div>
                    </div>
                    <div class="leaderboard-score">${res.percentage}%</div>
                </div>
            `;
        }).join('');
    } catch (err) {
        console.error('Failed to load leaderboard', err);
    }
}

// =========================================================================
// 3. LOGIN PAGE
// =========================================================================
let currentLoginMode = 'student';

function setLoginMode(mode) {
    currentLoginMode = mode;
    document.getElementById('btn-mode-student').classList.toggle('active', mode === 'student');
    document.getElementById('btn-mode-admin').classList.toggle('active', mode === 'admin');
    
    // Hide registration link for admin
    const signupPrompt = document.getElementById('login-signup-prompt');
    if (signupPrompt) {
        signupPrompt.style.display = mode === 'student' ? 'block' : 'none';
    }
}

function initLoginPage() {
    const form = document.getElementById('auth-login-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const errorMsg = document.getElementById('login-error-msg');
        
        errorMsg.style.display = 'none';
        
        try {
            // Admin simulation or Student validation through login API
            const result = await apiFetch('/students/login/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            // Check authorization mode match
            if (currentLoginMode === 'admin' && result.user_type !== 'admin') {
                errorMsg.textContent = 'Unauthorized. Candidate is not an Administrator.';
                errorMsg.style.display = 'block';
                return;
            }
            if (currentLoginMode === 'student' && result.user_type !== 'student') {
                errorMsg.textContent = 'Invalid credentials for Student login.';
                errorMsg.style.display = 'block';
                return;
            }

            setSessionUser(result);
            if (result.user_type === 'admin') {
                window.location.href = 'admin_dashboard.html';
            } else {
                window.location.href = 'student_dashboard.html';
            }
        } catch (err) {
            errorMsg.textContent = err.message || 'Invalid email or password.';
            errorMsg.style.display = 'block';
        }
    });
}

// =========================================================================
// 4. REGISTRATION PAGE
// =========================================================================
function initRegisterPage() {
    const form = document.getElementById('student-register-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const student_id = document.getElementById('student_id').value ? parseInt(document.getElementById('student_id').value) : null;
        const full_name = document.getElementById('full_name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const college = document.getElementById('college').value;
        const password = document.getElementById('password').value;
        const errorMsg = document.getElementById('register-error-msg');
        
        errorMsg.style.display = 'none';
        
        try {
            const payload = { full_name, email, phone, college, password };
            if (student_id) payload.student_id = student_id;
            
            const result = await apiFetch('/students/add/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            
            // Success: Auto login student
            result.user_type = 'student';
            setSessionUser(result);
            window.location.href = 'student_dashboard.html';
        } catch (err) {
            errorMsg.textContent = err.message || 'Registration failed. Email might already be taken.';
            errorMsg.style.display = 'block';
        }
    });
}

// =========================================================================
// 5. ACTIVE EXAMINATION ENGINE
// =========================================================================
let examQuestions = [];
let studentAnswers = {}; // question_id -> chosen_option
let activeQuestionIndex = 0;
let examTimerInterval = null;
let examDurationSeconds = 0;
let activeExamData = null;

async function initExamQuizPage() {
    const student = checkSession('student');
    if (!student) return;
    
    document.getElementById('student-name-display').innerHTML = `<i class="fa-solid fa-user"></i> ${student.full_name}`;
    
    const params = new URLSearchParams(window.location.search);
    const examId = params.get('id');
    if (!examId) {
        window.location.href = 'exams.html';
        return;
    }
    
    try {
        // Fetch Exam metadata
        activeExamData = await apiFetch(`/exams/`);
        activeExamData = activeExamData.find(e => e.exam_id == examId);
        if (!activeExamData) {
            alert('Requested examination not found.');
            window.location.href = 'exams.html';
            return;
        }
        
        document.getElementById('exam-title-display').textContent = activeExamData.exam_title;
        document.getElementById('exam-subject-display').textContent = `Subject: ${activeExamData.subject} | Date: ${activeExamData.exam_date}`;
        
        // Fetch exam questions
        const questions = await apiFetch(`/questions/?exam_title=${encodeURIComponent(activeExamData.exam_title)}`);
        if (questions.length === 0) {
            alert('This exam has no questions added yet. Contact administration.');
            window.location.href = 'exams.html';
            return;
        }
        
        // Bonus: Randomized Question Order
        examQuestions = shuffleArray(questions);
        
        // Initializing Answers
        examQuestions.forEach(q => {
            studentAnswers[q.question_id] = '';
        });
        
        // Setup timer
        examDurationSeconds = activeExamData.duration * 60;
        startExamTimer();
        
        // Render first question
        renderQuestion(0);
        renderQuestionNavigator();
        
    } catch (err) {
        console.error('Failed to configure exam workspace', err);
        alert('Error loading exam contents. Please try again.');
        window.location.href = 'exams.html';
    }
}

// Fisher-Yates shuffle array algorithm
function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function startExamTimer() {
    const timerDisplay = document.getElementById('countdown-timer-val');
    
    function tick() {
        if (examDurationSeconds <= 0) {
            clearInterval(examTimerInterval);
            timerDisplay.textContent = "00:00";
            timerDisplay.classList.add('warning');
            alert('Time expired! Your examination will be submitted automatically.');
            submitExamPayload(true); // Auto Submit When Time Expires (Bonus)
            return;
        }
        
        examDurationSeconds--;
        const mins = Math.floor(examDurationSeconds / 60);
        const secs = examDurationSeconds % 60;
        
        timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        
        // Warning state below 2 minutes
        if (examDurationSeconds < 120) {
            timerDisplay.classList.add('warning');
        }
    }
    
    tick();
    examTimerInterval = setInterval(tick, 1000);
}

function renderQuestion(index) {
    if (index < 0 || index >= examQuestions.length) return;
    
    activeQuestionIndex = index;
    const q = examQuestions[index];
    
    // Labels and badges
    document.getElementById('question-index-label').textContent = `Question ${index + 1} of ${examQuestions.length}`;
    document.getElementById('question-marks-badge').textContent = `Marks: ${q.marks}`;
    
    // Progress Bar
    const progressPercent = Math.round((index / examQuestions.length) * 100);
    document.getElementById('exam-progress-bar').style.width = `${progressPercent}%`;
    document.getElementById('progress-percent-label').textContent = `${progressPercent}% Complete`;
    
    // Question Title
    document.getElementById('question-text-container').textContent = q.question;
    
    // Options list
    const optionsContainer = document.getElementById('question-options-container');
    const selectedAns = studentAnswers[q.question_id];
    
    const options = [
        { key: 'A', text: q.option_a },
        { key: 'B', text: q.option_b },
        { key: 'C', text: q.option_c },
        { key: 'D', text: q.option_d }
    ];
    
    optionsContainer.innerHTML = options.map(opt => {
        const isSelected = selectedAns === opt.text; // store actual option string
        return `
            <div class="quiz-option ${isSelected ? 'selected' : ''}" onclick="selectOption(${q.question_id}, '${escapeHtml(opt.text)}')">
                <span class="quiz-option-letter">${opt.key}</span>
                <span>${opt.text}</span>
            </div>
        `;
    }).join('');
    
    // Controls configuration
    document.getElementById('btn-prev-question').style.visibility = index === 0 ? 'hidden' : 'visible';
    
    const nextBtn = document.getElementById('btn-next-question');
    const submitBtn = document.getElementById('btn-submit-exam');
    
    if (index === examQuestions.length - 1) {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'inline-flex';
    } else {
        nextBtn.style.display = 'inline-flex';
        submitBtn.style.display = 'none';
    }
    
    // Highlight navigator bubble
    document.querySelectorAll('.question-nav-btn').forEach((btn, idx) => {
        btn.classList.toggle('active', idx === index);
    });
}

function selectOption(qId, val) {
    studentAnswers[qId] = val;
    renderQuestion(activeQuestionIndex);
    
    // Mark as answered in navigator grid
    const navBubble = document.getElementById(`nav-bubble-${qId}`);
    if (navBubble) {
        navBubble.classList.add('answered');
    }
}

function renderQuestionNavigator() {
    const container = document.getElementById('question-nav-grid-container');
    if (!container) return;
    
    container.innerHTML = examQuestions.map((q, idx) => {
        const isAnswered = studentAnswers[q.question_id] !== '';
        return `
            <button class="question-nav-btn ${idx === activeQuestionIndex ? 'active' : ''} ${isAnswered ? 'answered' : ''}" 
                    id="nav-bubble-${q.question_id}" 
                    onclick="renderQuestion(${idx})">
                ${idx + 1}
            </button>
        `;
    }).join('');
}

function prevQuestion() {
    if (activeQuestionIndex > 0) {
        renderQuestion(activeQuestionIndex - 1);
    }
}

function nextQuestion() {
    if (activeQuestionIndex < examQuestions.length - 1) {
        renderQuestion(activeQuestionIndex + 1);
    }
}

function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Modal controls
function confirmSubmitExam() {
    const answeredCount = Object.values(studentAnswers).filter(a => a !== '').length;
    document.getElementById('modal-answered-count').textContent = answeredCount;
    document.getElementById('modal-total-count').textContent = examQuestions.length;
    document.getElementById('submit-confirm-modal').style.display = 'flex';
}

function closeSubmitModal() {
    document.getElementById('submit-confirm-modal').style.display = 'none';
}

// Score submission
async function submitExamPayload(isAutoSubmit = false) {
    if (!isAutoSubmit) {
        closeSubmitModal();
    }
    
    clearInterval(examTimerInterval);
    
    const user = getSessionUser();
    
    // Calculate scoring parameters
    let obtainedMarks = 0;
    let totalMarks = 0;
    const answerStrings = []; // e.g. ["Q301:def", "Q302:tuple"]
    
    examQuestions.forEach(q => {
        const chosen = studentAnswers[q.question_id];
        const isCorrect = (chosen.toLowerCase().trim() === q.correct_answer.toLowerCase().trim());
        
        if (isCorrect) {
            obtainedMarks += q.marks;
        }
        totalMarks += q.marks;
        
        // Push string record format "Q301:def"
        // Let's use question_id for index identity
        answerStrings.push(`Q${q.question_id}:${chosen || 'None'}`);
    });
    
    const percentage = parseFloat(((obtainedMarks / totalMarks) * 100).toFixed(2));
    const resultStatus = percentage >= 50 ? 'Pass' : 'Fail';
    
    try {
        // 1. Submit exam record
        const subPayload = {
            student_name: user.full_name,
            exam_title: activeExamData.exam_title,
            submitted_answers: answerStrings.join(','),
            score: obtainedMarks
        };
        
        await apiFetch('/submissions/add/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(subPayload)
        });
        
        // 2. Submit results scorecard
        const resPayload = {
            student_name: user.full_name,
            exam_title: activeExamData.exam_title,
            total_marks: totalMarks,
            obtained_marks: obtainedMarks,
            percentage: percentage,
            result_status: resultStatus
        };
        
        const scorecard = await apiFetch('/results/add/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(resPayload)
        });
        
        // Clear local exam caching
        examQuestions = [];
        studentAnswers = {};
        
        // Redirect to result view page
        window.location.href = `results.html?id=${scorecard.result_id}`;
        
    } catch (err) {
        console.error('Failed to submit assessment answers', err);
        alert('An error occurred during submission. Results might not have logged correctly.');
        window.location.href = 'student_dashboard.html';
    }
}

// =========================================================================
// 6. RESULT SCORECARD CERTIFICATE
// =========================================================================
async function initResultsPage() {
    const student = checkSession('student');
    if (!student) return;
    
    const params = new URLSearchParams(window.location.search);
    const resultId = params.get('id');
    if (!resultId) {
        window.location.href = 'student_dashboard.html';
        return;
    }
    
    try {
        const result = await apiFetch('/results/');
        const item = result.find(r => r.result_id == resultId);
        
        if (!item) {
            alert('Requested result scorecard not found.');
            window.location.href = 'student_dashboard.html';
            return;
        }
        
        // Fill details
        document.getElementById('result-student-name').textContent = item.student_name;
        document.getElementById('result-exam-title').textContent = item.exam_title;
        document.getElementById('result-obtained-marks').textContent = `${item.obtained_marks} / ${item.total_marks}`;
        document.getElementById('result-percentage').textContent = `${item.percentage}%`;
        
        const card = document.getElementById('result-card-container');
        const ring = document.getElementById('result-ring');
        const text = document.getElementById('result-status-text');
        
        card.className = `result-card glass-card ${item.result_status}`;
        ring.className = `result-percentage-ring ${item.result_status}`;
        text.className = `result-msg ${item.result_status}`;
        text.textContent = item.result_status === 'Pass' ? 'PASSED' : 'FAILED';
        
    } catch (err) {
        console.error('Failed to load scorecard', err);
        alert('Error loading scorecard records.');
        window.location.href = 'student_dashboard.html';
    }
}

// =========================================================================
// 7. STUDENT DASHBOARD
// =========================================================================
async function initStudentDashboardPage() {
    const student = checkSession('student');
    if (!student) return;
    
    document.getElementById('student-welcome-title').textContent = `Welcome back, ${student.full_name}!`;
    document.getElementById('student-college-display').textContent = `College: ${student.college}`;
    document.getElementById('student-email-display').textContent = student.email;
    document.getElementById('student-phone-display').textContent = student.phone || 'N/A';
    
    try {
        // Load data in parallel
        const [exams, results] = await Promise.all([
            apiFetch('/exams/'),
            apiFetch(`/results/?student_name=${encodeURIComponent(student.full_name)}`)
        ]);
        
        // Statistics computation
        const completedCount = results.length;
        const totalCount = exams.length;
        const pendingCount = Math.max(0, totalCount - completedCount);
        
        document.getElementById('stat-registered-count').textContent = totalCount;
        document.getElementById('stat-completed-count').textContent = completedCount;
        document.getElementById('stat-pending-count').textContent = pendingCount;
        
        // 1. Render Results
        const resultsTbody = document.getElementById('student-results-tbody');
        if (results.length === 0) {
            resultsTbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; color: var(--text-muted);">No exams completed yet.</td>
                </tr>
            `;
        } else {
            resultsTbody.innerHTML = results.map(res => `
                <tr>
                    <td>${res.result_id}</td>
                    <td><strong>${res.exam_title}</strong></td>
                    <td>${res.total_marks}</td>
                    <td>${res.obtained_marks}</td>
                    <td>${res.percentage}%</td>
                    <td><span class="badge ${res.result_status === 'Pass' ? 'badge-success' : 'badge-danger'}">${res.result_status}</span></td>
                    <td>
                        <a href="results.html?id=${res.result_id}" class="btn btn-secondary" style="padding: 0.3rem 0.75rem; font-size: 0.8rem;">
                            <i class="fa-solid fa-file-invoice"></i> View Scorecard
                        </a>
                    </td>
                </tr>
            `).join('');
        }
        
        // 2. Render Pending
        const completedExamTitles = results.map(r => r.exam_title);
        const pendingExams = exams.filter(e => !completedExamTitles.includes(e.exam_title));
        
        const pendingTbody = document.getElementById('student-pending-tbody');
        if (pendingExams.length === 0) {
            pendingTbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; color: var(--text-muted);">You have no pending examinations. Keep it up!</td>
                </tr>
            `;
        } else {
            pendingTbody.innerHTML = pendingExams.map(exam => `
                <tr>
                    <td>${exam.exam_id}</td>
                    <td><strong>${exam.exam_title}</strong></td>
                    <td>${exam.subject}</td>
                    <td>${exam.duration} Min</td>
                    <td>${exam.total_marks} Marks</td>
                    <td>${exam.exam_date}</td>
                    <td>
                        <button onclick="window.location.href='exam.html?id=${exam.exam_id}'" class="btn btn-success" style="padding: 0.3rem 0.75rem; font-size: 0.8rem;">
                            Take Exam <i class="fa-solid fa-play"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
        
    } catch (err) {
        console.error('Failed loading student dashboard', err);
    }
}

// =========================================================================
// 8. ADMINISTRATOR COMMAND CONTROL PANEL (CRUD)
// =========================================================================
let activeAdminTab = 'students';

function initAdminDashboardPage() {
    checkSession('admin');
    
    // Switch to default tab
    switchAdminTab('students');
}

async function switchAdminTab(tabName) {
    activeAdminTab = tabName;
    
    // Toggle active link visual class
    document.querySelectorAll('.admin-nav-item').forEach(item => {
        item.classList.remove('active');
    });
    const clickedTab = document.getElementById(`tab-${tabName}`);
    if (clickedTab) clickedTab.classList.add('active');
    
    // Show correct section block
    document.querySelectorAll('.admin-content-section').forEach(sec => {
        sec.style.display = 'none';
    });
    const activeSec = document.getElementById(`section-${tabName}`);
    if (activeSec) activeSec.style.display = 'block';
    
    // Trigger loading appropriate resource lists
    if (tabName === 'students') await loadAdminStudents();
    else if (tabName === 'exams') await loadAdminExams();
    else if (tabName === 'questions') await loadAdminQuestions();
    else if (tabName === 'submissions') await loadAdminSubmissions();
    else if (tabName === 'results') await loadAdminResults();
}

// Generic open/close modal utilities
function openModal(id) {
    document.getElementById(id).style.display = 'flex';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
    // Clear forms
    const form = document.querySelector(`#${id} form`);
    if (form) form.reset();
}

// -- A. STUDENTS CRUD --
async function loadAdminStudents() {
    const tbody = document.getElementById('admin-students-tbody');
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading students...</td></tr>`;
    try {
        const students = await apiFetch('/students/');
        if (students.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--text-muted);">No students registered.</td></tr>`;
            return;
        }
        tbody.innerHTML = students.map(s => `
            <tr>
                <td>${s.student_id}</td>
                <td><strong>${s.full_name}</strong></td>
                <td>${s.email}</td>
                <td>${s.phone || '-'}</td>
                <td>${s.college || '-'}</td>
                <td>
                    <button class="btn btn-secondary" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="openEditStudentModal(${s.student_id})"><i class="fa-solid fa-edit"></i></button>
                    <button class="btn btn-danger" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="deleteStudent(${s.student_id})"><i class="fa-solid fa-trash-can"></i></button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#ff416c;">Failed to load.</td></tr>`;
    }
}

function openAddStudentModal() {
    document.getElementById('student-modal-title').textContent = 'Add Student';
    document.getElementById('form-student-action').value = 'add';
    document.getElementById('form-student-id').disabled = false;
    document.getElementById('form-student-pass-container').style.display = 'block';
    document.getElementById('form-student-pass').required = true;
    openModal('student-modal');
}

async function openEditStudentModal(id) {
    try {
        const students = await apiFetch('/students/');
        const s = students.find(item => item.student_id == id);
        if (!s) return;
        
        document.getElementById('student-modal-title').textContent = 'Edit Student Details';
        document.getElementById('form-student-action').value = 'edit';
        document.getElementById('form-student-id').value = s.student_id;
        document.getElementById('form-student-id').disabled = true; // PK cannot edit
        document.getElementById('form-student-name').value = s.full_name;
        document.getElementById('form-student-email').value = s.email;
        document.getElementById('form-student-phone').value = s.phone || '';
        document.getElementById('form-student-college').value = s.college || '';
        
        // Hide password input or make not required for edit simplicity
        document.getElementById('form-student-pass-container').style.display = 'none';
        document.getElementById('form-student-pass').required = false;
        document.getElementById('form-student-pass').value = s.password; // keep original password
        
        openModal('student-modal');
    } catch (err) {
        alert('Failed to retrieve student information.');
    }
}

async function saveStudent(e) {
    e.preventDefault();
    const action = document.getElementById('form-student-action').value;
    const student_id = document.getElementById('form-student-id').value ? parseInt(document.getElementById('form-student-id').value) : null;
    const full_name = document.getElementById('form-student-name').value;
    const email = document.getElementById('form-student-email').value;
    const phone = document.getElementById('form-student-phone').value;
    const college = document.getElementById('form-student-college').value;
    const password = document.getElementById('form-student-pass').value;
    
    const payload = { full_name, email, phone, college, password };
    if (student_id) payload.student_id = student_id;
    
    try {
        if (action === 'add') {
            await apiFetch('/students/add/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            await apiFetch(`/students/update/${student_id}/`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }
        closeModal('student-modal');
        await loadAdminStudents();
    } catch (err) {
        alert(err.message || 'Operation failed. Verify parameters.');
    }
}

async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student registration?')) return;
    try {
        await apiFetch(`/students/delete/${id}/`, { method: 'DELETE' });
        await loadAdminStudents();
    } catch (err) {
        alert('Failed to delete student records.');
    }
}


// -- B. EXAMINATIONS CRUD --
async function loadAdminExams() {
    const tbody = document.getElementById('admin-exams-tbody');
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading examinations...</td></tr>`;
    try {
        const exams = await apiFetch('/exams/');
        if (exams.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--text-muted);">No exams available.</td></tr>`;
            return;
        }
        tbody.innerHTML = exams.map(e => `
            <tr>
                <td>${e.exam_id}</td>
                <td><strong>${e.exam_title}</strong></td>
                <td>${e.subject}</td>
                <td>${e.duration} Mins</td>
                <td>${e.total_marks} Marks</td>
                <td>${e.exam_date}</td>
                <td>
                    <button class="btn btn-secondary" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="openEditExamModal(${e.exam_id})"><i class="fa-solid fa-edit"></i></button>
                    <button class="btn btn-danger" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="deleteExam(${e.exam_id})"><i class="fa-solid fa-trash-can"></i></button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#ff416c;">Failed to load.</td></tr>`;
    }
}

function openAddExamModal() {
    document.getElementById('exam-modal-title').textContent = 'Create Examination';
    document.getElementById('form-exam-action').value = 'add';
    document.getElementById('form-exam-id').disabled = false;
    openModal('exam-modal');
}

async function openEditExamModal(id) {
    try {
        const exams = await apiFetch('/exams/');
        const e = exams.find(item => item.exam_id == id);
        if (!e) return;
        
        document.getElementById('exam-modal-title').textContent = 'Edit Examination';
        document.getElementById('form-exam-action').value = 'edit';
        document.getElementById('form-exam-id').value = e.exam_id;
        document.getElementById('form-exam-id').disabled = true;
        document.getElementById('form-exam-title').value = e.exam_title;
        document.getElementById('form-exam-subject').value = e.subject;
        document.getElementById('form-exam-duration').value = e.duration;
        document.getElementById('form-exam-marks').value = e.total_marks;
        document.getElementById('form-exam-date').value = e.exam_date;
        
        openModal('exam-modal');
    } catch (err) {
        alert('Failed to retrieve examination information.');
    }
}

async function saveExam(e) {
    e.preventDefault();
    const action = document.getElementById('form-exam-action').value;
    const exam_id = document.getElementById('form-exam-id').value ? parseInt(document.getElementById('form-exam-id').value) : null;
    const exam_title = document.getElementById('form-exam-title').value;
    const subject = document.getElementById('form-exam-subject').value;
    const duration = parseInt(document.getElementById('form-exam-duration').value);
    const total_marks = parseInt(document.getElementById('form-exam-marks').value);
    const exam_date = document.getElementById('form-exam-date').value;
    
    const payload = { exam_title, subject, duration, total_marks, exam_date };
    if (exam_id) payload.exam_id = exam_id;
    
    try {
        if (action === 'add') {
            await apiFetch('/exams/add/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            await apiFetch(`/exams/update/${exam_id}/`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }
        closeModal('exam-modal');
        await loadAdminExams();
    } catch (err) {
        alert(err.message || 'Operation failed.');
    }
}

async function deleteExam(id) {
    if (!confirm('Warning: Deleting this exam will delete all questions, submissions, and results tied to it. Proceed?')) return;
    try {
        await apiFetch(`/exams/delete/${id}/`, { method: 'DELETE' });
        await loadAdminExams();
    } catch (err) {
        alert('Failed to delete examination records.');
    }
}


// -- C. QUESTIONS CRUD --
async function populateExamSelects() {
    try {
        const exams = await apiFetch('/exams/');
        
        // 1. Dashboard filter select dropdown
        const filterSelect = document.getElementById('question-filter-select');
        if (filterSelect) {
            const currentVal = filterSelect.value;
            filterSelect.innerHTML = `<option value="">All Exams</option>` + exams.map(e => `
                <option value="${escapeHtml(e.exam_title)}">${escapeHtml(e.exam_title)}</option>
            `).join('');
            filterSelect.value = currentVal;
        }
        
        // 2. Modal dropdown
        const modalSelect = document.getElementById('form-question-exam');
        if (modalSelect) {
            modalSelect.innerHTML = `<option value="">Choose Examination</option>` + exams.map(e => `
                <option value="${escapeHtml(e.exam_title)}">${escapeHtml(e.exam_title)}</option>
            `).join('');
        }
    } catch (e) {
        console.error('Failed to populate exam dropdowns', e);
    }
}

async function loadAdminQuestions() {
    await populateExamSelects();
    
    const filterVal = document.getElementById('question-filter-select').value;
    const tbody = document.getElementById('admin-questions-tbody');
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading questions...</td></tr>`;
    
    try {
        let url = '/questions/';
        if (filterVal) url += `?exam_title=${encodeURIComponent(filterVal)}`;
        
        const questions = await apiFetch(url);
        if (questions.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--text-muted);">No questions found. Add some.</td></tr>`;
            return;
        }
        tbody.innerHTML = questions.map(q => `
            <tr>
                <td>${q.question_id}</td>
                <td><strong>${q.exam_title}</strong></td>
                <td style="max-width:250px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${q.question}</td>
                <td style="font-size:0.8rem; color:var(--text-secondary);">
                    A: ${q.option_a}<br>B: ${q.option_b}<br>C: ${q.option_c}<br>D: ${q.option_d}
                </td>
                <td><span class="badge badge-info">${q.correct_answer}</span></td>
                <td>${q.marks}</td>
                <td>
                    <button class="btn btn-secondary" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="openEditQuestionModal(${q.question_id})"><i class="fa-solid fa-edit"></i></button>
                    <button class="btn btn-danger" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="deleteQuestion(${q.question_id})"><i class="fa-solid fa-trash-can"></i></button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#ff416c;">Failed to load.</td></tr>`;
    }
}

// Hook up changes in options to fill the correct answer dropdown dynamic options!
function updateCorrectAnswerOptions() {
    const correctSelect = document.getElementById('form-question-correct');
    const optA = document.getElementById('form-question-a').value;
    const optB = document.getElementById('form-question-b').value;
    const optC = document.getElementById('form-question-c').value;
    const optD = document.getElementById('form-question-d').value;
    
    const currVal = correctSelect.value;
    
    correctSelect.innerHTML = `
        <option value="">Select Option</option>
        <option value="${escapeHtml(optA)}">A: ${escapeHtml(optA)}</option>
        <option value="${escapeHtml(optB)}">B: ${escapeHtml(optB)}</option>
        <option value="${escapeHtml(optC)}">C: ${escapeHtml(optC)}</option>
        <option value="${escapeHtml(optD)}">D: ${escapeHtml(optD)}</option>
    `;
    correctSelect.value = currVal;
}

function openAddQuestionModal() {
    document.getElementById('question-modal-title').textContent = 'Add Exam Question';
    document.getElementById('form-question-action').value = 'add';
    document.getElementById('form-question-id').disabled = false;
    
    // Set up option listeners
    ['form-question-a', 'form-question-b', 'form-question-c', 'form-question-d'].forEach(id => {
        document.getElementById(id).addEventListener('input', updateCorrectAnswerOptions);
    });
    
    openModal('question-modal');
}

async function openEditQuestionModal(id) {
    try {
        const questions = await apiFetch('/questions/');
        const q = questions.find(item => item.question_id == id);
        if (!q) return;
        
        document.getElementById('question-modal-title').textContent = 'Edit Question';
        document.getElementById('form-question-action').value = 'edit';
        document.getElementById('form-question-id').value = q.question_id;
        document.getElementById('form-question-id').disabled = true;
        document.getElementById('form-question-exam').value = q.exam_title;
        document.getElementById('form-question-text').value = q.question;
        document.getElementById('form-question-a').value = q.option_a;
        document.getElementById('form-question-b').value = q.option_b;
        document.getElementById('form-question-c').value = q.option_c;
        document.getElementById('form-question-d').value = q.option_d;
        document.getElementById('form-question-marks').value = q.marks;
        
        // Listeners
        ['form-question-a', 'form-question-b', 'form-question-c', 'form-question-d'].forEach(oid => {
            document.getElementById(oid).addEventListener('input', updateCorrectAnswerOptions);
        });
        
        updateCorrectAnswerOptions();
        document.getElementById('form-question-correct').value = q.correct_answer;
        
        openModal('question-modal');
    } catch (err) {
        alert('Failed to retrieve question details.');
    }
}

async function saveQuestion(e) {
    e.preventDefault();
    const action = document.getElementById('form-question-action').value;
    const question_id = document.getElementById('form-question-id').value ? parseInt(document.getElementById('form-question-id').value) : null;
    const exam_title = document.getElementById('form-question-exam').value;
    const question = document.getElementById('form-question-text').value;
    const option_a = document.getElementById('form-question-a').value;
    const option_b = document.getElementById('form-question-b').value;
    const option_c = document.getElementById('form-question-c').value;
    const option_d = document.getElementById('form-question-d').value;
    const correct_answer = document.getElementById('form-question-correct').value;
    const marks = parseInt(document.getElementById('form-question-marks').value);
    
    const payload = { exam_title, question, option_a, option_b, option_c, option_d, correct_answer, marks };
    if (question_id) payload.question_id = question_id;
    
    try {
        if (action === 'add') {
            await apiFetch('/questions/add/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            await apiFetch(`/questions/update/${question_id}/`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }
        closeModal('question-modal');
        await loadAdminQuestions();
    } catch (err) {
        alert(err.message || 'Operation failed.');
    }
}

async function deleteQuestion(id) {
    if (!confirm('Delete this examination question?')) return;
    try {
        await apiFetch(`/questions/delete/${id}/`, { method: 'DELETE' });
        await loadAdminQuestions();
    } catch (err) {
        alert('Failed to delete question.');
    }
}


// -- D. SUBMISSIONS CRUD --
async function populateSubmissionSelects() {
    try {
        const [students, exams] = await Promise.all([
            apiFetch('/students/'),
            apiFetch('/exams/')
        ]);
        
        const studSelect = document.getElementById('form-submission-student');
        if (studSelect) {
            studSelect.innerHTML = `<option value="">Choose Student</option>` + students.map(s => `
                <option value="${escapeHtml(s.full_name)}">${escapeHtml(s.full_name)}</option>
            `).join('');
        }
        
        const examSelect = document.getElementById('form-submission-exam');
        if (examSelect) {
            examSelect.innerHTML = `<option value="">Choose Exam</option>` + exams.map(e => `
                <option value="${escapeHtml(e.exam_title)}">${escapeHtml(e.exam_title)}</option>
            `).join('');
        }
    } catch (e) {
        console.error(e);
    }
}

async function loadAdminSubmissions() {
    const tbody = document.getElementById('admin-submissions-tbody');
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading submissions...</td></tr>`;
    try {
        const subs = await apiFetch('/submissions/');
        if (subs.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--text-muted);">No exam attempts submitted.</td></tr>`;
            return;
        }
        tbody.innerHTML = subs.map(s => `
            <tr>
                <td>${s.submission_id}</td>
                <td><strong>${s.student_name}</strong></td>
                <td>${s.exam_title}</td>
                <td style="max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${s.submitted_answers}">${s.submitted_answers}</td>
                <td><strong>${s.score} Marks</strong></td>
                <td>${s.submitted_at}</td>
                <td>
                    <button class="btn btn-secondary" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="openEditSubmissionModal(${s.submission_id})"><i class="fa-solid fa-edit"></i></button>
                    <button class="btn btn-danger" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="deleteSubmission(${s.submission_id})"><i class="fa-solid fa-trash-can"></i></button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#ff416c;">Failed to load.</td></tr>`;
    }
}

async function openAddSubmissionModal() {
    await populateSubmissionSelects();
    document.getElementById('submission-modal-title').textContent = 'Add Submission Record';
    document.getElementById('form-submission-action').value = 'add';
    document.getElementById('form-submission-id').disabled = false;
    openModal('submission-modal');
}

async function openEditSubmissionModal(id) {
    try {
        await populateSubmissionSelects();
        const subs = await apiFetch('/submissions/');
        const s = subs.find(item => item.submission_id == id);
        if (!s) return;
        
        document.getElementById('submission-modal-title').textContent = 'Edit Submission Record';
        document.getElementById('form-submission-action').value = 'edit';
        document.getElementById('form-submission-id').value = s.submission_id;
        document.getElementById('form-submission-id').disabled = true;
        document.getElementById('form-submission-student').value = s.student_name;
        document.getElementById('form-submission-exam').value = s.exam_title;
        document.getElementById('form-submission-answers').value = s.submitted_answers;
        document.getElementById('form-submission-score').value = s.score;
        document.getElementById('form-submission-date').value = s.submitted_at;
        
        openModal('submission-modal');
    } catch (err) {
        alert('Failed to retrieve submission details.');
    }
}

async function saveSubmission(e) {
    e.preventDefault();
    const action = document.getElementById('form-submission-action').value;
    const submission_id = document.getElementById('form-submission-id').value ? parseInt(document.getElementById('form-submission-id').value) : null;
    const student_name = document.getElementById('form-submission-student').value;
    const exam_title = document.getElementById('form-submission-exam').value;
    const submitted_answers = document.getElementById('form-submission-answers').value;
    const score = parseInt(document.getElementById('form-submission-score').value);
    const submitted_at = document.getElementById('form-submission-date').value || null;
    
    const payload = { student_name, exam_title, submitted_answers, score };
    if (submission_id) payload.submission_id = submission_id;
    if (submitted_at) payload.submitted_at = submitted_at;
    
    try {
        if (action === 'add') {
            await apiFetch('/submissions/add/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            await apiFetch(`/submissions/update/${submission_id}/`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }
        closeModal('submission-modal');
        await loadAdminSubmissions();
    } catch (err) {
        alert(err.message || 'Operation failed.');
    }
}

async function deleteSubmission(id) {
    if (!confirm('Delete this submission record?')) return;
    try {
        await apiFetch(`/submissions/delete/${id}/`, { method: 'DELETE' });
        await loadAdminSubmissions();
    } catch (err) {
        alert('Failed to delete submission.');
    }
}


// -- E. RESULTS CRUD --
async function populateResultSelects() {
    try {
        const [students, exams] = await Promise.all([
            apiFetch('/students/'),
            apiFetch('/exams/')
        ]);
        
        const studSelect = document.getElementById('form-result-student');
        if (studSelect) {
            studSelect.innerHTML = `<option value="">Choose Student</option>` + students.map(s => `
                <option value="${escapeHtml(s.full_name)}">${escapeHtml(s.full_name)}</option>
            `).join('');
        }
        
        const examSelect = document.getElementById('form-result-exam');
        if (examSelect) {
            examSelect.innerHTML = `<option value="">Choose Exam</option>` + exams.map(e => `
                <option value="${escapeHtml(e.exam_title)}">${escapeHtml(e.exam_title)}</option>
            `).join('');
        }
    } catch (e) {
        console.error(e);
    }
}

async function loadAdminResults() {
    const tbody = document.getElementById('admin-results-tbody');
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading results...</td></tr>`;
    try {
        const results = await apiFetch('/results/');
        if (results.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color: var(--text-muted);">No scorecard records logged.</td></tr>`;
            return;
        }
        tbody.innerHTML = results.map(r => `
            <tr>
                <td>${r.result_id}</td>
                <td><strong>${r.student_name}</strong></td>
                <td>${r.exam_title}</td>
                <td>${r.total_marks}</td>
                <td>${r.obtained_marks}</td>
                <td>${r.percentage}%</td>
                <td><span class="badge ${r.result_status === 'Pass' ? 'badge-success' : 'badge-danger'}">${r.result_status}</span></td>
                <td>
                    <button class="btn btn-secondary" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="openEditResultModal(${r.result_id})"><i class="fa-solid fa-edit"></i></button>
                    <button class="btn btn-danger" style="padding:0.25rem 0.5rem; font-size:0.8rem;" onclick="deleteResult(${r.result_id})"><i class="fa-solid fa-trash-can"></i></button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:#ff416c;">Failed to load.</td></tr>`;
    }
}

async function openAddResultModal() {
    await populateResultSelects();
    document.getElementById('result-modal-title').textContent = 'Add Results Scorecard';
    document.getElementById('form-result-action').value = 'add';
    document.getElementById('form-result-id').disabled = false;
    openModal('result-modal');
}

async function openEditResultModal(id) {
    try {
        await populateResultSelects();
        const results = await apiFetch('/results/');
        const r = results.find(item => item.result_id == id);
        if (!r) return;
        
        document.getElementById('result-modal-title').textContent = 'Edit Results Scorecard';
        document.getElementById('form-result-action').value = 'edit';
        document.getElementById('form-result-id').value = r.result_id;
        document.getElementById('form-result-id').disabled = true;
        document.getElementById('form-result-student').value = r.student_name;
        document.getElementById('form-result-exam').value = r.exam_title;
        document.getElementById('form-result-total').value = r.total_marks;
        document.getElementById('form-result-obtained').value = r.obtained_marks;
        document.getElementById('form-result-pct').value = r.percentage;
        document.getElementById('form-result-status').value = r.result_status;
        
        openModal('result-modal');
    } catch (err) {
        alert('Failed to retrieve scorecard details.');
    }
}

async function saveResult(e) {
    e.preventDefault();
    const action = document.getElementById('form-result-action').value;
    const result_id = document.getElementById('form-result-id').value ? parseInt(document.getElementById('form-result-id').value) : null;
    const student_name = document.getElementById('form-result-student').value;
    const exam_title = document.getElementById('form-result-exam').value;
    const total_marks = parseInt(document.getElementById('form-result-total').value);
    const obtained_marks = parseInt(document.getElementById('form-result-obtained').value);
    const percentage = parseFloat(document.getElementById('form-result-pct').value);
    const result_status = document.getElementById('form-result-status').value;
    
    const payload = { student_name, exam_title, total_marks, obtained_marks, percentage, result_status };
    if (result_id) payload.result_id = result_id;
    
    try {
        if (action === 'add') {
            await apiFetch('/results/add/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            await apiFetch(`/results/update/${result_id}/`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }
        closeModal('result-modal');
        await loadAdminResults();
    } catch (err) {
        alert(err.message || 'Operation failed.');
    }
}

async function deleteResult(id) {
    if (!confirm('Delete this result record?')) return;
    try {
        await apiFetch(`/results/delete/${id}/`, { method: 'DELETE' });
        await loadAdminResults();
    } catch (err) {
        alert('Failed to delete results.');
    }
}
