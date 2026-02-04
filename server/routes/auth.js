const express = require('express');
const passport = require('passport');
const bcrypt = require('bcrypt');
const { getDb } = require('../config/database');
const router = express.Router();

// Register User
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const db = getDb();

        // Check if user exists
        const existingUser = await db.get('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const result = await db.run(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword]
        );

        const user = await db.get('SELECT * FROM users WHERE id = ?', [result.lastID]);

        // Auto login after register
        req.login(user, (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, user: { id: user.id, name: user.name, email: user.email } });
        });

    } catch (error) {
        res.status(500).json({ error: 'Server error during registration' });
    }
});

// Login User
router.post('/login', (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
        if (err) return next(err);
        if (!user) return res.status(400).json({ error: info.message });

        req.login(user, (err) => {
            if (err) return next(err);

            // Allow session to persist (single sign-on effect)
            if (req.body.remember) {
                req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
            } else {
                req.session.cookie.expires = false;
            }

            res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, picture: user.picture } });
        });
    })(req, res, next);
});

// Google Auth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback',
    passport.authenticate('google', { failureRedirect: '/' }),
    (req, res) => {
        // Successful authentication
        res.redirect('/');
    }
);

// Logout
router.get('/logout', (req, res) => {
    req.logout((err) => {
        if (err) { return res.status(500).json({ error: 'Logout failed' }); }
        res.redirect('/');
    });
});

// Check Auth Status
router.get('/status', (req, res) => {
    if (req.isAuthenticated()) {
        res.json({ isAuthenticated: true, user: req.user });
    } else {
        res.json({ isAuthenticated: false });
    }
});

module.exports = router;
