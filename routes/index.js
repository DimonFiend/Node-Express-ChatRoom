const express = require('express');
const router = express.Router();
const loginController = require('../controllers/loginController');
const validateSession = require("../controllers/sessionController");

router.get('/',validateSession.validateSession, (req, res) => {
  res.redirect('/chat');
});

router.get('/login', function(req, res, next) {
  res.render('login', { title: 'FreshChat Login', loginError: "" });
});

router.post('/login', loginController.login);

module.exports = router;
