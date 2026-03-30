'use strict';

const sequelize = require('./index');
const DataTypes = require('sequelize');
const { User } = require('./newUser');

/**
 * Session definition for the database.
 * holds a token for a logged-in user.
 */
const Session = sequelize.define('Session', {
    token: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
    },
},
    {
        modelName: 'Session',
    });

Session.belongsTo(User, {
    foreignKey: 'user_id',
    onDelete: 'CASCADE',
});

User.hasOne(Session, {
    foreignKey: 'user_id',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});

Session.addHook('afterDestroy', async (session, options) => {
    const res = options.res;

    if(res) {
        res.clearCookie('sessionToken');
    }
})

module.exports = {Session};