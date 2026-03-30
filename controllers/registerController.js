const {Sequelize} = require("sequelize");
const User = require('../models/newUser').User;

const REGISTER = 30; // lifetime of the register cookie

/**
 * Checks if the mail already in the database, returns the registration page
 * or continues registration respectively.
 * @param req
 * @param res
 * @returns {Promise<void>}
 */
exports.validateMail = async (req, res) => {
    let mail = req.body.email;
    const FirstName = req.body.firstName;
    const LastName = req.body.lastName;
    const newCookie = {firstName: FirstName, lastName: LastName, email: mail};

    res.cookie('registerUser', JSON.stringify(newCookie), {httpOnly: true, maxAge: 1000 * REGISTER});

    try {
        const data = {email: mail};
        const user = await User.findOne({where: data});
        if (user) {
            res.render('register', { title: 'Fresh Register', mailError: 'Mail Already Exists', cookie: newCookie});
        } else {
            res.render('password', {title: 'Fresh Register', passError:''});
        }

    } catch (error) {
        res.render('error', {message: error.message,
            error: req.app.get('env') === 'development' ? error : {},
            ErrStatus: error.status || 500,});
    }
};

/**
 *  Final step of the registration. Validates the password,
 *  and rechecks if the mail exists.
 *  Adds the new user to the database.
 * @param req
 * @param res
 * @returns {Promise<void>}
 */
exports.validateUser = async (req, res) => {
    const password = req.body.pass;
    const confirmPass = req.body.confirmPass;
    const userCookie = req.cookies['registerUser'] ? JSON.parse(req.cookies['registerUser']) : null;
    const passwordRE = /^[a-zA-Z0-9]{3,32}$/;

    if (!passwordRE.test(password)) {
       return res.render('password', {title: 'Fresh Register', passError: 'Invalid Password format: a-z A-Z 0-9, minimum 3 letters'});
    }

    if(!userCookie) {
       return res.render('register' ,{ title: 'Fresh Register', mailError: 'Time Expired, Register again', cookie:  undefined });
    }

    if(password !== confirmPass) {
       return res.render('password', {title: 'Fresh Register', passError: 'Passwords do not match'});
    }

    try {
        await User.create({
            firstName: userCookie.firstName,
            lastName: userCookie.lastName,
            email: userCookie.email,
            password: password
        });

        res.render('login', {title: 'Fresh Register',loginError : "", toast: { show: true, message: 'Registration Complete!' }});

    } catch (error) {
        if (error instanceof Sequelize.ValidationError) {
            res.render('register' ,{ title: 'Fresh Register', mailError: 'Mail is not in the right format', cookie:  userCookie });
        } else {
            res.render('register' ,{ title: 'Fresh Register', mailError: error, cookie:  undefined });
        }
    }
};
