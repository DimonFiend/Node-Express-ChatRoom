const { Session } = require("../models/Sessions");
const { User } = require("../models/newUser");
const msgController = require("../controllers/msgController");

/**
 * Middleware that checks if the user has a login session token
 * @param req
 * @param res
 * @param next
 * @returns {Promise<*>}
 */
async function validateSession(req, res, next) {
    const sessionToken = req.cookies["sessionToken"];

    if (!sessionToken) {
        // No session token in cookies
        return res.redirect("/login");
    }

    try {
        const session = await Session.findOne({
            where: { token: sessionToken },
            include: User,
        });

        // Session does not exist or is expired
        if (!session || new Date() > session.expiresAt) {
            return res.redirect("/login");
        }

        // Attach user data to the req
        req.user = session.User;
        next();

    } catch (error) {
        res.render('error', {message: error.message,
            error: req.app.get('env') === 'development' ? error : {},
            ErrStatus: error.status || 500,});
    }
}

/**
 * Removes a session
 * @param req
 * @param res
 * @param next
 * @returns {Promise<*>}
 */
async function removeSession(req, res, next) {
    const sessionToken = req.cookies["sessionToken"];

    if (!sessionToken) {
        return res.redirect("/login");
    }

    try {
        await Session.destroy({
            where: {token: sessionToken},
            individualHooks: true,
            hooks: true,
            res, });
        msgController.updateTime();
        next();
    }

    catch (error) {
        res.render('error', {message: error.message,
            error: req.app.get('env') === 'development' ? error : {},
            ErrStatus: error.status || 500,});
    }
}

/**
 * sends the req a list of connected usernames
 * @param req
 * @param res
 * @returns {Promise<*>}
 */
async function connectedUsers(req, res) {
    try {
        const currentUsers = await Session.findAll({
            include: {model: User,
                attributes: ['firstName'],}
        })

        const userFirstNames = currentUsers.map(session => session.User.firstName);
        msgController.updateTime();
        return res.json(userFirstNames);
    }

    catch (error) {
        res.render('error', {message: error.message,
            error: req.app.get('env') === 'development' ? error : {},
            ErrStatus: error.status || 500,});
    }
}

module.exports = {validateSession,
                  removeSession,
                  connectedUsers,};