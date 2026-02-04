const { getDb } = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { logger } = require('../utils/logger');

// Create a new chat session
exports.createSession = async (req, res) => {
    try {
        const userId = req.user ? req.user.id : null;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const { title, mode } = req.body;
        const sessionId = uuidv4();
        const db = getDb();

        await db.run(
            'INSERT INTO chat_sessions (id, user_id, title, mode) VALUES (?, ?, ?, ?)',
            [sessionId, userId, title || 'New Chat', mode || 'general']
        );

        res.json({ id: sessionId, title, mode });
    } catch (error) {
        logger.error('Error creating session:', error);
        res.status(500).json({ error: 'Failed to create session' });
    }
};

// Get all sessions for a user
exports.getSessions = async (req, res) => {
    try {
        const userId = req.user ? req.user.id : null;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const db = getDb();
        const sessions = await db.all(
            'SELECT * FROM chat_sessions WHERE user_id = ? ORDER BY updated_at DESC',
            [userId]
        );

        res.json(sessions);
    } catch (error) {
        logger.error('Error fetching sessions:', error);
        res.status(500).json({ error: 'Failed to fetch sessions' });
    }
};

// Get messages for a session
exports.getSessionMessages = async (req, res) => {
    try {
        const userId = req.user ? req.user.id : null;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const { sessionId } = req.params;
        const db = getDb();

        // Verify ownership
        const session = await db.get(
            'SELECT * FROM chat_sessions WHERE id = ? AND user_id = ?',
            [sessionId, userId]
        );

        if (!session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        const messages = await db.all(
            'SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC',
            [sessionId]
        );

        // Attach attached documents if needed (omitted for brevity, can be added later)

        res.json({ session, messages });
    } catch (error) {
        logger.error('Error fetching messages:', error);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
};

// Delete a session
exports.deleteSession = async (req, res) => {
    try {
        const userId = req.user ? req.user.id : null;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const { sessionId } = req.params;
        const db = getDb();

        await db.run(
            'DELETE FROM chat_sessions WHERE id = ? AND user_id = ?',
            [sessionId, userId]
        );

        res.json({ success: true });
    } catch (error) {
        logger.error('Error deleting session:', error);
        res.status(500).json({ error: 'Failed to delete session' });
    }
};
