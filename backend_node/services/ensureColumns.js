// Additive, idempotent column migrations.
//
// `sequelize.sync()` only creates missing TABLES — it never adds a column to a
// table that already exists, and the destructive `alter: true` pass is opt-in
// (DB_SYNC_ALTER) because on a free-tier Postgres it can be killed mid-query.
// So a new model attribute would silently stay absent on an existing
// production database. This helper issues `ADD COLUMN IF NOT EXISTS` for each
// declared column, which is safe to run on every boot: it never touches
// existing data and never drops anything.
const sequelize = require('../config/database');

const COLUMNS = [
  // SSF-POL-001 §19: a resolution needs its own date so backdating can be
  // detected against the linked meeting.
  { table: 'ImsResolutions', column: 'resolutionDate', type: 'DATE' },
  // Internship applications gained an optional photo + identity document so an
  // intern ID card can be issued (the form already promises one on selection).
  { table: 'InternshipApplications', column: 'profilePhotoPath', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'nocPath', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'idDocumentPath', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'idType', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'identityNumber', type: 'VARCHAR(255)' },
  // The free, unpaid and self-borne-expense policy is acknowledged before an
  // application is accepted, and the acknowledgement is kept as evidence.
  { table: 'InternshipApplications', column: 'policyAcknowledgedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'InternshipApplications', column: 'policyVersion', type: 'VARCHAR(255)' },
  // The programme covers internship, volunteering, fellowship and research, so the
  // application records which track, which department, where the person will work
  // and how much time they have.
  // The internship pipeline keeps its own evidence: a serial reserved at
  // verification, the applicant's token-only page, the acknowledgement of the
  // written offer, the closing assessment and the video-call link.
  { table: 'InternshipApplications', column: 'serialNo', type: 'VARCHAR(8)' },
  { table: 'InternshipApplications', column: 'portalToken', type: 'VARCHAR(64)' },
  { table: 'InternshipApplications', column: 'verifiedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'InternshipApplications', column: 'verifiedBy', type: 'VARCHAR(120)' },
  { table: 'InternshipApplications', column: 'letterAcceptedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'InternshipApplications', column: 'letterAcceptedName', type: 'VARCHAR(120)' },
  { table: 'InternshipApplications', column: 'letterDeclinedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'InternshipApplications', column: 'declineReason', type: 'TEXT' },
  { table: 'InternshipApplications', column: 'workStartedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'InternshipApplications', column: 'evaluationRating', type: 'INTEGER' },
  { table: 'InternshipApplications', column: 'evaluationNote', type: 'TEXT' },
  { table: 'InternshipApplications', column: 'meetingLink', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'meetingAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'InternshipApplications', column: 'meetingOutcome', type: 'VARCHAR(60)' },
  { table: 'InternshipApplications', column: 'meetingFeedbackRating', type: 'INTEGER' },
  { table: 'InternshipApplications', column: 'meetingFeedbackNote', type: 'TEXT' },
  { table: 'InternshipApplications', column: 'meetingFeedbackBy', type: 'VARCHAR(120)' },
  { table: 'InternshipApplications', column: 'meetingFeedbackAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'InternshipApplications', column: 'programmeType', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'mode', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'state', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'district', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'availability', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'skills', type: 'TEXT' },
  { table: 'InternshipApplications', column: 'portfolioUrl', type: 'VARCHAR(255)' },
  // A reference number is issued the moment the application arrives.
  { table: 'InternshipApplications', column: 'applicationNo', type: 'VARCHAR(255)' },
  // Four documents are issued by the office, one at a time, each with its own
  // number and issue stamp; withdrawing one clears both.
  { table: 'InternshipApplications', column: 'assignmentId', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'idCardIssuedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'InternshipApplications', column: 'letterIssuedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'InternshipApplications', column: 'assignmentIssuedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'InternshipApplications', column: 'certIssuedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'InternshipApplications', column: 'decisionNote', type: 'TEXT' },
  { table: 'InternshipApplications', column: 'closedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'InternshipApplications', column: 'validFrom', type: 'DATE' },
  { table: 'InternshipApplications', column: 'validTill', type: 'DATE' },
  { table: 'InternshipApplications', column: 'supervisor', type: 'VARCHAR(255)' },
  // The online form now asks for everything the printed form asks for, so both
  // routes carry an identical application.
  { table: 'InternshipApplications', column: 'dateOfBirth', type: 'DATE' },
  { table: 'InternshipApplications', column: 'gender', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'guardianName', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'addressLine', type: 'TEXT' },
  { table: 'InternshipApplications', column: 'pincode', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'currentSemester', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'collegeAddress', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'educationHistory', type: 'TEXT' },
  { table: 'InternshipApplications', column: 'otherDepartment', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'languages', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'referenceName', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'referencePhone', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'sourceChannel', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'priorExperience', type: 'TEXT' },
  { table: 'InternshipApplications', column: 'guardianConsentName', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'guardianConsentRelation', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'guardianConsentPhone', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'signedName', type: 'VARCHAR(255)' },
  { table: 'InternshipApplications', column: 'signedPlace', type: 'VARCHAR(255)' },
  // Donors can attach a PAN / identity document and a profile photo.
  { table: 'Donors', column: 'idDocumentPath', type: 'VARCHAR(255)' },
  { table: 'Donors', column: 'profilePhotoPath', type: 'VARCHAR(255)' },
  // A donation certificate is issued once the payment is confirmed.
  { table: 'Donors', column: 'certId', type: 'VARCHAR(255)' },
  // The Razorpay payment link opened for a donation, so its signed callback can
  // confirm the payment without an administrator touching the register.
  { table: 'Donors', column: 'paymentLinkId', type: 'VARCHAR(255)' },
  { table: 'Donors', column: 'paymentId', type: 'VARCHAR(255)' },
  // Membership approval is gated on a confirmed payment, so the payment mode
  // and the UPI/UTR/receipt reference are recorded for audit.
  // Every successful sign-in is stamped, so "is this account actually used?"
  // has an answer in the admin console instead of a guess.
  { table: 'Members', column: 'lastLoginAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'Members', column: 'loginCount', type: 'INTEGER DEFAULT 0' },
  { table: 'Members', column: 'lastLoginIp', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'paymentMode', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'paymentReference', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'paymentUrl', type: 'VARCHAR(500)' },
  { table: 'Members', column: 'receiptNumber', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'receiptHistory', type: 'TEXT' },
  { table: 'Members', column: 'contributionTotalPaise', type: 'INTEGER DEFAULT 0' },
  { table: 'Members', column: 'patronInstallmentsPaid', type: 'INTEGER DEFAULT 0' },
  { table: 'Members', column: 'receiptIssuedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'Members', column: 'paymentVerifiedBy', type: 'VARCHAR(255)' },
  // Password login and one-time reset tokens. Production Members tables
  // predate both, so sync() alone would never add these columns.
  { table: 'Members', column: 'passwordHash', type: 'TEXT' },
  { table: 'Members', column: 'resetTokenHash', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'resetTokenExpiresAt', type: 'TIMESTAMP WITH TIME ZONE' },
  // The model gained a base64 photo plus profile-application fields after the
  // table already existed, and sequelize.sync() without alter never adds
  // columns. Without these, saving a portal profile photo fails on any
  // database older than the model.
  { table: 'Members', column: 'profilePhotoData', type: 'TEXT' },
  { table: 'Members', column: 'idProofType', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'identityNumber', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'idDocumentPath', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'reviewNote', type: 'TEXT' },
  // Why the person joined (volunteer / membership / internship / donor / partner / CSR).
  { table: 'Members', column: 'purpose', type: 'VARCHAR(255)' },
  // The admin command centre edits the full member profile, and an issued ID
  // card carries a validity window plus an active switch.
  { table: 'Members', column: 'designation', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'guardianName', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'address', type: 'TEXT' },
  { table: 'Members', column: 'city', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'state', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'pinCode', type: 'VARCHAR(255)' },
  { table: 'Members', column: 'joiningDate', type: 'DATE' },
  { table: 'Members', column: 'idValidFrom', type: 'DATE' },
  { table: 'Members', column: 'idValidTill', type: 'DATE' },
  { table: 'Members', column: 'idActive', type: 'BOOLEAN DEFAULT true' },
  { table: 'Volunteers', column: 'profilePhotoData', type: 'TEXT' },
  { table: 'Volunteers', column: 'idValidFrom', type: 'DATE' },
  { table: 'Volunteers', column: 'idValidTill', type: 'DATE' },
  { table: 'Volunteers', column: 'idActive', type: 'BOOLEAN DEFAULT true' },
  { table: 'Donors', column: 'idValidFrom', type: 'DATE' },
  { table: 'Donors', column: 'idValidTill', type: 'DATE' },
  { table: 'Donors', column: 'idActive', type: 'BOOLEAN DEFAULT true' },
  // Preserve committee and General Body proceedings separately from the final order.
  { table: 'MemberActions', column: 'noticeReference', type: 'VARCHAR(64)' },
  { table: 'MemberActions', column: 'committeeDecisionText', type: 'TEXT' },
  { table: 'MemberActions', column: 'generalBodyDecisionText', type: 'TEXT' },
  // Stage-completion stamps and the per-stage email log, so the register shows
  // when each proceeding finished and which emails actually went out.
  { table: 'MemberActions', column: 'hearingOutcome', type: 'TEXT' },
  { table: 'MemberActions', column: 'hearingCompletedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'MemberActions', column: 'committeeReviewCompletedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'MemberActions', column: 'generalBodyReviewCompletedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'MemberActions', column: 'emailLog', type: 'JSONB DEFAULT \'[]\'::jsonb' },
  // Inward/outward correspondence register: additive columns only; preserve all existing communication rows.
  { table: 'ImsCommunications', column: 'referenceNo', type: 'VARCHAR(128)' },
  { table: 'ImsCommunications', column: 'correspondenceDate', type: 'DATE' },
  { table: 'ImsCommunications', column: 'communicationType', type: 'VARCHAR(64)' },
  { table: 'ImsCommunications', column: 'recipientEmail', type: 'VARCHAR(255)' },
  { table: 'ImsCommunications', column: 'recipientDesignation', type: 'VARCHAR(255)' },
  { table: 'ImsCommunications', column: 'senderEmail', type: 'VARCHAR(255)' },
  { table: 'ImsCommunications', column: 'followUpDate', type: 'DATE' },
  { table: 'ImsCommunications', column: 'attachmentUrl', type: 'TEXT' },
  { table: 'ImsCommunications', column: 'remarks', type: 'TEXT' },
  { table: 'ImsCommunications', column: 'receivedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  // Correspondence & Communication Management expansion: email header fields,
  // reply linking, follow-up tracking. Additive only — existing rows untouched.
  { table: 'ImsCommunications', column: 'mode', type: 'VARCHAR(64)' },
  { table: 'ImsCommunications', column: 'priority', type: 'VARCHAR(32)' },
  { table: 'ImsCommunications', column: 'department', type: 'VARCHAR(255)' },
  { table: 'ImsCommunications', column: 'departmentCategory', type: 'VARCHAR(64)' },
  { table: 'ImsCommunications', column: 'senderDesignation', type: 'VARCHAR(255)' },
  { table: 'ImsCommunications', column: 'senderPhone', type: 'VARCHAR(64)' },
  { table: 'ImsCommunications', column: 'toEmails', type: 'TEXT' },
  { table: 'ImsCommunications', column: 'ccEmails', type: 'TEXT' },
  { table: 'ImsCommunications', column: 'bccEmails', type: 'TEXT' },
  { table: 'ImsCommunications', column: 'messageId', type: 'VARCHAR(512)' },
  { table: 'ImsCommunications', column: 'replyStatus', type: 'VARCHAR(64)' },
  { table: 'ImsCommunications', column: 'replyDate', type: 'DATE' },
  { table: 'ImsCommunications', column: 'linkedOutwardId', type: 'INTEGER' },
  { table: 'ImsCommunications', column: 'linkedOutwardRef', type: 'VARCHAR(128)' },
  { table: 'ImsCommunications', column: 'replyCount', type: 'INTEGER DEFAULT 0' },
  { table: 'ImsCommunications', column: 'followUpStatus', type: 'VARCHAR(64)' },
  { table: 'ImsCommunications', column: 'actionTaken', type: 'TEXT' },
  { table: 'ImsCommunications', column: 'dispatchNo', type: 'VARCHAR(128)' },
  { table: 'ImsCommunications', column: 'trackingNo', type: 'VARCHAR(128)' },
  { table: 'ImsCommunications', column: 'externalRef', type: 'VARCHAR(255)' },
  { table: 'ImsCommunications', column: 'attachments', type: 'JSONB DEFAULT \'[]\'::jsonb' },
  // Office-file workflow, responsibility, approval and closure metadata.
  { table: 'ImsCommunications', column: 'threadId', type: 'VARCHAR(512)' },
  { table: 'ImsCommunications', column: 'gmailUrl', type: 'TEXT' },
  { table: 'ImsCommunications', column: 'fileNo', type: 'VARCHAR(128)' },
  { table: 'ImsCommunications', column: 'assignedTo', type: 'VARCHAR(255)' },
  { table: 'ImsCommunications', column: 'assignedToName', type: 'VARCHAR(255)' },
  { table: 'ImsCommunications', column: 'dueDate', type: 'DATE' },
  { table: 'ImsCommunications', column: 'actionStatus', type: 'VARCHAR(32)' },
  { table: 'ImsCommunications', column: 'approvalStatus', type: 'VARCHAR(32)' },
  { table: 'ImsCommunications', column: 'approvedBy', type: 'VARCHAR(255)' },
  { table: 'ImsCommunications', column: 'approvedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'ImsCommunications', column: 'closedAt', type: 'TIMESTAMP WITH TIME ZONE' },
  { table: 'ImsCommunications', column: 'closureRemarks', type: 'TEXT' },
];

// Values added to an existing Postgres ENUM. `sequelize.sync()` will not extend
// an enum type that already exists, so a new option would be rejected on any
// database older than the model. `ADD VALUE IF NOT EXISTS` is additive and safe
// to run on every boot.
const ENUM_VALUES = [
  { type: 'enum_MemberActions_actionScope', values: ['volunteer_review', 'staff_review', 'general_notice'] },
  { type: 'enum_Interests_interestType', values: ['role'] },
  // A role ID can be issued to a field leader, not only to a donor or intern.
  { type: 'enum_RoleDocuments_role', values: ['state_head', 'district_coordinator', 'block_coordinator', 'programme_head', 'trainer', 'advisor'] },
];

async function ensureEnumValues() {
  const added = [];
  for (const { type, values } of ENUM_VALUES) {
    for (const value of values) {
      try {
        await sequelize.query(`ALTER TYPE "${type}" ADD VALUE IF NOT EXISTS '${value}'`);
        added.push(`${type}.${value}`);
      } catch (error) {
        // The type may not exist yet on a fresh install (sync creates it with
        // every value), or pg-mem may not support ALTER TYPE. Never fatal.
        console.warn(`⚠️ ensureEnumValues skipped ${type}.${value}: ${error.message}`);
      }
    }
  }
  return added;
}

// Columns that used to be mandatory but are now optional for some applicants.
// sequelize.sync() never relaxes an existing NOT NULL, so a volunteer without a
// CV would fail at insert time on a database created before this change.
const NULLABLE_COLUMNS = [
  { table: 'InternshipApplications', column: 'resumePath' },
];

// Every public stream (volunteer, member, donor, CSR enquiry) can book a video
// call with the person, and the room is kept on their own record so the register
// shows the meeting instead of a link lost in an inbox.
const MEETING_COLUMNS = ['Volunteers', 'Members', 'Donors', 'Interests'].flatMap((table) => ([
  { table, column: 'meetingLink', type: 'VARCHAR(255)' },
  { table, column: 'meetingAt', type: 'TIMESTAMP WITH TIME ZONE' },
]));
COLUMNS.push(...MEETING_COLUMNS);

async function ensureNullableColumns() {
  for (const { table, column } of NULLABLE_COLUMNS) {
    try {
      await sequelize.query(`ALTER TABLE "${table}" ALTER COLUMN "${column}" DROP NOT NULL`);
    } catch (error) {
      console.warn(`⚠️ ensureNullableColumns skipped ${table}.${column}: ${error.message}`);
    }
  }
}

async function ensureColumns() {
  await ensureEnumValues();
  await ensureNullableColumns();
  const added = [];
  for (const { table, column, type } of COLUMNS) {
    try {
      await sequelize.query(`ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "${column}" ${type}`);
      added.push(`${table}.${column}`);
    } catch (error) {
      // A missing table (fresh install where sync already made it, or a module
      // not yet registered) must never take the service down.
      console.warn(`⚠️ ensureColumns skipped ${table}.${column}: ${error.message}`);
    }
  }
  return added;
}

module.exports = { ensureColumns, COLUMNS, ENUM_VALUES };
