/**
 * API Routes
 * Handles all /api/* endpoints
 */

const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const uploadController = require('../controllers/uploadController');
const upload = require('../middleware/upload');

// Chat endpoints
router.post('/chat', chatController.sendMessage);
router.get('/chat/history', chatController.getHistory);
router.delete('/chat/history', chatController.clearHistory);

// Document upload endpoints
router.post('/upload', upload.array('files', 5), uploadController.uploadFiles);
router.get('/uploads', uploadController.listFiles);
router.delete('/uploads/:fileId', uploadController.deleteFile);

// Mode information with model mapping
router.get('/modes', (req, res) => {
    const aiService = require('../services/aiService');
    const modelConfig = aiService.getModelConfig();

    res.json({
        modes: [
            {
                id: 'general',
                name: 'General Assistant',
                description: "Hey! Ask me anything — I'm here to chat and help out however I can.",
                color: '#6366f1',
                model: modelConfig.general,
                features: ['Fast responses', 'Casual conversation', 'Quick help']
            },
            {
                id: 'academic',
                name: 'Academic Tutor',
                description: "Study mode activated! I'll break things down step-by-step, like a helpful tutor.",
                color: '#10b981',
                model: modelConfig.academic,
                features: ['Deep reasoning', 'Step-by-step explanations', 'Complex problem solving']
            },
            {
                id: 'travel',
                name: 'Travel Planner',
                description: "Let's plan your next adventure! I'll help with itineraries, budgets, and local tips.",
                color: '#f59e0b',
                model: modelConfig.travel,
                features: ['Itinerary planning', 'Budget calculations', 'Local tips']
            }
        ],
        apiConfigured: modelConfig.apiConfigured
    });
});

// Get current AI configuration
router.get('/config', (req, res) => {
    const aiService = require('../services/aiService');
    const modelConfig = aiService.getModelConfig();

    res.json({
        provider: 'Groq',
        models: {
            academic: {
                model: modelConfig.academic,
                description: 'Best for academics, planning, and reasoning'
            },
            general: {
                model: modelConfig.general,
                description: 'Fast responses for general queries'
            },
            travel: {
                model: modelConfig.travel,
                description: 'Quick itinerary and travel planning'
            },
            safety: {
                model: modelConfig.safety,
                description: 'Content safety moderation'
            },
            voice: {
                model: modelConfig.voice,
                description: 'Voice transcription (coming soon)'
            }
        },
        apiConfigured: modelConfig.apiConfigured
    });
});

// API info
router.get('/', (req, res) => {
    res.json({
        name: 'AI Workforce Assistant API',
        version: '1.0.0',
        endpoints: {
            chat: {
                'POST /api/chat': 'Send a message to the AI',
                'GET /api/chat/history': 'Get chat history',
                'DELETE /api/chat/history': 'Clear chat history'
            },
            upload: {
                'POST /api/upload': 'Upload documents',
                'GET /api/uploads': 'List uploaded files',
                'DELETE /api/uploads/:fileId': 'Delete a file'
            },
            info: {
                'GET /api/modes': 'Get available assistant modes',
                'GET /health': 'Health check endpoint'
            }
        }
    });
});

module.exports = router;
