// A dated copy of the whole register, kept inside the database.
//
// The office asked that no application can ever disappear. A copy in the same
// database survives a wrong delete or a bad edit; a copy in the office mailbox
// (services/registerBackup) survives a database reset. Both are written daily.
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RegisterSnapshot = sequelize.define('RegisterSnapshot', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    generatedAt: { type: DataTypes.DATE, allowNull: false },
    counts: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    payload: { type: DataTypes.JSONB, allowNull: false },
    // automatic | manual | boot
    reason: { type: DataTypes.STRING, allowNull: false, defaultValue: 'automatic' },
}, { timestamps: true });

module.exports = RegisterSnapshot;
