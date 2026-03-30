const express = require('express');
const router = express.Router();

const validationController = require('../controllers/registerController');

router.get('/', function(req, res, next) {
    res.render('register', { title: 'Fresh Register', mailError: '', cookie: req.cookies['registerUser'] ? JSON.parse(req.cookies['registerUser']) : undefined });
});

/**
 * Based on the req.body we know if user on first step of registration or the final one.
 */
router.post('/', (req, res, next) => {
    if(req.body.email && req.body.firstName && req.body.lastName) {
        return validationController.validateMail(req, res, next);
    }

   if(req.body.pass && req.body.confirmPass) {
       return validationController.validateUser(req, res, next);
   }
});

module.exports = router;
