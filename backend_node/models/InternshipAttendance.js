const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// One row per working day. The intern marks presence from their own page and the
// office can correct it; the certificate is only considered after the record is
// closed, so attendance is part of the evidence and not a side note.
const InternshipAttendance = sequelize.define('InternshipAttendance', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    applicationId: { type: DataTypes.UUID, allowNull: false },
    workDate: { type: DataTypes.DATEONLY, allowNull: false },
    // present | absent | leave | holiday
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'present' },
    hours: { type: DataTypes.FLOAT, allowNull: true },
    note: { type: DataTypes.TEXT, allowNull: true },
    // intern | office
    markedBy: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'intern' },
    markedByName: { type: DataTypes.STRING(120), allowNull: true },
}, {
    timestamps: true,
    indexes: [{ unique: true, fields: ['applicationId', 'workDate'] }],
});

module.exports = InternshipAttendance;
