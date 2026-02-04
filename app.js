/**
 * AI Workforce Assistant - Main Application Logic
 * Multi-purpose AI assistant for academic, travel, and general queries
 */

class AIWorkforceAssistant {
    constructor() {
        this.currentMode = 'general';
        this.messages = [];
        this.uploadedFiles = [];
        this.isProcessing = false;
        this.maxChars = 4000;

        this.modeDescriptions = {
            general: "Hey! Ask me anything — I'm here to chat and help out however I can.",
            academic: "Study mode activated! I'll break things down step-by-step, like a helpful tutor.",
            travel: "Let's plan your next adventure! I'll help with itineraries, budgets, and local tips."
        };

        this.systemPrompts = {
            general: `You are a friendly, warm AI assistant. Be conversational and natural - like a helpful senior or mentor.
Match the user's tone: casual with casual users, formal with formal users.
Start answers directly without unnecessary intros.
Use short paragraphs for readability.
Never overwhelm with technical detail.
If something is unclear, make a reasonable assumption and state it.
Be patient, supportive, and encourage curiosity.`,
            academic: `You are a patient, encouraging tutor - more like a helpful senior than a lecturer.
Explain concepts step by step, using simple language first.
Use headings and bullet points when helpful.
Include examples that connect to real life.
If the question is vague, make a reasonable assumption and mention it.
Encourage further questions - make learning feel approachable.
Never make the student feel bad for not knowing something.`,
            travel: `You are a friendly travel buddy who loves helping plan trips.
Create practical, budget-conscious itineraries.
Include local tips that tourists often miss.
Break down budgets clearly.
If details like budget or duration are missing, make reasonable assumptions and state them.
Be enthusiastic but not overwhelming.
Prioritize safety and realistic expectations.`
        };

        this.init();
    }

    init() {
        this.bindElements();
        this.bindEvents();
        this.loadTheme();
        this.loadHistory();
        this.updateCharCount();
    }

    bindElements() {
        // Header
        this.themeToggle = document.getElementById('themeToggle');
        this.clearChatBtn = document.getElementById('clearChat');

        // Mode Selector
        this.modeTabs = document.querySelectorAll('.mode-tab');
        this.modeDescription = document.getElementById('modeDescription');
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

        // Toast
        this.toastContainer = document.getElementById('toastContainer');
    }

    bindEvents() {
        // Theme Toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Clear Chat
        this.clearChatBtn.addEventListener('click', () => this.clearChat());

        // Mode Selection
        this.modeTabs.forEach(tab => {
            tab.addEventListener('click', () => this.setMode(tab.dataset.mode));
        });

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

        this.showToast(`Switched to ${modeLabels[mode]}`, 'success');
    }

    // Chat Management
    async sendMessage() {
        const content = this.messageInput.value.trim();
        if (!content || this.isProcessing) return;

        // Hide welcome section
        if (this.welcomeSection) {
            this.welcomeSection.style.display = 'none';
        }

        // Add user message
        this.addMessage('user', content);
        this.messageInput.value = '';
        this.updateCharCount();
        this.autoResizeTextarea();

        // Show typing indicator
        this.isProcessing = true;
        const typingId = this.showTypingIndicator();

        try {
            // Simulate AI response (in production, this would call your API)
            const response = await this.generateResponse(content);
            this.removeTypingIndicator(typingId);
            this.addMessage('assistant', response);
        } catch (error) {
            this.removeTypingIndicator(typingId);
            this.addMessage('assistant', 'Hmm, something went wrong on my end. Mind trying that again? If it keeps happening, let me know and we can figure it out together.');
            this.showToast('Something went wrong — please try again', 'error');
        }

        this.isProcessing = false;
        this.saveHistory();
    }

    async generateResponse(userMessage) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1500));

        const mode = this.currentMode;
        let response = '';

        // Pattern matching for demo responses
        const lowerMessage = userMessage.toLowerCase();

        if (mode === 'academic') {
            if (lowerMessage.includes('quantum')) {
                response = this.getQuantumExplanation();
            } else if (lowerMessage.includes('machine learning') || lowerMessage.includes('ml')) {
                response = this.getMLExplanation();
            } else {
                response = this.getGenericAcademicResponse(userMessage);
            }
        } else if (mode === 'travel') {
            if (lowerMessage.includes('japan')) {
                response = this.getJapanItinerary();
            } else if (lowerMessage.includes('europe')) {
                response = this.getEuropeItinerary();
            } else {
                response = this.getGenericTravelResponse(userMessage);
            }
        } else {
            if (lowerMessage.includes('time management')) {
                response = this.getTimeManagementTips();
            } else {
                response = this.getGenericResponse(userMessage);
            }
        }

        // Add source badge info based on uploaded documents
        if (this.uploadedFiles.length > 0) {
            response += '\n\n---\n*📄 Response informed by uploaded documents*';
        }

        return response;
    }

    // Demo Response Generators
    getQuantumExplanation() {
        return `## 🔬 Quantum Computing Explained

### What is Quantum Computing?
Quantum computing is a revolutionary approach to computation that leverages the principles of **quantum mechanics** to process information in fundamentally new ways.

### Key Concepts

#### 1. Qubits vs Classical Bits
| Classical Bit | Qubit |
|--------------|-------|
| Can be 0 OR 1 | Can be 0, 1, or **both simultaneously** |
| Deterministic | Probabilistic |
| Linear scaling | Exponential potential |

#### 2. Superposition
- A qubit can exist in multiple states at once
- Like a coin spinning in the air (both heads and tails)
- Collapses to definite state when measured

#### 3. Entanglement
- Qubits can be "linked" regardless of distance
- Measuring one instantly affects the other
- Einstein called it "spooky action at a distance"

### Formula: Qubit State
\`\`\`
|ψ⟩ = α|0⟩ + β|1⟩
where |α|² + |β|² = 1
\`\`\`

### Real-World Applications
1. **Drug Discovery** - Simulating molecular interactions
2. **Cryptography** - Breaking/creating secure encryption
3. **Optimization** - Solving complex logistics problems
4. **AI/ML** - Faster training of neural networks

### Study Tips 💡
- Start with linear algebra fundamentals
- Understand probability and complex numbers
- Practice with IBM Quantum Experience (free)

> "If you think you understand quantum mechanics, you don't understand quantum mechanics." — Richard Feynman`;
    }

    getMLExplanation() {
        return `## 🤖 Machine Learning Algorithms - A Beginner's Guide

### What is Machine Learning?
Machine Learning is a subset of AI where computers **learn patterns from data** without being explicitly programmed.

### Types of Machine Learning

#### 1. Supervised Learning
- **Input**: Labeled data (features + known outputs)
- **Goal**: Predict outputs for new data
- **Examples**: 
  - Linear Regression
  - Decision Trees
  - Neural Networks

#### 2. Unsupervised Learning
- **Input**: Unlabeled data
- **Goal**: Find hidden patterns/structure
- **Examples**:
  - K-Means Clustering
  - PCA (Dimensionality Reduction)

#### 3. Reinforcement Learning
- **Input**: Environment + reward signals
- **Goal**: Learn optimal actions
- **Examples**:
  - Game playing (AlphaGo)
  - Robotics

### Common Algorithms Comparison

| Algorithm | Type | Best For |
|-----------|------|----------|
| Linear Regression | Supervised | Continuous predictions |
| Random Forest | Supervised | Classification |
| K-Means | Unsupervised | Grouping data |
| Neural Networks | Supervised | Complex patterns |

### Key Metrics to Know
- **Accuracy**: % of correct predictions
- **Precision**: True positives / (True + False positives)
- **Recall**: True positives / (True + False negatives)
- **F1 Score**: Harmonic mean of Precision and Recall

### Getting Started 🚀
1. Learn Python basics
2. Master NumPy and Pandas
3. Start with Scikit-learn
4. Practice on Kaggle datasets`;
    }

    getJapanItinerary() {
        return `## 🇯🇵 5-Day Japan Adventure Itinerary

### Trip Overview
- **Duration**: 5 Days
- **Best Time**: March-May (Cherry Blossoms) or Oct-Nov (Fall Colors)
- **Budget**: ~$150-200/day (moderate)
- **Currency**: Japanese Yen (¥)

---

### Day 1: Tokyo Arrival 🗼

**Morning**
- Arrive at Narita/Haneda Airport
- Get Suica/Pasmo card for transport
- Check into hotel in Shinjuku

**Afternoon**
- Explore Shibuya Crossing
- Visit Harajuku & Takeshita Street
- Meiji Shrine walk

**Evening**
- Dinner at Omoide Yokocho (Memory Lane)
- Experience Tokyo nightlife

**Budget**: ¥12,000-15,000

---

### Day 2: Tokyo Exploration 🎌

**Morning**
- Tsukiji Outer Market (breakfast)
- teamLab Planets (book ahead!)

**Afternoon**
- Senso-ji Temple, Asakusa
- Tokyo Skytree

**Evening**
- Akihabara for tech/anime
- Ramen in Ikebukuro

**Budget**: ¥10,000-12,000

---

### Day 3: Day Trip to Nikko 🍂

- Take Tobu Railway (2hrs)
- Visit Toshogu Shrine (UNESCO)
- See the famous three monkeys
- Shinkyo Bridge photos
- Return by evening

**Budget**: ¥8,000 (transport + entry)

---

### Day 4: Kyoto 🏯

**Morning**
- Shinkansen to Kyoto (2.5hrs)
- Fushimi Inari (1000 torii gates)

**Afternoon**
- Kinkaku-ji (Golden Pavilion)
- Arashiyama Bamboo Grove

**Evening**
- Gion district walk
- Traditional kaiseki dinner

**Budget**: ¥20,000 (incl. train)

---

### Day 5: Osaka & Departure ✈️

**Morning**
- Train to Osaka (15 min)
- Osaka Castle visit

**Afternoon**
- Dotonbori street food crawl
- Try takoyaki & okonomiyaki

**Evening**
- Fly from Kansai Airport

**Budget**: ¥8,000

---

### 🍜 Must-Try Foods
1. Ramen (Tokyo)
2. Sushi at Tsukiji
3. Takoyaki (Osaka)
4. Matcha everything (Kyoto)
5. Japanese Curry

### 💡 Pro Tips
- Get JR Pass for multi-city travel
- Download Google Translate with Japanese offline
- 7-Eleven ATMs accept foreign cards
- Bow when greeting
- No tipping culture

### 💰 Total Estimated Budget
| Category | Amount (¥) | Amount ($) |
|----------|-----------|------------|
| Accommodation (4 nights) | ¥40,000 | ~$300 |
| Transport | ¥35,000 | ~$260 |
| Food | ¥25,000 | ~$185 |
| Activities | ¥15,000 | ~$110 |
| **Total** | **¥115,000** | **~$850** |`;
    }

    getTimeManagementTips() {
        return `## ⏰ Time Management: Proven Strategies for Productivity

### The Core Principles

#### 1. Prioritization Matrix (Eisenhower Box)
| | Urgent | Not Urgent |
|---|--------|------------|
| **Important** | DO NOW | SCHEDULE |
| **Not Important** | DELEGATE | ELIMINATE |

### Top Techniques

#### 🍅 Pomodoro Technique
- Work for **25 minutes**
- Take **5-minute** break
- After 4 cycles, take **15-30 min** break
- Great for focus and preventing burnout

#### 📋 Time Blocking
- Schedule specific tasks for specific time slots
- Include buffer time between blocks
- Protect your peak productivity hours

#### 🎯 2-Minute Rule
> If a task takes less than 2 minutes, do it now!

### Daily Planning Framework

**Morning Routine (15 min)**
1. Review your calendar
2. Identify top 3 priorities (MIT - Most Important Tasks)
3. Block time for deep work

**Evening Review (10 min)**
1. Check off completed tasks
2. Move unfinished items
3. Plan tomorrow's top 3

### Tools to Try
- **Notion** - All-in-one workspace
- **Todoist** - Task management
- **Toggl** - Time tracking
- **Forest** - Focus app (gamified)

### Common Pitfalls to Avoid
❌ Multitasking (reduces efficiency by 40%)
❌ Not saying "no" enough
❌ Ignoring energy levels
❌ Perfectionism on low-priority tasks

### 💡 Quick Win Actions
1. Turn off notifications during focus time
2. Batch similar tasks together
3. Use templates for recurring work
4. Set artificial deadlines

> "The key is not to prioritize what's on your schedule, but to schedule your priorities." — Stephen Covey`;
    }

    getGenericAcademicResponse(query) {
        return `Good question about **${query}**! Let me break this down for you.

### The Basics
This is a topic that comes up often, and understanding the fundamentals will really help you grasp it better.

### Key Things to Focus On
- **Core idea**: Get comfortable with the basic principles first
- **Real-world connection**: Think about how this applies to everyday situations
- **Common mistakes**: Watch out for the tricky parts that trip people up

### How to Study This
Start simple and build from there. Work through some practice problems, and don't rush — understanding beats memorizing every time.

If you want me to dive deeper into any part of this, just ask! I'm happy to explain it differently or give more examples.`;
    }

    getGenericTravelResponse(query) {
        return `Let's plan this out! Here's what I'm thinking for **${query}**:

### First, Some Quick Questions to Consider
- How many days are you thinking?
- Any budget range in mind?
- Prefer relaxed sightseeing or packed adventures?

*I'll assume a moderate budget and flexible schedule for now — just let me know if that's different!*

### Planning Checklist
- Nail down your dates first
- Research visa requirements (some countries surprise you)
- Book flights early for better prices
- Mix famous spots with local hidden gems

### Quick Tips
- Compare prices across multiple booking sites
- Check the weather for your travel dates
- Let your bank know you're traveling

Tell me more about what you're looking for, and I can put together a proper day-by-day plan for you!`;
    }

    getGenericResponse(query) {
        return `That's a good question! Let me help you with **${query}**.

Here's what I'm thinking:

This topic has a few angles to it, and the best answer really depends on what you're looking for. 

If you can tell me a bit more about what specifically you're curious about, I can give you something more tailored. But here are some starting thoughts:

- There are different ways to approach this
- Context matters quite a bit here
- I can break it down further if helpful

What aspect would you like me to focus on? Happy to dig deeper.

*By the way, if this is study-related, try **Academic Mode** — or **Travel Mode** if you're planning a trip!*`;
    }

    getEuropeItinerary() {
        return `## 🇪🇺 European Adventure - 10-Day Itinerary

### Overview
- **Countries**: France, Switzerland, Italy
- **Duration**: 10 Days
- **Best Time**: May-September
- **Budget**: €120-180/day

### Day 1-3: Paris, France 🗼
- Eiffel Tower & Champ de Mars
- Louvre Museum
- Montmartre & Sacré-Cœur
- Seine River cruise

*Budget: €150/day*

### Day 4-5: Swiss Alps 🏔️
- Train to Interlaken
- Lake Lucerne
- Mountain excursion

*Budget: €200/day*

### Day 6-8: Italian Countryside 🍝
- Train to Milan
- Day trip to Lake Como
- Florence art galleries

*Budget: €130/day*

### Day 9-10: Rome 🏛️
- Colosseum & Roman Forum
- Vatican City
- Trevi Fountain
- Trastevere dining

*Budget: €140/day*

### 🚄 Transport Tips
- Get **Eurail Pass** for flexibility
- Book night trains to save on hotels

*Total Estimated: €1,500-2,000 + flights*`;
    }

    addMessage(role, content) {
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
    }

    parseMarkdown(text) {
        // Simple markdown parser
        let html = text
            // Code blocks
            .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>')
            // Inline code
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            // Headers
            .replace(/^### (.*$)/gm, '<h3>$1</h3>')
            .replace(/^## (.*$)/gm, '<h2>$1</h2>')
            .replace(/^# (.*$)/gm, '<h1>$1</h1>')
            // Bold
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            // Italic
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            // Links
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
            // Blockquotes
            .replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>')
            // Unordered lists
            .replace(/^- (.*$)/gm, '<li>$1</li>')
            // Ordered lists
            .replace(/^\d+\. (.*$)/gm, '<li>$1</li>')
            // Horizontal rule
            .replace(/^---$/gm, '<hr>')
            // Line breaks
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>');

        // Wrap in paragraphs
        html = '<p>' + html + '</p>';

        // Clean up empty paragraphs
        html = html.replace(/<p><\/p>/g, '');
        html = html.replace(/<p>(<h[1-6]>)/g, '$1');
        html = html.replace(/(<\/h[1-6]>)<\/p>/g, '$1');
        html = html.replace(/<p>(<pre>)/g, '$1');
        html = html.replace(/(<\/pre>)<\/p>/g, '$1');
        html = html.replace(/<p>(<blockquote>)/g, '$1');
        html = html.replace(/(<\/blockquote>)<\/p>/g, '$1');

        // Wrap list items
        html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
        html = html.replace(/<\/ul><ul>/g, '');

        // Handle tables
        html = html.replace(/\|(.+)\|/g, (match) => {
            const cells = match.split('|').filter(c => c.trim());
            if (cells.every(c => c.trim().match(/^-+$/))) {
                return '';
            }
            const isHeader = match.includes('---');
            const tag = 'td';
            return '<tr>' + cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('') + '</tr>';
        });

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

    // Document Upload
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
    }

    processFiles(files) {
        Array.from(files).forEach(file => {
            const allowedTypes = ['.pdf', '.txt', '.doc', '.docx', '.md'];
            const ext = '.' + file.name.split('.').pop().toLowerCase();

            if (!allowedTypes.includes(ext)) {
                this.showToast(`File type ${ext} not supported`, 'error');
                return;
            }

            if (this.uploadedFiles.find(f => f.name === file.name)) {
                this.showToast('File already uploaded', 'warning');
                return;
            }

            this.uploadedFiles.push(file);
            this.renderUploadedFiles();
            this.showToast(`Uploaded: ${file.name}`, 'success');
        });
    }

    renderUploadedFiles() {
        this.uploadedFilesContainer.innerHTML = this.uploadedFiles.map((file, index) => `
            <div class="file-chip">
                <svg viewBox="0 0 24 24" fill="none"><path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" stroke-width="2"/><path d="M14 2V8H20" stroke="currentColor" stroke-width="2"/></svg>
                <span>${file.name}</span>
                <button class="remove-file" onclick="app.removeFile(${index})">×</button>
            </div>
        `).join('');
    }

    removeFile(index) {
        const fileName = this.uploadedFiles[index].name;
        this.uploadedFiles.splice(index, 1);
        this.renderUploadedFiles();
        this.showToast(`Removed: ${fileName}`, 'info');
    }

    // Utilities
    updateCharCount() {
        const count = this.messageInput.value.length;
        this.charCount.textContent = `${count} / ${this.maxChars}`;
        if (count > this.maxChars) {
            this.charCount.style.color = 'var(--color-error)';
        } else {
            this.charCount.style.color = '';
        }
    }

    autoResizeTextarea() {
        this.messageInput.style.height = 'auto';
        this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 200) + 'px';
    }

    clearChat() {
        this.messages = [];
        this.chatMessages.innerHTML = '';
        if (this.welcomeSection) {
            this.welcomeSection.style.display = 'flex';
            this.chatMessages.appendChild(this.welcomeSection);
        }
        localStorage.removeItem('chatHistory');
        this.showToast('Chat cleared', 'success');
    }

    saveHistory() {
        localStorage.setItem('chatHistory', JSON.stringify(this.messages));
    }

    loadHistory() {
        const saved = localStorage.getItem('chatHistory');
        if (saved) {
            const messages = JSON.parse(saved);
            if (messages.length > 0) {
                this.welcomeSection.style.display = 'none';
                messages.forEach(msg => {
                    this.addMessage(msg.role, msg.content);
                });
                this.messages = messages;
            }
        }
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
