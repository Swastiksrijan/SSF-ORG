const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const InternshipApplication = sequelize.define('InternshipApplication', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    // Every application gets a reference number on submission so the applicant and
    // the IMS can quote it before any selection happens.
    applicationNo: { type: DataTypes.STRING, allowNull: true, unique: true },
    fullName: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    college: { type: DataTypes.STRING, allowNull: false },
    course: { type: DataTypes.STRING, allowNull: false },
    // `internshipType` holds the department code (rural_dev, women_child, ...).
    internshipType: { type: DataTypes.STRING, allowNull: false },
    // internship | volunteering | fellowship | research
    programmeType: { type: DataTypes.STRING, allowNull: true },
    // online | local | rewa | hybrid
    mode: { type: DataTypes.STRING, allowNull: true },
    state: { type: DataTypes.STRING, allowNull: true },
    district: { type: DataTypes.STRING, allowNull: true },
    // The printed form has always asked for these; the online form now asks for
    // the same details so both routes carry an identical application.
    dateOfBirth: { type: DataTypes.DATEONLY, allowNull: true },
    gender: { type: DataTypes.STRING, allowNull: true },
    guardianName: { type: DataTypes.STRING, allowNull: true },
    addressLine: { type: DataTypes.TEXT, allowNull: true },
    pincode: { type: DataTypes.STRING, allowNull: true },
    currentSemester: { type: DataTypes.STRING, allowNull: true },
    collegeAddress: { type: DataTypes.STRING, allowNull: true },
    // [{ exam, institution, subject, year, marks, status }] as a JSON string.
    educationHistory: { type: DataTypes.TEXT, allowNull: true },
    otherDepartment: { type: DataTypes.STRING, allowNull: true },
    languages: { type: DataTypes.STRING, allowNull: true },
    referenceName: { type: DataTypes.STRING, allowNull: true },
    referencePhone: { type: DataTypes.STRING, allowNull: true },
    sourceChannel: { type: DataTypes.STRING, allowNull: true },
    priorExperience: { type: DataTypes.TEXT, allowNull: true },
    guardianConsentName: { type: DataTypes.STRING, allowNull: true },
    guardianConsentRelation: { type: DataTypes.STRING, allowNull: true },
    guardianConsentPhone: { type: DataTypes.STRING, allowNull: true },
    // The name the applicant will write on the printed copy. The typed name is not
    // a signature: the signed print is sent to the office by email or WhatsApp.
    signedName: { type: DataTypes.STRING, allowNull: true },
    signedPlace: { type: DataTypes.STRING, allowNull: true },
    availability: { type: DataTypes.STRING, allowNull: true },
    skills: { type: DataTypes.TEXT, allowNull: true },
    portfolioUrl: { type: DataTypes.STRING, allowNull: true },
    duration: { type: DataTypes.STRING, allowNull: false },
    startDate: { type: DataTypes.DATEONLY, allowNull: true },
    // A volunteer may apply without a CV, so the column has to accept NULL.
    resumePath: { type: DataTypes.STRING, allowNull: true },
    profilePhotoPath: { type: DataTypes.STRING, allowNull: true },
    nocPath: { type: DataTypes.STRING, allowNull: true },
    idDocumentPath: { type: DataTypes.STRING, allowNull: true },
    idType: { type: DataTypes.STRING, allowNull: true },
    identityNumber: { type: DataTypes.STRING, allowNull: true },
    message: { type: DataTypes.TEXT, allowNull: true },
    policyAcknowledgedAt: { type: DataTypes.DATE, allowNull: true },
    policyVersion: { type: DataTypes.STRING, allowNull: true },
    status: { type: DataTypes.ENUM('pending', 'reviewed', 'selected', 'completed', 'rejected'), defaultValue: 'pending' },
    internId: { type: DataTypes.STRING, allowNull: true, unique: true },
    joiningLetterId: { type: DataTypes.STRING, allowNull: true, unique: true },
    assignmentId: { type: DataTypes.STRING, allowNull: true, unique: true },
    completionCertId: { type: DataTypes.STRING, allowNull: true, unique: true },
    // One timestamp per document: a document exists for the intern only after the
    // office issues it, and withdrawing it clears the number and the timestamp.
    idCardIssuedAt: { type: DataTypes.DATE, allowNull: true },
    letterIssuedAt: { type: DataTypes.DATE, allowNull: true },
    assignmentIssuedAt: { type: DataTypes.DATE, allowNull: true },
    certIssuedAt: { type: DataTypes.DATE, allowNull: true },
    validFrom: { type: DataTypes.DATEONLY, allowNull: true },
    validTill: { type: DataTypes.DATEONLY, allowNull: true },
    supervisor: { type: DataTypes.STRING, allowNull: true },
    selectedAt: { type: DataTypes.DATE, allowNull: true },
    completedAt: { type: DataTypes.DATE, allowNull: true },
    // A closed record leaves the working board but stays in the register with its reason.
    decisionNote: { type: DataTypes.TEXT, allowNull: true },
    closedAt: { type: DataTypes.DATE, allowNull: true },
    // One serial per applicant, reserved at verification, so the selection letter
    // and the later intern ID carry the same number: SSF-ILTR-2026-0007 -> SSF-INT-2026-0007.
    serialNo: { type: DataTypes.STRING(8), allowNull: true },
    // The applicant's own page. The token is the only key it needs, so an intern
    // never has to create a password to see the documents issued to them.
    portalToken: { type: DataTypes.STRING(64), allowNull: true, unique: true },
    verifiedAt: { type: DataTypes.DATE, allowNull: true },
    verifiedBy: { type: DataTypes.STRING(120), allowNull: true },
    // A written offer is not binding until the intern acknowledges it.
    letterAcceptedAt: { type: DataTypes.DATE, allowNull: true },
    letterAcceptedName: { type: DataTypes.STRING(120), allowNull: true },
    letterDeclinedAt: { type: DataTypes.DATE, allowNull: true },
    declineReason: { type: DataTypes.TEXT, allowNull: true },
    workStartedAt: { type: DataTypes.DATE, allowNull: true },
    // The office records the closing assessment before a certificate can be issued.
    evaluationRating: { type: DataTypes.INTEGER, allowNull: true },
    evaluationNote: { type: DataTypes.TEXT, allowNull: true },
    meetingLink: { type: DataTypes.STRING(255), allowNull: true },
    meetingAt: { type: DataTypes.DATE, allowNull: true },
    // What came out of the video call: the office records the outcome and a short
    // note so the applicant sees the same feedback on their own page.
    meetingOutcome: { type: DataTypes.STRING(60), allowNull: true },
    meetingFeedbackRating: { type: DataTypes.INTEGER, allowNull: true },
    meetingFeedbackNote: { type: DataTypes.TEXT, allowNull: true },
    meetingFeedbackBy: { type: DataTypes.STRING(120), allowNull: true },
    meetingFeedbackAt: { type: DataTypes.DATE, allowNull: true }
}, { timestamps: true });

module.exports = InternshipApplication;
