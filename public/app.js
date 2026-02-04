/**
 * AI Workforce Assistant - Frontend Application
 * Multi-purpose AI assistant for academic, travel, and general queries
 * Connected to Backend API
 */

class AIWorkforceAssistant {
    constructor() {
        this.currentMode = 'general';
        this.messages = [];
        this.uploadedFiles = [];
        this.isProcessing = false;
        this.maxChars = 4000;
        this.sessionId = null;
        this.apiBaseUrl = '/api';

        this.modeDescriptions = {
            general: "Hey! Ask me anything — I'm here to chat and help out however I can.",
            academic: "Study mode activated! I'll break things down step-by-step, like a helpful tutor.",
            travel: "Let's plan your next adventure! I'll help with itineraries, budgets, and local tips."
        };

        this.init();
    }

    init() {
        this.bindElements();
        this.bindEvents();
        this.loadTheme();
        this.loadHistory();
        this.updateCharCount();
        this.checkApiHealth();
        this.checkAuth();
    }

    bindElements() {
        // Header
        this.themeToggle = document.getElementById('themeToggle');
        this.clearChatBtn = document.getElementById('clearChat');

        // Mode Selector (now auto-detected, just for display)
        this.currentModeLabel = document.getElementById('currentModeLabel');

        // Chat
        this.chatMessages = document.getElementById('chatMessages');
        this.welcomeSection = document.getElementById('welcomeSection');
        this.quickActions = document.querySelectorAll('.quick-action');

        // Input
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.attachBtn = document.getElementById('attachBtn');
        this.charCount = document.getElementById('charCount');

        // Document Upload
        this.documentSection = document.getElementById('documentSection');
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.uploadedFilesContainer = document.getElementById('uploadedFiles');
        this.attachedFilesBar = document.getElementById('attachedFilesBar');

        // Toast
        this.toastContainer = document.getElementById('toastContainer');
        this.appLayout = document.getElementById('appLayout');

        // Sidebar & Auth
        this.newChatBtn = document.getElementById('newChatBtn');
        this.chatHistoryBox = document.getElementById('chatHistoryBox');
        this.userProfileBtn = document.getElementById('userProfileBtn');
        this.authModal = document.getElementById('authModal');
        this.loginForm = document.getElementById('loginForm');
        this.registerForm = document.getElementById('registerForm');
        this.authSwitchBtn = document.getElementById('authSwitchBtn');
        this.authSwitchText = document.getElementById('authSwitchText');
        this.closeModalBtn = document.getElementById('closeModalBtn');
        this.userNameDisplay = document.getElementById('userNameDisplay');
        this.userEmailDisplay = document.getElementById('userEmailDisplay');
        this.userAvatar = document.getElementById('userAvatar');
        this.logoutBtn = document.getElementById('logoutBtn');
        this.guestBtn = document.getElementById('guestBtn');
    }

    bindEvents() {
        // Auth & Sidebar Events
        if (this.newChatBtn) this.newChatBtn.addEventListener('click', () => this.createNewChat());
        if (this.userProfileBtn) this.userProfileBtn.addEventListener('click', () => this.toggleAuthModal());
        if (this.closeModalBtn) this.closeModalBtn.addEventListener('click', () => this.toggleAuthModal(false));
        if (this.guestBtn) this.guestBtn.addEventListener('click', () => this.handleGuestAccess());

        if (this.logoutBtn) {
            this.logoutBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log("Logout clicked");
                this.handleLogout();
            };
        }

        // Close modal on outside click
        window.addEventListener('click', (e) => {
            if (e.target === this.authModal) this.toggleAuthModal(false);
        });

        if (this.authSwitchBtn) {
            this.authSwitchBtn.addEventListener('click', () => {
                const isLogin = this.loginForm.style.display !== 'none';
                if (isLogin) {
                    this.loginForm.style.display = 'none';
                    this.registerForm.style.display = 'flex';
                    this.authSwitchText.textContent = "Already have an account?";
                    this.authSwitchBtn.textContent = "Sign in";
                } else {
                    this.loginForm.style.display = 'flex';
                    this.registerForm.style.display = 'none';
                    this.authSwitchText.textContent = "Don't have an account?";
                    this.authSwitchBtn.textContent = "Sign up";
                }
            });
        }

        // Login & Register Form Submits
        if (this.loginForm) this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        if (this.registerForm) this.registerForm.addEventListener('submit', (e) => this.handleRegister(e));

        // Theme Toggle
        if (this.themeToggle) this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Clear Chat
        if (this.clearChatBtn) this.clearChatBtn.addEventListener('click', () => this.clearChat());

        // Quick Actions
        this.quickActions.forEach(action => {
            action.addEventListener('click', () => {
                const prompt = action.dataset.prompt;
                this.messageInput.value = prompt;
                this.updateCharCount();
                this.sendMessage();
            });
        });

        // Message Input
        this.messageInput.addEventListener('input', () => {
            this.updateCharCount();
            this.autoResizeTextarea();
        });

        this.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Send Button
        this.sendBtn.addEventListener('click', () => this.sendMessage());

        // Attach Button
        this.attachBtn.addEventListener('click', () => this.toggleDocumentUpload());

        // File Upload
        this.uploadArea.addEventListener('click', () => this.fileInput.click());
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', () => this.handleDragLeave());
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
    }

    // API Health Check
    async checkApiHealth() {
        try {
            const response = await fetch('/health');
            const data = await response.json();
            if (data.status === 'healthy') {
                console.log('🚀 API Connected:', data);
            }
        } catch (error) {
            console.warn('⚠️ API not available, using demo mode');
        }
    }

    // Theme Management
    toggleTheme() {
        const isDark = document.body.dataset.theme === 'dark';
        document.body.dataset.theme = isDark ? 'light' : 'dark';
        localStorage.setItem('theme', document.body.dataset.theme);
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') ||
            (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        document.body.dataset.theme = savedTheme;
    }

    // Mode Management
    setMode(mode) {
        this.currentMode = mode;

        // Update tabs
        this.modeTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.mode === mode);
        });

        // Update description
        this.modeDescription.innerHTML = `<p>${this.modeDescriptions[mode]}</p>`;

        // Update mode label
        const modeLabels = { general: 'General Mode', academic: 'Academic Mode', travel: 'Travel Mode' };
        this.currentModeLabel.innerHTML = `<span class="mode-dot"></span>${modeLabels[mode]}`;
        this.currentModeLabel.dataset.mode = mode;
    }

    // Chat Management - Using Backend API
    async sendMessage() {
        const content = this.messageInput.value.trim();
        if (!content || this.isProcessing) return;

        // Hide welcome section
        if (this.welcomeSection) {
            this.welcomeSection.style.display = 'none';
        }

        // Get attached file IDs
        const fileIds = this.uploadedFiles
            .filter(f => f.id)
            .map(f => f.id);

        // Add user message with attachment indicator
        const attachmentInfo = fileIds.length > 0
            ? `\n\n📎 *Attached: ${this.uploadedFiles.map(f => f.name).join(', ')}*`
            : '';
        this.addMessage('user', content + attachmentInfo);

        this.messageInput.value = '';
        this.updateCharCount();
        this.autoResizeTextarea();

        // Show typing indicator
        this.isProcessing = true;
        const typingId = this.showTypingIndicator();

        try {
            // Call Backend API with file IDs (mode is auto-detected by backend)
            const response = await fetch(`${this.apiBaseUrl}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: content,
                    sessionId: this.sessionId,
                    fileIds: fileIds  // Include attached file IDs
                })
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();

            // Check if this was a new session
            const isNewSession = !this.sessionId;

            // Store session ID for conversation continuity
            this.sessionId = data.sessionId;

            // Refresh sidebar if it's a new session and user is logged in
            if (isNewSession && this.currentUser) {
                this.loadChatSessions();
            }

            // Update current mode based on what was detected
            if (data.mode) {
                this.currentMode = data.mode;
                this.updateModeDisplay(data.mode);
            }

            this.removeTypingIndicator(typingId);
            this.addMessage('assistant', data.message.content);

            // Show which documents were used
            if (data.documentsUsed && data.documentsUsed.length > 0) {
                this.showToast(`Analyzed: ${data.documentsUsed.join(', ')}`, 'success');
                // Clear uploaded files after they've been used
                this.clearUploadedFiles();
            }

        } catch (error) {
            console.error('Chat error:', error);
            this.removeTypingIndicator(typingId);

            // Fallback to demo response if API fails
            const fallbackResponse = await this.generateDemoResponse(content);
            this.addMessage('assistant', fallbackResponse);
            this.showToast('Using offline mode', 'warning');
        }

        this.isProcessing = false;
        this.saveHistory();
    }

    // Clear all uploaded files
    clearUploadedFiles() {
        this.uploadedFiles.forEach(async (file) => {
            if (file.id) {
                try {
                    await fetch(`${this.apiBaseUrl}/uploads/${file.id}`, {
                        method: 'DELETE'
                    });
                } catch (e) {
                    console.warn('Could not delete file:', e);
                }
            }
        });
        this.uploadedFiles = [];
        this.renderUploadedFiles();
    }

    // Update mode display in UI after auto-detection
    updateModeDisplay(mode) {
        const modeNames = {
            general: 'General Mode',
            academic: 'Academic Mode',
            travel: 'Travel Mode'
        };

        const modeEmojis = {
            general: '💬',
            academic: '📚',
            travel: '✈️'
        };

        if (this.currentModeLabel) {
            this.currentModeLabel.innerHTML = `
                <span class="mode-dot"></span>
                ${modeEmojis[mode] || '💬'} ${modeNames[mode] || 'General Mode'}
            `;
            this.currentModeLabel.setAttribute('data-mode', mode);
        }

        // Show toast for mode detection
        this.showToast(`${modeEmojis[mode]} Using ${modeNames[mode]}`, 'info');
    }

    // Demo response for offline/fallback mode
    async generateDemoResponse(userMessage) {
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

        const lowerMessage = userMessage.toLowerCase();

        if (this.currentMode === 'academic') {
            if (lowerMessage.includes('quantum')) {
                return this.getQuantumExplanation();
            } else if (lowerMessage.includes('machine learning') || lowerMessage.includes('ml')) {
                return this.getMLExplanation();
            }
            return this.getGenericAcademicResponse(userMessage);
        } else if (this.currentMode === 'travel') {
            if (lowerMessage.includes('japan')) {
                return this.getJapanItinerary();
            }
            return this.getGenericTravelResponse(userMessage);
        } else {
            if (lowerMessage.includes('time management')) {
                return this.getTimeManagementTips();
            }
            return this.getGenericResponse(userMessage);
        }
    }

    // Demo responses
    getQuantumExplanation() {
        return `## 🔬 Quantum Computing Explained

### What is Quantum Computing?
Quantum computing is a revolutionary approach to computation that leverages the principles of **quantum mechanics** to process information in fundamentally new ways.

### Key Concepts

#### 1. Qubits vs Classical Bits
| Classical Bit | Qubit |
|--------------|-------|
| Can be 0 OR 1 | Can be 0, 1, or **both simultaneously** |

#### 2. Superposition
- A qubit can exist in multiple states at once
- Collapses to definite state when measured

### Real-World Applications
1. **Drug Discovery** - Simulating molecular interactions
2. **Cryptography** - Breaking/creating secure encryption
3. **Optimization** - Solving complex logistics problems

> "If you think you understand quantum mechanics, you don't understand quantum mechanics." — Richard Feynman`;
    }

    getMLExplanation() {
        return `## 🤖 Machine Learning Explained

### Types of Machine Learning

#### 1. Supervised Learning
- **Input**: Labeled data
- **Examples**: Linear Regression, Neural Networks

#### 2. Unsupervised Learning
- **Input**: Unlabeled data
- **Examples**: K-Means Clustering

#### 3. Reinforcement Learning
- **Input**: Environment + reward signals
- **Examples**: Game playing (AlphaGo)

### Getting Started 🚀
1. Learn Python basics
2. Master NumPy and Pandas
3. Start with Scikit-learn`;
    }

    getJapanItinerary() {
        return `## 🇯🇵 5-Day Japan Adventure

### Day 1-2: Tokyo 🗼
- Shibuya Crossing & Harajuku
- Senso-ji Temple, Asakusa
- Tokyo Skytree

### Day 3: Day Trip
- Nikko or Mt. Fuji area

### Day 4-5: Kyoto 🏯
- Fushimi Inari Shrine
- Kinkaku-ji (Golden Pavilion)
- Arashiyama Bamboo Grove

### 💰 Budget Estimate
~$150-200/day (moderate)

### 💡 Pro Tips
- Get JR Pass for travel
- Download Google Translate
- 7-Eleven ATMs work with foreign cards`;
    }

    getTimeManagementTips() {
        return `## ⏰ Time Management Tips

### 🍅 Pomodoro Technique
- Work 25 minutes, break 5 minutes
- After 4 cycles, take 15-30 min break

### 📋 Prioritization Matrix
| | Urgent | Not Urgent |
|---|--------|------------|
| **Important** | DO NOW | SCHEDULE |
| **Not Important** | DELEGATE | ELIMINATE |

### Quick Wins
1. Turn off notifications during focus time
2. Batch similar tasks together
3. Set artificial deadlines`;
    }

    getGenericAcademicResponse(query) {
        return `Good question about **${query}**!

### Key Points
- Start with the fundamentals
- Connect concepts to real-world examples
- Practice with problems

If you want me to dive deeper into any part, just ask!`;
    }

    getGenericTravelResponse(query) {
        return `Let's plan **${query}**!

### Quick Questions
- How many days?
- Budget range?
- Relaxed or packed schedule?

Tell me more and I'll create a detailed itinerary!`;
    }

    getGenericResponse(query) {
        return `Great question about **${query}**!

I can help you explore this. Let me know what specific aspect you're interested in.

*Try **Academic Mode** for learning, or **Travel Mode** for trip planning!*`;
    }

    addMessage(role, content, save = true) {
        const messageId = Date.now();
        this.messages.push({ id: messageId, role, content, timestamp: new Date() });

        const messageEl = document.createElement('div');
        messageEl.className = `message ${role}`;
        messageEl.id = `message-${messageId}`;

        const avatarSvg = role === 'user'
            ? `<svg viewBox="0 0 24 24" fill="none"><path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="2"/></svg>`
            : `<svg viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2"/><path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2"/><path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2"/></svg>`;

        messageEl.innerHTML = `
            <div class="message-avatar">${avatarSvg}</div>
            <div class="message-content">${this.parseMarkdown(content)}</div>
        `;

        this.chatMessages.appendChild(messageEl);
        this.scrollToBottom();

        // Render Math
        if (window.MathJax) {
            window.MathJax.typesetPromise([messageEl]).catch((err) => console.log(err));
        }

        if (save) {
            this.saveHistory();
        }
    }

    parseMarkdown(text) {
        let html = text;

        // Handle Reasoning Blocks (<think>)
        // We assume <think> blocks come from reasoning models. 
        // We wrap them in a details tag to hide intermediate reasoning as requested.
        html = html.replace(/<think>([\s\S]*?)<\/think>/g, (match, content) => {
            return `<details class="reasoning-details"><summary>Reasoning Process</summary><div class="reasoning-content">${content}</div></details>`;
        });

        html = html
            // Fix code blocks first to avoid replacing markdown inside them (simplified)
            // Note: A robust parser would mask code blocks. Here we do simple replacements.
            .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>')
            .replace(/`([^`]+)`/g, '<code>$1</code>')

            // Math placeholders (if any specific format needed, else keep LaTeX)

            .replace(/^### (.*$)/gm, '<h3>$1</h3>')
            .replace(/^## (.*$)/gm, '<h2>$1</h2>')
            .replace(/^# (.*$)/gm, '<h1>$1</h1>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
            .replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>')
            .replace(/^- (.*$)/gm, '<li>$1</li>')
            .replace(/^\d+\. (.*$)/gm, '<li>$1</li>')
            .replace(/^---$/gm, '<hr>')
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>');

        html = '<p>' + html + '</p>';
        html = html.replace(/<p><\/p>/g, '');
        html = html.replace(/<p>(\<h[1-6]>)/g, '$1');
        html = html.replace(/(\<\/h[1-6]>)\<\/p>/g, '$1');
        html = html.replace(/<p>(\<pre>)/g, '$1');
        html = html.replace(/(\<\/pre>)\<\/p>/g, '$1');
        html = html.replace(/<p>(\<details)/g, '$1');
        html = html.replace(/(\<\/details>)\<\/p>/g, '$1');
        html = html.replace(/(\<li>.*\<\/li>)/gs, '<ul>$1</ul>');
        html = html.replace(/\<\/ul\>\<ul\>/g, '');

        // Handle tables
        html = html.replace(/\|(.+)\|/g, (match) => {
            const cells = match.split('|').filter(c => c.trim());
            if (cells.every(c => c.trim().match(/^-+$/))) return '';
            return '<tr>' + cells.map(c => `<td>${c.trim()}</td>`).join('') + '</tr>';
        });

        // Wrap consecutive TRs in table
        // This simple regex might fail if not contiguous. 
        // A better approach for tables in simple regex parser is tricky, but basic support exists.
        // We'll wrap ANY sequence of trs in table if not already.
        if (html.includes('<tr>')) {
            html = html.replace(/(<tr>[\s\S]*?<\/tr>)+/g, '<table>$&</table>');
        }

        return html;
    }

    showTypingIndicator() {
        const id = 'typing-' + Date.now();
        const typingEl = document.createElement('div');
        typingEl.className = 'message assistant';
        typingEl.id = id;
        typingEl.innerHTML = `
            <div class="message-avatar">
                <svg viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2"/><path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2"/><path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2"/></svg>
            </div>
            <div class="message-content">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        this.chatMessages.appendChild(typingEl);
        this.scrollToBottom();
        return id;
    }

    removeTypingIndicator(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    // Document Upload - Using Backend API
    toggleDocumentUpload() {
        this.documentSection.classList.toggle('active');
    }

    handleDragOver(e) {
        e.preventDefault();
        this.uploadArea.classList.add('dragover');
    }

    handleDragLeave() {
        this.uploadArea.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
        const files = e.dataTransfer.files;
        this.processFiles(files);
    }

    handleFileSelect(e) {
        const files = e.target.files;
        this.processFiles(files);
        // Reset file input to allow re-uploading the same file
        e.target.value = '';
    }

    async processFiles(files) {
        const formData = new FormData();
        const allowedTypes = ['.pdf', '.txt', '.doc', '.docx', '.md', '.jpg', '.jpeg', '.png'];

        Array.from(files).forEach(file => {
            const ext = '.' + file.name.split('.').pop().toLowerCase();
            if (!allowedTypes.includes(ext)) {
                this.showToast(`File type ${ext} not supported`, 'error');
                return;
            }
            formData.append('files', file);
        });

        if (formData.getAll('files').length === 0) return;

        try {
            const response = await fetch(`${this.apiBaseUrl}/upload`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) throw new Error('Upload failed');

            const data = await response.json();
            data.files.forEach(file => {
                this.uploadedFiles.push(file);
            });
            this.renderUploadedFiles();
            this.showToast(`${data.files.length} file(s) uploaded successfully`, 'success');

            // Auto-close upload section after successful upload
            setTimeout(() => {
                this.documentSection.classList.remove('active');
            }, 500);

        } catch (error) {
            console.error('Upload error:', error);
            // Fallback to local storage
            Array.from(files).forEach(file => {
                this.uploadedFiles.push({ id: 'local-' + Date.now(), name: file.name, size: file.size });
            });
            this.renderUploadedFiles();
            this.showToast('Files stored locally', 'warning');

            // Auto-close upload section
            setTimeout(() => {
                this.documentSection.classList.remove('active');
            }, 500);
        }
    }

    renderUploadedFiles() {
        // Clear both containers
        if (this.uploadedFiles.length === 0) {
            this.uploadedFilesContainer.innerHTML = '';
            this.attachedFilesBar.innerHTML = '';
            this.attachedFilesBar.style.display = 'none';
            return;
        }

        const fileChipsHTML = this.uploadedFiles.map((file, index) => `
            <div class="file-chip" data-file-index="${index}">
                <svg viewBox="0 0 24 24" fill="none"><path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" stroke-width="2"/><path d="M14 2V8H20" stroke="currentColor" stroke-width="2"/></svg>
                <span>${file.name}</span>
                <button class="remove-file" data-index="${index}" type="button" title="Remove file">×</button>
            </div>
        `).join('');

        // Render in both places
        this.uploadedFilesContainer.innerHTML = fileChipsHTML;
        this.attachedFilesBar.innerHTML = fileChipsHTML;
        this.attachedFilesBar.style.display = 'flex';

        // Attach click handlers to remove buttons in both containers
        const attachRemoveHandlers = (container) => {
            container.querySelectorAll('.remove-file').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const index = parseInt(btn.dataset.index);
                    this.removeFile(index);
                });
            });
        };

        attachRemoveHandlers(this.uploadedFilesContainer);
        attachRemoveHandlers(this.attachedFilesBar);
    }

    async removeFile(index) {
        const file = this.uploadedFiles[index];
        if (!file) {
            console.warn('File not found at index:', index);
            return;
        }

        const fileName = file.name;

        // Delete from server if it has an ID (not local)
        if (file.id && !file.id.startsWith('local-')) {
            try {
                await fetch(`${this.apiBaseUrl}/uploads/${file.id}`, {
                    method: 'DELETE'
                });
            } catch (error) {
                console.error('Delete error:', error);
            }
        }

        // Remove from array
        this.uploadedFiles.splice(index, 1);
        this.renderUploadedFiles();
        this.showToast(`Removed: ${fileName}`, 'info');
    }

    // Utilities
    updateCharCount() {
        const count = this.messageInput.value.length;
        this.charCount.textContent = `${count} / ${this.maxChars}`;
        this.charCount.style.color = count > this.maxChars ? 'var(--color-error)' : '';
    }

    autoResizeTextarea() {
        this.messageInput.style.height = 'auto';
        this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 200) + 'px';
    }

    async clearChat() {
        if (this.sessionId) {
            if (this.currentUser) {
                // Authenticated clear
                try {
                    await fetch(`${this.apiBaseUrl}/chats/${this.sessionId}`, { method: 'DELETE' });
                } catch (e) { console.error(e); }
            } else {
                // Guest clear
                try {
                    await fetch(`${this.apiBaseUrl}/chat/history?sessionId=${this.sessionId}`, {
                        method: 'DELETE'
                    });
                } catch (error) {
                    console.error('Clear history error:', error);
                }
                localStorage.removeItem('chatHistory');
            }
        }

        this.messages = [];
        this.sessionId = null;
        this.chatMessages.innerHTML = '';
        if (this.welcomeSection) {
            this.welcomeSection.style.display = 'flex';
            this.chatMessages.appendChild(this.welcomeSection);
        }

        // Refresh sidebar
        if (this.currentUser) {
            this.loadChatSessions();
        }

        this.showToast('Chat cleared', 'success');
    }

    // --- Auth Management ---
    async checkAuth() {
        try {
            const res = await fetch('/auth/status');
            const data = await res.json();

            if (data.isAuthenticated) {
                this.currentUser = data.user;
                this.updateUserProfile(data.user);
                this.loadChatSessions();
                this.setViewState('authenticated');
            } else {
                this.currentUser = null;
                this.updateUserProfile(null);
                this.setViewState('login');
            }
        } catch (e) {
            console.error('Auth check failed', e);
        }
    }

    toggleAuthModal(show = true) {
        if (show) {
            this.authModal.classList.add('active');
        } else {
            this.authModal.classList.remove('active');
        }
    }

    setViewState(state) {
        if (!this.appLayout) return;

        switch (state) {
            case 'authenticated':
            case 'guest':
                this.appLayout.style.display = 'flex';
                this.toggleAuthModal(false);
                break;
            case 'login':
                this.appLayout.style.display = 'none';
                this.toggleAuthModal(true);
                break;
        }
    }

    handleGuestAccess() {
        this.currentUser = null;
        this.updateUserProfile(null);
        this.chatHistoryBox.innerHTML = ''; // Clear sidebar
        this.sessionId = null;
        this.createNewChat();
        this.setViewState('guest');
        this.showToast('Guest Mode Enabled', 'info');
    }

    async handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);

        try {
            const data = Object.fromEntries(formData);
            const res = await fetch('/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();

            if (result.success) {
                this.currentUser = result.user;
                this.updateUserProfile(result.user);
                this.setViewState('authenticated');
                this.showToast('Logged in successfully', 'success');
                this.loadChatSessions();
            } else {
                this.showToast(result.error || 'Login failed', 'error');
            }
        } catch (e) {
            this.showToast('Login error', 'error');
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        const formData = new FormData(e.target);

        try {
            const data = Object.fromEntries(formData);
            const res = await fetch('/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();

            if (result.success) {
                this.currentUser = result.user;
                this.updateUserProfile(result.user);
                this.setViewState('authenticated');
                this.showToast('Account created!', 'success');
                this.loadChatSessions();
            } else {
                this.showToast(result.error || 'Registration failed', 'error');
            }
        } catch (e) {
            this.showToast('Registration error', 'error');
        }
    }

    async handleLogout() {
        console.log("Logging out...");
        this.setViewState('login'); // Optimistic update

        try {
            await fetch('/auth/logout');
            this.currentUser = null;
            this.updateUserProfile(null);
            this.chatHistoryBox.innerHTML = '';
            this.sessionId = null;
            this.showToast('Logged out', 'success');
            this.createNewChat();
        } catch (e) {
            console.error(e);
            // If logout fails, we already showed login screen, might need to revert if critical?
            // But usually just force logout UI is safer.
        }
    }

    updateUserProfile(user) {
        if (user) {
            this.userNameDisplay.textContent = user.name;
            this.userEmailDisplay.textContent = user.email;
            if (user.picture) {
                this.userAvatar.innerHTML = `<img src="${user.picture}" alt="${user.name}">`;
            } else {
                this.userAvatar.innerHTML = user.name.charAt(0).toUpperCase();
            }
            if (this.logoutBtn) this.logoutBtn.style.display = 'flex';
        } else {
            this.userNameDisplay.textContent = 'Guest User';
            this.userEmailDisplay.textContent = 'Login to save history';
            this.userAvatar.innerHTML = '<svg viewBox="0 0 24 24" fill="none" width="20" height="20" stroke="currentColor" stroke-width="2"><path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke-linecap="round" stroke-linejoin="round" /><circle cx="12" cy="7" r="4" stroke-linecap="round" stroke-linejoin="round" /></svg>';
            if (this.logoutBtn) this.logoutBtn.style.display = 'none';
        }
    }

    // --- Sidebar Session Management ---

    async loadChatSessions() {
        if (!this.currentUser) return;

        try {
            const res = await fetch(`${this.apiBaseUrl}/chats`);
            const sessions = await res.json();

            this.renderChatList(sessions);
        } catch (e) {
            console.error('Failed to load sessions', e);
        }
    }

    renderChatList(sessions) {
        this.chatHistoryBox.innerHTML = '';

        if (sessions.length === 0) {
            this.chatHistoryBox.innerHTML = '<div style="text-align:center; color:var(--color-text-tertiary); padding:1rem;">No history yet</div>';
            return;
        }

        sessions.forEach(session => {
            const el = document.createElement('div');
            el.className = `history-item ${this.sessionId === session.id ? 'active' : ''}`;
            el.dataset.id = session.id;

            // Create item content
            const contentDiv = document.createElement('div');
            contentDiv.style.flex = '1';
            contentDiv.style.display = 'flex';
            contentDiv.style.alignItems = 'center';
            contentDiv.style.gap = '0.75rem';
            contentDiv.style.overflow = 'hidden';

            contentDiv.innerHTML = `
                <div class="history-icon chat-icon">💬</div>
                <div class="history-title">${session.title || 'New Chat'}</div>
            `;

            // Delete Button
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-chat-btn';
            deleteBtn.title = 'Delete Chat';
            deleteBtn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" width="16" height="16" stroke="currentColor" stroke-width="2">
                    <path d="M3 6H5H21" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M19 6V19C19 20.1046 18.1046 21 17 21H7C5.89543 21 5 20.1046 5 19V21" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M8 6V4C8 2.89543 8.89543 2 10 2H14C15.1046 2 16 2.89543 16 4V6" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `;

            // Event Listeners
            el.addEventListener('click', () => this.loadSession(session.id));

            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent loading the session
                if (confirm('Are you sure you want to delete this chat?')) {
                    this.deleteSession(session.id);
                }
            });

            el.appendChild(contentDiv);
            el.appendChild(deleteBtn);
            this.chatHistoryBox.appendChild(el);
        });
    }

    async deleteSession(sessionId) {
        try {
            const res = await fetch(`${this.apiBaseUrl}/chats/${sessionId}`, { method: 'DELETE' });
            if (res.ok) {
                this.showToast('Chat deleted', 'success');
                if (this.sessionId === sessionId) {
                    this.createNewChat();
                }
                this.loadChatSessions();
            } else {
                this.showToast('Failed to delete chat', 'error');
            }
        } catch (e) {
            console.error(e);
            this.showToast('Error deleting chat', 'error');
        }
    }

    async createNewChat() {
        // Clear current view
        this.messages = [];
        this.sessionId = null;  // Will be assigned on first message
        this.chatMessages.innerHTML = '';
        if (this.welcomeSection) {
            this.welcomeSection.style.display = 'flex';
            this.chatMessages.appendChild(this.welcomeSection);
        }

        // Remove active class from sidebar
        document.querySelectorAll('.history-item').forEach(el => el.classList.remove('active'));
    }

    async loadSession(sessionId) {
        try {
            const res = await fetch(`${this.apiBaseUrl}/chats/${sessionId}`);
            const data = await res.json();

            if (data.messages) {
                this.sessionId = sessionId;
                this.messages = [];
                this.chatMessages.innerHTML = '';
                this.welcomeSection.style.display = 'none';

                // Set mode
                if (data.session.mode) {
                    this.currentMode = data.session.mode;
                    this.updateModeDisplay(data.session.mode);
                }

                data.messages.forEach(msg => {
                    this.addMessage(msg.role, msg.content, false); // false = don't double save
                });

                // Update active state in sidebar
                document.querySelectorAll('.history-item').forEach(el => {
                    el.classList.toggle('active', el.dataset.id === sessionId);
                });

                // Mobile: close sidebar if we had one
            }
        } catch (e) {
            console.error('Error loading session:', e);
            this.showToast('Failed to load chat', 'error');
        }
    }

    saveHistory() {
        // History is handled by backend for authenticated users.
        // Guest history is transient and not saved locally.
    }

    loadHistory() {
        // Helper to load local history is disabled as we prioritize backend or transient guest mode
    }


    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type]}</div>
            <span class="toast-message">${message}</span>
        `;

        this.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Initialize app
const app = new AIWorkforceAssistant();
