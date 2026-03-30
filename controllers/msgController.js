const message = require('../models/UsersMessages').Message;
const {User} = require("../models/newUser");
const { Op } = require("sequelize");

let lastUpdate = new Date(); // last date the server database got updated at

/**
 * Updates the database with a new user message
 * @param req
 * @param res
 * @returns {Promise<void>}
 */
exports.newMessage = async (req, res) => {
    try {
        await message.create({
            content: req.body.message,
            user_id: req.user.dataValues.id,
        });
        lastUpdate = new Date();

    } catch (error) {
        res.render('error', {message: error.message,
            error: req.app.get('env') === 'development' ? error : {},
            ErrStatus: error.status || 500,});
    }
}

/**
 * returns the chat history from database.
 * @param req
 * @param res
 * @returns {Promise<*>}
 */
exports.getMessageHistory = async (req, res) => {
    try {
        // User content is up to date.
        if (new Date(req.body.last_update) >= lastUpdate ) {
            return res.status(304).send({});
        }

        const messages = await message.findAll({
            attributes: ['content', 'sentAt','id', 'user_id'],
            include: [
                {
                    model: User,
                    attributes: ['firstName', 'email'],
                },
            ],
            order: [['sentAt', 'ASC']],
        });

        const response = {
            currentDate: lastUpdate,
            messages: messages.map((msg) => ({
                msg: msg.content,
                user: msg.User.firstName,
                date: msg.sentAt,
                mail: msg.User.email,
                id: req.user.dataValues.id === msg.user_id ? msg.id : "",
            }))
        };

        res.status(200).json(response);

    } catch (error) {
        res.render('error', {message: error.message,
            error: req.app.get('env') === 'development' ? error : {},
            ErrStatus: error.status || 500,});
    }
}

/**
 * deletes a message by ID. (soft delete).
 * @param req
 * @param res
 * @returns {Promise<*>}
 */
exports.deleteMsg = async (req ,res) => {
    try{
        const msgId = parseInt(req.params.id);
        const m = await message.findOne({where: {id: msgId }});

        if (!m || req.user.id !== m.user_id) {
            return res.status(403).json({error: "does not have access rights to this content"});
        }

        await message.destroy({where: {id: msgId }})
        lastUpdate = new Date();
        res.status(204).send();
    }

    catch(error) {
        res.render('error', {message: error.message,
            error: {},
            ErrStatus: error.status || 500,});
    }
};

/**
 * Edits a user message with new content.
 * @param req
 * @param res
 * @returns {Promise<*>}
 */
exports.editMsg = async (req, res) => {
    const id = parseInt(req.params.id);
    const msg = req.body.message;

    try {
        const m = await message.findOne({where: {id}});

        if (req.user.id !== m.user_id) {
            return res.status(403).json({error: "does not have access rights to this content"});
        }

        if (!m) {
            return res.status(404).json({error: "message not found"});
        }

        await m.update({content: msg});
        lastUpdate = new Date();
        res.json({ success: true, message: 'Message updated successfully'});

    } catch(error) {
        res.render('error', {message: error.message,
            error: req.app.get('env') === 'development' ? error : {},
            ErrStatus: error.status || 500,});
    }
};

/**
 * Search for a message
 * @param req
 * @param res
 * @returns {Promise<*>}
 */
exports.searchMessage = async (req, res) => {
    try {
        const { query } = req.query;
        if (!query) {
            return res.status(400).json({ message: "Search query is required." });
        }

        const messages = await message.findAll({
            attributes: ['content', 'sentAt','id', 'user_id'],
            include: [
                {
                    model: User,
                    attributes: ['firstName', 'email'],
                },
            ],
            where: {
                content: { [Op.substring]: `%${query}%` }
            },
            order: [['sentAt', 'ASC']],
        });

        const response = {
            searchQuery: query,
            messages: messages.map((msg) => ({
                msg: msg.content,
                user: msg.User.firstName,
                date: msg.sentAt,
                mail: msg.User.email,
                id: req.user.dataValues.id === msg.user_id ? msg.id : "",
            }))
        };

        console.log(response);
        res.status(200).json(response);

    } catch (error) {
        res.render('error', {
            message: error.message,
            error: req.app.get('env') === 'development' ? error : {},
            ErrStatus: error.status || 500,
        });
    }
};

/**
 * for sessionController to update when users list is updated
 */
exports.updateTime = () => {
    lastUpdate = new Date();
}