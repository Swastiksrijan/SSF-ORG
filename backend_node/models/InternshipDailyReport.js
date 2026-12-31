const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// The intern's daily account of the work done. The office reads it, approves or
// returns it with a remark, and the approved reports are what the closing
// assessment refers to.
const InternshipDailyReport = sequelize.define('InternshipDailyReport', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    applicationId: { type: DataTypes.UUID, allowNull: false },
    reportDate: { type: DataTypes.DATEONLY, allowNull: false },
    title: { type: DataTypes.STRING(200), allowNull: true },
    workDone: { type: DataTypes.TEXT, allowNull: false },
    hours: { type: DataTypes.FLOAT, allowNull: true },
    filePath: { type: DataTypes.STRING(255), allowNull: true },
    // submitted | approved | returned
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'submitted' },
    reviewNote: { type: DataTypes.TEXT, allowNull: true },
    reviewedAt: { type: DataTypes.DATE, allowNull: true },
    reviewedBy: { type: DataTypes.STRING(120), allowNull: true },
}, { timestamps: true, indexes: [{ fields: ['applicationId', 'reportDate'] }] });

module.exports = InternshipDailyReport;
