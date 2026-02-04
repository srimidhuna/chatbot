const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcrypt');
const { getDb } = require('./database');
const { logger } = require('../utils/logger');

module.exports = function (passport) {
    // Serialize user for session
    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    // Deserialize user from session
    passport.deserializeUser(async (id, done) => {
        try {
            const db = getDb();
            const user = await db.get('SELECT * FROM users WHERE id = ?', [id]);
            done(null, user);
        } catch (error) {
            done(error, null);
        }
    });

    // Local Strategy (Email/Password)
    passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
        try {
            const db = getDb();
            const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);

            if (!user) {
                return done(null, false, { message: 'Email not registered' });
            }

            if (!user.password) {
                return done(null, false, { message: 'Please login with Google' });
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (isMatch) {
                return done(null, user);
            } else {
                return done(null, false, { message: 'Incorrect password' });
            }
        } catch (error) {
            return done(error);
        }
    }));

    // Google Strategy
    if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
        passport.use(new GoogleStrategy({
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: "/auth/google/callback"
        }, async (accessToken, refreshToken, profile, done) => {
            try {
                const db = getDb();
                // Check if user exists
                let user = await db.get('SELECT * FROM users WHERE google_id = ?', [profile.id]);

                if (user) {
                    return done(null, user);
                }

                // Check if email exists (link account)
                const email = profile.emails[0].value;
                user = await db.get('SELECT * FROM users WHERE email = ?', [email]);

                if (user) {
                    // Update user with google id
                    await db.run('UPDATE users SET google_id = ?, picture = ? WHERE id = ?',
                        [profile.id, profile.photos[0].value, user.id]);
                    return done(null, user);
                }

                // Create new user
                const result = await db.run(
                    'INSERT INTO users (name, email, google_id, picture) VALUES (?, ?, ?, ?)',
                    [profile.displayName, email, profile.id, profile.photos[0].value]
                );

                user = await db.get('SELECT * FROM users WHERE id = ?', [result.lastID]);
                done(null, user);

            } catch (error) {
                logger.error('Google Auth Error:', error);
                done(error, null);
            }
        }));
    } else {
        logger.warn('Google Auth configured skipped: Missing CLIENT_ID or CLIENT_SECRET');
    }
};
