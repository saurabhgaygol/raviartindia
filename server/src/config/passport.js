const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const db = require('./db');
require('dotenv').config();

// Google keys abhi set nahi hain to strategy register hi nahi karte — server bina crash hue chal jaata hai.
// Jab .env me GOOGLE_CLIENT_ID/SECRET daalo ge, Google login route automatically kaam karne lagega.
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(
        new GoogleStrategy(
            {
                clientID: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                callbackURL: process.env.GOOGLE_CALLBACK_URL,
            },
            async (accessToken, refreshToken, profile, done) => {
                try {
                    const email = profile.emails?.[0]?.value;
                    const name = profile.displayName || 'Customer';
                    const avatar = profile.photos?.[0]?.value || null;
                    const googleId = profile.id;

                    let [rows] = await db.query('SELECT * FROM users WHERE google_id = ? OR email = ? LIMIT 1', [
                        googleId,
                        email,
                    ]);

                    let user = rows[0];

                    if (!user) {
                        const [result] = await db.query(
                            'INSERT INTO users (name, email, google_id, avatar_url, role) VALUES (?, ?, ?, ?, "customer")',
                            [name, email, googleId, avatar],
                        );
                        user = { id: result.insertId, name, email, role: 'customer' };
                    } else if (!user.google_id) {
                        await db.query('UPDATE users SET google_id = ?, avatar_url = ? WHERE id = ?', [
                            googleId,
                            avatar,
                            user.id,
                        ]);
                    }

                    return done(null, user);
                } catch (err) {
                    return done(err, null);
                }
            },
        ),
    );
} else {
    console.warn('[auth] GOOGLE_CLIENT_ID/SECRET not set — Google login is disabled until you add them to .env');
}

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

module.exports = passport;