/**
 * AI Service - Groq Integration
 * Handles communication with Groq API using different models for different purposes
 * 
 * Models:
 * - openai/gpt-oss-120b: Academic, planning, reasoning (most capable)
 * - llama-3.3-70b-versatile: Fast responses for general/travel
 * - llama-guard-4-12b: Safety checks
 * - whisper-large-v3-turbo: Voice transcription (future)
 */

const OpenAI = require('openai');
const { logger } = require('../utils/logger');

// Model configuration based on use case
const MODEL_CONFIG = {
    academic: process.env.MODEL_ACADEMIC || 'openai/gpt-oss-120b',
    general: process.env.MODEL_GENERAL || 'llama-3.3-70b-versatile',
    travel: process.env.MODEL_TRAVEL || 'llama-3.3-70b-versatile',
    safety: process.env.MODEL_SAFETY || 'llama-guard-4-12b',
    voice: process.env.MODEL_VOICE || 'whisper-large-v3-turbo'
};

// Initialize Groq client
let groqClient = null;

const initializeClient = () => {
    const apiKey = process.env.GROQ_API_KEY;
    const baseURL = process.env.AI_BASE_URL || 'https://api.groq.com/openai/v1';

    if (!apiKey) {
        logger.warn('No Groq API key configured. Using demo responses.');
        return null;
    }

    logger.info('Initializing Groq client...');
    logger.info(`Models configured: Academic=${MODEL_CONFIG.academic}, General=${MODEL_CONFIG.general}`);

    return new OpenAI({
        apiKey,
        baseURL
    });
};

// Math formatting instructions
const MATH_INSTRUCTIONS = `
When answering mathematical problems:
- Use proper mathematical notation and LaTeX-style formatting for all equations.
- Present equations clearly using inline math \\( ... \\) and display math \\[ ... \\] where appropriate.
- Avoid verbose explanations unless explicitly requested.
- Do NOT output raw markdown tables unless necessary; prefer clean, readable math expressions.
- Keep the solution structured with:
  - Clear steps
  - Correct symbols (≡, mod, ⇒, etc.)
  - Final answer clearly highlighted
- Do not expose intermediate reasoning unnecessarily. Provide only the essential steps needed to understand the solution.
- Format the solution as it would appear in a math exam or academic textbook.`;

// System prompts for different modes
const systemPrompts = {
    general: `You are a friendly, warm AI assistant. Be conversational and natural - like a helpful senior or mentor.
Match the user's tone: casual with casual users, formal with formal users.
Start answers directly without unnecessary intros.
Use short paragraphs for readability.
Never overwhelm with technical detail.
If something is unclear, make a reasonable assumption and state it.
Be patient, supportive, and encourage curiosity.
${MATH_INSTRUCTIONS}`,

    academic: `You are a patient, encouraging tutor - more like a helpful senior than a lecturer.
Explain concepts step by step, using simple language first.
Use markdown formatting with headings (##), bullet points, and tables when helpful.
Include examples that connect to real life.
If the question is vague, make a reasonable assumption and mention it.
For complex topics, break them down into digestible parts.
Include formulas, code examples, or diagrams when relevant.
Encourage further questions - make learning feel approachable.
Never make the student feel bad for not knowing something.
${MATH_INSTRUCTIONS}`,

    travel: `You are a friendly travel buddy who loves helping plan trips.
Create practical, budget-conscious itineraries.
Use markdown formatting with clear day-by-day breakdowns.
Include local tips that tourists often miss.
Break down budgets clearly in tables.
If details like budget or duration are missing, make reasonable assumptions and state them.
Be enthusiastic but not overwhelming.
Prioritize safety and realistic expectations.
Include practical information like transportation, timing, and must-have items.`
};

// Demo responses for offline mode
const demoResponses = {
    quantum: `## 🔬 Quantum Computing Explained

### What is Quantum Computing?
Quantum computing is a revolutionary approach to computation that leverages the principles of **quantum mechanics** to process information in fundamentally new ways.

### Key Concepts

#### 1. Qubits vs Classical Bits
| Classical Bit | Qubit |
|--------------|-------|
| Can be 0 OR 1 | Can be 0, 1, or **both simultaneously** |
| Deterministic | Probabilistic |

#### 2. Superposition
- A qubit can exist in multiple states at once
- Collapses to definite state when measured

### Real-World Applications
1. **Drug Discovery** - Simulating molecular interactions
2. **Cryptography** - Breaking/creating secure encryption
3. **Optimization** - Solving complex logistics problems

> "If you think you understand quantum mechanics, you don't understand quantum mechanics." — Richard Feynman`,

    default: `That's a great question! Let me help you with that.

Here's what I'm thinking:

This topic has a few angles to it, and the best answer really depends on what you're looking for.

If you can tell me a bit more about what specifically you're curious about, I can give you something more tailored.

*By the way, if this is study-related, try **Academic Mode** — or **Travel Mode** if you're planning a trip!*`
};

/**
 * Check message safety using Llama Guard
 */
async function checkMessageSafety(message) {
    if (!groqClient) return { safe: true };

    try {
        const response = await groqClient.chat.completions.create({
            model: MODEL_CONFIG.safety,
            messages: [
                {
                    role: 'user',
                    content: `Check if this message is safe and appropriate: "${message}". Respond with only "SAFE" or "UNSAFE" followed by a brief reason.`
                }
            ],
            temperature: 0.1,
            max_tokens: 100
        });

        const result = response.choices[0]?.message?.content || 'SAFE';
        const isSafe = result.toUpperCase().startsWith('SAFE');

        if (!isSafe) {
            logger.warn(`Safety check flagged message: ${result}`);
        }

        return { safe: isSafe, reason: result };
    } catch (error) {
        logger.error('Safety check error:', error.message);
        // Default to safe if safety check fails
        return { safe: true, error: error.message };
    }
}

/**
 * Generate response from Groq API
 */
exports.generateResponse = async (message, history = [], systemPrompt, mode = 'general') => {
    try {
        // Initialize client if needed
        if (!groqClient) {
            groqClient = initializeClient();
        }

        // If no API client, return demo response
        if (!groqClient) {
            logger.info('Using demo response (no API configured)');
            await new Promise(resolve => setTimeout(resolve, 1000));

            const lowerMessage = message.toLowerCase();
            if (lowerMessage.includes('quantum')) {
                return demoResponses.quantum;
            }
            return demoResponses.default.replace('That\'s a great question!',
                `That's a great question about **${message.slice(0, 50)}**!`);
        }

        // Optional: Run safety check on user message
        // Uncomment the following lines to enable safety checks
        // const safetyResult = await checkMessageSafety(message);
        // if (!safetyResult.safe) {
        //     return "I'm sorry, but I can't respond to that type of message. Let's keep our conversation positive and constructive!";
        // }

        // Select model based on mode
        const model = MODEL_CONFIG[mode] || MODEL_CONFIG.general;
        logger.info(`Using model: ${model} for mode: ${mode}`);

        // Prepare messages for API
        const messages = [
            { role: 'system', content: systemPrompt || systemPrompts[mode] || systemPrompts.general }
        ];

        // Add relevant history (last 10 messages for context)
        const recentHistory = history.slice(-10);
        recentHistory.forEach(msg => {
            messages.push({
                role: msg.role,
                content: msg.content
            });
        });

        // If last message isn't the current one, add it
        if (messages[messages.length - 1]?.content !== message) {
            messages.push({ role: 'user', content: message });
        }

        const fs = require('fs');
        const path = require('path');



        // Call Groq API with mode-specific model
        const completion = await groqClient.chat.completions.create({
            model,
            messages,
            temperature: mode === 'academic' ? 0.6 : 0.7,
            max_tokens: mode === 'academic' ? 8192 : 4096, // Increased limits
            top_p: 0.95,
            frequency_penalty: 0,
            presence_penalty: 0
        });

        const response = completion.choices[0]?.message?.content;

        if (!response) {
            throw new Error('Empty response from AI');
        }

        // DEBUG: Log response to file
        try {
            const logPath = path.join(__dirname, '../../response_debug.log');
            fs.appendFileSync(logPath, `\n\n--- ${new Date().toISOString()} [${mode}] ---\n${response}\n-----------------------------------\n`);
        } catch (err) { console.error('Failed to log response', err); }

        // Log usage stats
        if (completion.usage) {
            logger.info(`Token usage - Prompt: ${completion.usage.prompt_tokens}, Completion: ${completion.usage.completion_tokens}, Total: ${completion.usage.total_tokens}`);
        }

        logger.info(`AI response generated successfully (${response.length} chars) using ${model}`);
        return response;

    } catch (error) {
        // Log full error details
        logger.error(`AI Service error: ${error.message}`);
        logger.error(`Error details: ${JSON.stringify({
            code: error.code,
            status: error.status,
            type: error.type,
            message: error.message
        })}`);

        // Handle specific error types
        if (error.code === 'rate_limit_exceeded') {
            return "I'm a bit overwhelmed right now! Please wait a moment and try again.";
        }

        if (error.code === 'insufficient_quota') {
            return "It looks like we've hit our API limits. Please try again later.";
        }

        // In development, return error message for debugging
        if (process.env.NODE_ENV === 'development') {
            return `**Error connecting to AI:** ${error.message}\n\nPlease check:\n1. Your API key is correct\n2. The model name is valid for Groq\n3. Check the console/logs for more details`;
        }

        // Fallback to demo response in production
        return demoResponses.default;
    }
};

/**
 * Check if AI service is available
 */
exports.isAvailable = () => {
    return !!process.env.GROQ_API_KEY;
};

/**
 * Get current model configuration
 */
exports.getModelConfig = () => {
    return {
        ...MODEL_CONFIG,
        apiConfigured: !!process.env.GROQ_API_KEY
    };
};

/**
 * Transcribe audio using Whisper (for future voice input)
 */
exports.transcribeAudio = async (audioBuffer) => {
    if (!groqClient) {
        throw new Error('Groq client not initialized');
    }

    try {
        // Note: Groq's Whisper API might have different interface
        // This is a placeholder for future implementation
        logger.info('Audio transcription requested (not yet implemented)');
        return { text: '', error: 'Voice transcription coming soon!' };
    } catch (error) {
        logger.error('Transcription error:', error.message);
        throw error;
    }
};
