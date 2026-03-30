const express = require('express');
const router = express.Router();
const validateSession = require("../controllers/sessionController");

router.get('/', validateSession.validateSession, async (req, res) => {
    let data = req.user.dataValues;
    res.render("chat", {username: data.firstName, mail: data.email});
});

router.post('/logout', validateSession.removeSession, (req, res) => {
    res.redirect('/login');
})

module.exports = router;