const User = require("../models/newUser").User;
const { Session } = require("../models/Sessions");
const crypto = require("crypto");
const bcrypt = require("bcrypt");

const sessionTime = 60 * 60 * 1000; // 1 hour

/**
 *
 * Receives an email and a password and checks if such user exists.
 * Creates a session token for him, or returns the login page with an error
 * @param req
 * @param res
 * @returns {Promise<void>}
 */
exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({where: {email: email.trim()}});
        if (user) {
            const isPasswordValid = await bcrypt.compare(password.trim(), user.password);

            if (isPasswordValid) {
                const token = crypto.randomBytes(64).toString("hex");
                const expiresAt = new Date(Date.now() + sessionTime);
                await Session.destroy({where: {user_id: user.id}});

                // create a session for the logged-in user
                await Session.create({
                    token,
                    expiresAt,
                    user_id: user.id,
                });

                res.cookie("sessionToken", token, {
                    httpOnly: true,
                    maxAge: sessionTime,
                });

                res.redirect('/chat');
                return;
            }

            res.render('login', { title: 'FreshChat Login', loginError: "Username or password are incorrect"});
        }

        res.render('login', { title: 'FreshChat Login', loginError: "Username or password are incorrect"});

    } catch (error) {
        res.render('error', {message: error.message,
            error: req.app.get('env') === 'development' ? error : {},
            ErrStatus: error.status || 500,});
    }
}