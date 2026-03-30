const express = require('express');
const {validateSession, connectedUsers} = require("../controllers/sessionController");
const msgController = require("../controllers/msgController");
const router = express.Router();

router.get('/connectedUsers', validateSession, async (req, res) => {
    await connectedUsers(req, res);
});

router.post('/chatHistory', validateSession, async (req, res) => {
    await msgController.getMessageHistory(req, res);
});

router.put('/sendMessage', validateSession, async (req, res) => {
    await msgController.newMessage(req, res);
    await msgController.getMessageHistory(req, res);
});

router.delete('/delete/:id', validateSession, async (req, res) => {
    await msgController.deleteMsg(req, res);
});

router.patch('/edit/:id', validateSession, async (req, res) => {
    await msgController.editMsg(req, res);
});

router.get('/search', validateSession, async (req, res) => {
    await msgController.searchMessage(req, res);
});

module.exports = router;