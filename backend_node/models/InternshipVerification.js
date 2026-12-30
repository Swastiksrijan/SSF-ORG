// Identity verification at joining, recorded in the IMS.
//
// The office never keeps a copy of an identity document: the applicant shows the
// original (in person or on a video call) and only the document type and the last
// four digits are stored, next to the verifier and the checks that were made.
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const InternshipVerification = sequelize.define('InternshipVerification', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    // SSF/VER/YY/NNNN — the number the applicant can quote as proof.
    verificationNo: { type: DataTypes.STRING, allowNull: true, unique: true },
    applicationId: { type: DataTypes.UUID, allowNull: true },
    applicationNo: { type: DataTypes.STRING, allowNull: true },
    applicantName: { type: DataTypes.STRING, allowNull: false },
    programme: { type: DataTypes.STRING, allowNull: true },
    department: { type: DataTypes.STRING, allowNull: true },
    joiningDate: { type: DataTypes.DATEONLY, allowNull: true },
    // online | inperson
    medium: { type: DataTypes.STRING, allowNull: false, defaultValue: 'online' },
    verifiedOn: { type: DataTypes.DATEONLY, allowNull: true },
    verifiedTime: { type: DataTypes.STRING, allowNull: true },
    platform: { type: DataTypes.STRING, allowNull: true },
    // voter | dl | passport | aadhaar | other
    idType: { type: DataTypes.STRING, allowNull: true },
    idOther: { type: DataTypes.STRING, allowNull: true },
    // Never more than the last four digits — the column is short on purpose.
    idLast4: { type: DataTypes.STRING(4), allowNull: true },
    nameMatch: { type: DataTypes.BOOLEAN, allowNull: true },
    photoMatch: { type: DataTypes.BOOLEAN, allowNull: true },
    ageMatch: { type: DataTypes.BOOLEAN, allowNull: true },
    addressMatch: { type: DataTypes.BOOLEAN, allowNull: true },
    signatureMatch: { type: DataTypes.BOOLEAN, allowNull: true },
    discrepancy: { type: DataTypes.TEXT, allowNull: true },
    consentAccepted: { type: DataTypes.BOOLEAN, allowNull: true },
    verifierName: { type: DataTypes.STRING, allowNull: true },
    verifierDesignation: { type: DataTypes.STRING, allowNull: true },
    // complete | incomplete | rejected
    status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'complete' },
    recordedOn: { type: DataTypes.DATEONLY, allowNull: true },
    recordedBy: { type: DataTypes.STRING, allowNull: true },
    officeNote: { type: DataTypes.TEXT, allowNull: true },
}, { timestamps: true });

module.exports = InternshipVerification;
