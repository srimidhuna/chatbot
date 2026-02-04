const express = require('express');
const router = express.Router();
const historyController = require('../controllers/historyController');

// Middleware to ensure user is logged in
const ensureAuth = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    res.status(401).json({ error: 'Please login to access chat history' });
};

router.use(ensureAuth);

router.post('/', historyController.createSession);
router.get('/', historyController.getSessions);
router.get('/:sessionId', historyController.getSessionMessages);
router.delete('/:sessionId', historyController.deleteSession);

module.exports = router;
