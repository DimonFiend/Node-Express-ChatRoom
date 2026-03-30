'use strict';

const sequelize = require('./index');
const {DataTypes} = require('sequelize');
const bcrypt = require('bcrypt');

/**
 * User definition for the database.
 * contains first and last names, mail and encrypted password
 */
const User = sequelize.define('User', {
    firstName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            is: /^[a-zA-Z]{3,32}$/,
        },
    },

    lastName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            is: /^[a-zA-Z]{3,32}$/,
        },
    },

    email: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
        validate: {
            isEmail: true,
        },
    },

    password: {
        type: DataTypes.STRING,
        allowNull: false,
    }
}, {
    modelName: 'User',
});


/**
 * Password encryption hook
 */
User.addHook('beforeCreate', async (user) => {
    const saltRounds = 10;
    user.password = await bcrypt.hash(user.password, saltRounds);
});

module.exports = {User};
