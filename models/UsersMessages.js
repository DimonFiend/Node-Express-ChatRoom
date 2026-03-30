'use strict';

const sequelize = require('./index');
const {DataTypes} = require('sequelize');
const {User} = require('./newUser');

/**
 * Chat Message definition for the database.
 * contains the content, and which user it belongs to
 */
const Message = sequelize.define('Messages', {
    content: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    sentAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
}, {
    paranoid: true,
    modelName: 'Message',
});

Message.belongsTo(User, {
    foreignKey: 'user_id',
    onDelete: 'CASCADE',
});

User.hasMany(Message, {
    foreignKey: 'user_id',
    onDelete: 'CASCADE',
});

module.exports = {Message};