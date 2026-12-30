const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { sendMail } = require('../services/mailer');
const InternshipApplication = require('../models/InternshipApplication');
const InternshipVerification = require('../models/InternshipVerification');
const { databaseUnavailableResponse } = require('../services/dbHealth');
const { Op } = require('sequelize');
const router = express.Router();
const { uploadStorage, fileUrl: storedUrl, removeFile: dropStored, keyOf, getFile } = require('../services/storage');
const storage = uploadStorage('internships', { private: true });

// The initial application accepts only the required CV and an optional profile
// photo. Government identity documents are not collected through this public form.
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
// Many applicants only have a phone: a clear photograph of the CV is accepted,
// not just a PDF, otherwise the form is impossible to complete for them.
const RESUME_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ...IMAGE_TYPES];
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (file.fieldname === 'resume') return RESUME_TYPES.includes(file.mimetype) ? cb(null, true) : cb(new Error('Resume must be a PDF, DOC, DOCX or a photo (JPG/PNG).'));
        if (file.fieldname === 'profile_photo') return IMAGE_TYPES.includes(file.mimetype) ? cb(null, true) : cb(new Error('Profile photo must be JPG, PNG or WebP.'));
        if (file.fieldname === 'noc') return RESUME_TYPES.includes(file.mimetype) ? cb(null, true) : cb(new Error('The NOC must be a PDF, DOC, DOCX or a photo (JPG/PNG).'));
        return cb(new Error('Unexpected upload field.'));
    }
});

const removeFile = (file) => dropStored(file);
const privateFilePath = (file) => (file ? storedUrl(file, 'internships') : null);

const notifyAdmin = async (application) => { const recipients=(process.env.ADMIN_EMAILS||process.env.ADMIN_EMAIL||'info@swastiksrijan.org,swastiksrijanfoundation@gmail.com').split(',').map(v=>v.trim()).filter(Boolean).join(','); try { await sendMail({from:'"SSF Internship"',to:recipients,subject:`New Internship Application ${application.applicationNo || ''}: ${application.fullName}`,text:`New internship application received.\n\nApplication No: ${application.applicationNo || '-'}\nName: ${application.fullName}\nEmail: ${application.email}\nPhone: ${application.phone}\nCollege: ${application.college}\nCourse: ${application.course}\nProgramme: ${application.programmeType || 'internship'}\nDepartment: ${application.internshipType}\nMode: ${application.mode || 'not specified'}\nPlace: ${[application.district, application.state].filter(Boolean).join(', ') || 'not specified'}\nAddress: ${[application.addressLine, application.pincode].filter(Boolean).join(' — ') || 'not provided'}\nDate of birth: ${application.dateOfBirth || 'not provided'}${application.gender ? ' | Gender: ' + application.gender : ''}${application.guardianName ? ' | Guardian: ' + application.guardianName : ''}\nLanguages: ${application.languages || 'not provided'}\nHeard about us: ${application.sourceChannel || 'not provided'}\nPrior experience: ${application.priorExperience || 'not provided'}${application.guardianConsentName ? `\nGuardian consent (under 18): ${application.guardianConsentName} (${application.guardianConsentRelation || 'guardian'}), ${application.guardianConsentPhone || 'no mobile'}` : ''}\nAvailability: ${application.availability || 'not specified'}\nDuration: ${application.duration}\nStart Date: ${application.startDate||'Not specified'}\nResume: ${application.resumePath}\nNOC: ${application.nocPath || 'not attached'}\nIdentity proof: ${application.idDocumentPath||'Not provided'}\nPolicy accepted: ${application.policyAcknowledgedAt ? 'yes' : 'no'} (${application.policyVersion||'unspecified version'}) - free and unpaid internship, expenses borne by the intern`}); } catch(error){console.error('⚠️ Internship notification failed:',error.message);} };

// The applicant needs the reference number as proof even if they close the tab,
// so the acknowledgement mail repeats what the success screen shows.
const notifyApplicant = async (application) => {
    if (!application?.email) return;
    try {
        await sendMail({
            from: '"SSF Internship"',
            to: application.email,
            subject: `आवेदन प्राप्त हुआ — ${application.applicationNo || 'SSF Internship'}`,
            text: `नमस्ते ${application.fullName || ''},

आपका आवेदन संस्था को प्राप्त हो गया है।

आवेदन क्रमांक: ${application.applicationNo || '-'}
कार्यक्रम: ${application.programmeType || 'internship'}
विभाग: ${application.internshipType || '-'}
माध्यम: ${application.mode || '-'}
अवधि: ${application.duration || '-'}

आगे क्या होगा:
1. संस्था आपकी प्रविष्टि की समीक्षा करेगी (सामान्यतः 7-10 कार्य दिवस)।
2. चयन होने पर जॉइनिंग लेटर एवं मार्गदर्शक का विवरण इसी ईमेल पर भेजा जाएगा।
3. चयन के बाद जॉइनिंग के समय पहचान-पत्र (मतदाता पहचान-पत्र / DL / पासपोर्ट / आधार) केवल दिखाना होगा; कॉपी न भेजें।

आपकी अपनी प्रति: आवेदन जमा करने के बाद वेबसाइट ने आपको आवेदन की PDF दिखाई थी। वह PDF सुरक्षित रखें और नीचे दिए ईमेल पर भेज दें, ताकि दोनों जगह रिकॉर्ड रहे।

कृपया ध्यान दें: संस्था किसी भी चरण पर कोई शुल्क नहीं लेती। यदि कोई पैसे माँगे तो तुरंत info@swastiksrijan.org पर सूचित करें।

स्वास्तिक सृजन फाउंडेशन समिति
swastiksrijan.org/Internship`,
        });
    } catch (error) {
        console.error('⚠️ Internship acknowledgement failed:', error.message);
    }
};
const requireAdminAuth=(req,res,next)=>{const authHeader=req.headers.authorization||'';const token=authHeader.startsWith('Bearer ')?authHeader.slice(7).trim():'';const expected=process.env.ADMIN_PORTAL_TOKEN||'ssf-admin-portal-token';if(!token||token!==expected)return res.status(401).json({message:'Unauthorized admin access'});next();};
const nextNumber=async()=> (await InternshipApplication.count({where:{internId:{[Op.ne]:null}}}))+1;
// Every document of one intern carries the same serial: SSF-INT-2026-0007,
// SSF-ILTR-2026-0007, SSF-IASG-2026-0007, SSF-ICERT-2026-0007.
const documentSerial = async (application) => {
    const issued = String(application?.internId || '').split('-').pop();
    return /^\d+$/.test(issued) ? issued : String(await nextNumber()).padStart(4, '0');
};
// Reference number issued at submission, e.g. SSF/APP/26/0007. The count-based
// sequence is retried because two applicants can arrive in the same second.
const nextApplicationNo = async () => {
    const total = await InternshipApplication.count();
    const yy = String(new Date().getFullYear()).slice(-2);
    for (let attempt = 1; attempt <= 25; attempt += 1) {
        const candidate = `SSF/APP/${yy}/${String(total + attempt).padStart(4, '0')}`;
        const clash = await InternshipApplication.count({ where: { applicationNo: candidate } });
        if (!clash) return candidate;
    }
    return `SSF/APP/${yy}/${Date.now().toString().slice(-6)}`;
};
// Document numbers are quoted by people and also travel inside a URL path, so
// they use dashes and a full year: SSF-INT-2026-0001.
const code=(prefix,number,date=new Date())=>`${prefix}-${date.getFullYear()}-${String(number).padStart(4,'0')}`;
const DOCUMENTS = {
    id: { field: 'internId', issuedAt: 'idCardIssuedAt', prefix: 'SSF-INT', label: 'Intern ID card' },
    letter: { field: 'joiningLetterId', issuedAt: 'letterIssuedAt', prefix: 'SSF-ILTR', label: 'Selection letter' },
    assignment: { field: 'assignmentId', issuedAt: 'assignmentIssuedAt', prefix: 'SSF-IASG', label: 'Work assignment' },
    certificate: { field: 'completionCertId', issuedAt: 'certIssuedAt', prefix: 'SSF-ICERT', label: 'Completion certificate' },
};

router.post('/internship', (req, res) => {
    upload.fields([{ name: 'resume', maxCount: 1 }, { name: 'profile_photo', maxCount: 1 }, { name: 'noc', maxCount: 1 }])(req, res, async (uploadError) => {
        const resume = req.files?.resume?.[0];
        const profilePhoto = req.files?.profile_photo?.[0];
        const noc = req.files?.noc?.[0];
        const cleanup = () => { removeFile(resume); removeFile(profilePhoto); removeFile(noc); };
        try {
            if (uploadError) return res.status(400).json({ message: uploadError.message || 'Invalid upload.' });
            const { fullName, email, phone, college, course, internshipType, duration, startDate, message, id_type, identity_number, programmeType, mode, state, district, availability, skills, portfolio, dateOfBirth, gender, guardianName, addressLine, pincode, currentSemester, collegeAddress, educationHistory, otherDepartment, languages, referenceName, referencePhone, sourceChannel, priorExperience, guardianConsentName, guardianConsentRelation, guardianConsentPhone, signedName, signedPlace } = req.body || {};
            const txt = (v, max = 200) => String(v == null ? '' : v).trim().slice(0, max) || null;
            const clean = { fullName: String(fullName || '').trim(), email: String(email || '').trim().toLowerCase(), phone: String(phone || '').trim(), college: String(college || '').trim(), course: String(course || '').trim(), internshipType: String(internshipType || '').trim(), duration: String(duration || '').trim(), startDate: String(startDate || '').trim() || null, message: String(message || '').trim() || null, programmeType: String(programmeType || 'internship').trim().toLowerCase(), mode: String(mode || '').trim().toLowerCase() || null, state: String(state || '').trim() || null, district: String(district || '').trim() || null, availability: String(availability || '').trim() || null, skills: String(skills || '').trim() || null, portfolioUrl: String(portfolio || '').trim() || null,
                dateOfBirth: txt(dateOfBirth, 10), gender: txt(gender, 20), guardianName: txt(guardianName, 120),
                addressLine: txt(addressLine, 400), pincode: txt(pincode, 10), currentSemester: txt(currentSemester, 60),
                collegeAddress: txt(collegeAddress, 200), otherDepartment: txt(otherDepartment, 120), languages: txt(languages, 120),
                referenceName: txt(referenceName, 120), referencePhone: txt(referencePhone, 30), sourceChannel: txt(sourceChannel, 60),
                priorExperience: txt(priorExperience, 1200), guardianConsentName: txt(guardianConsentName, 120),
                guardianConsentRelation: txt(guardianConsentRelation, 40), guardianConsentPhone: txt(guardianConsentPhone, 30),
                signedName: txt(signedName, 120), signedPlace: txt(signedPlace, 80) };
            const ACADEMIC = new Set(['internship', 'fellowship']);
            if (!['internship', 'volunteering', 'fellowship', 'research'].includes(clean.programmeType)) { cleanup(); return res.status(400).json({ message: 'Please select a valid programme (internship, volunteering, fellowship or research).' }); }
            if (clean.fullName.length < 3) { cleanup(); return res.status(400).json({ message: 'Please enter your full name.' }); }
            if (!/^\S+@\S+\.\S+$/.test(clean.email)) { cleanup(); return res.status(400).json({ message: 'Please enter a valid email address.' }); }
            if (clean.phone.replace(/\D/g, '').length < 7) { cleanup(); return res.status(400).json({ message: 'Please enter a valid mobile number.' }); }
            // A volunteer can apply without an institution or a CV; an academic
            // internship or fellowship still needs both.
            if (ACADEMIC.has(clean.programmeType) && (!clean.college || !clean.course)) { cleanup(); return res.status(400).json({ message: 'Please enter your college and course.' }); }
            if (!clean.internshipType || !clean.duration) { cleanup(); return res.status(400).json({ message: 'Please complete all required application fields.' }); }
            if (clean.programmeType !== 'volunteering' && !resume) { cleanup(); return res.status(400).json({ message: 'Please upload your resume.' }); }
            const policyAck = String((req.body || {}).policy_ack || '').toLowerCase() === 'true';
            if (!policyAck) { cleanup(); return res.status(400).json({ message: 'Please accept the internship policy: the internship is free and unpaid, and the intern bears their own expenses.' }); }
            if (profilePhoto && profilePhoto.size > 2 * 1024 * 1024) { cleanup(); return res.status(400).json({ message: 'Profile photo must be 2MB or smaller.' }); }
            if (noc && noc.size > 5 * 1024 * 1024) { cleanup(); return res.status(400).json({ message: 'The NOC must be 5MB or smaller.' }); }
            if (clean.pincode && !/^[0-9]{4,8}$/.test(clean.pincode)) { cleanup(); return res.status(400).json({ message: 'PIN code should be 4–8 digits.' }); }
            if (clean.dateOfBirth) {
                const dob = new Date(clean.dateOfBirth);
                if (Number.isNaN(dob.getTime()) || dob > new Date()) { cleanup(); return res.status(400).json({ message: 'Please enter a valid date of birth.' }); }
                const age = (Date.now() - dob.getTime()) / 31557600000;
                if (age < 10) { cleanup(); return res.status(400).json({ message: 'Please check the date of birth — the applicant must be at least 10 years old.' }); }
                if (age < 18 && (!clean.guardianConsentName || !clean.guardianConsentPhone)) {
                    cleanup();
                    return res.status(400).json({ message: 'Applicants under 18 need a parent/guardian consent — please add the guardian name and mobile number.' });
                }
            }
            // The education table is stored as JSON; keep only the fields we render
            // and drop anything the applicant's browser sent that we do not expect.
            if (educationHistory) {
                try {
                    const rows = JSON.parse(String(educationHistory));
                    if (Array.isArray(rows)) {
                        const keep = rows.slice(0, 6).map((r) => ({
                            exam: String(r?.exam || '').trim().slice(0, 120),
                            institution: String(r?.institution || '').trim().slice(0, 120),
                            subject: String(r?.subject || '').trim().slice(0, 120),
                            year: String(r?.year || '').trim().slice(0, 12),
                            marks: String(r?.marks || '').trim().slice(0, 20),
                            status: String(r?.status || '').trim().slice(0, 40),
                        })).filter((r) => Object.values(r).some(Boolean));
                        clean.educationHistory = keep.length ? JSON.stringify(keep) : null;
                    }
                } catch { clean.educationHistory = null; }
            }
            const applicationNo = await nextApplicationNo();
            const application = await InternshipApplication.create({ ...clean, applicationNo, resumePath: privateFilePath(resume), profilePhotoPath: privateFilePath(profilePhoto), nocPath: privateFilePath(noc), policyAcknowledgedAt: new Date(), policyVersion: String((req.body || {}).policy_version || '').trim().slice(0, 80) || null, idType: String(id_type || '').trim() || null, identityNumber: String(identity_number || '').trim() || null, status: 'pending' });
            await notifyAdmin(application);
            await notifyApplicant(application);
            return res.status(201).json({ status: 'success', message: 'Application submitted successfully.', data: { id: application.id, applicationNo: application.applicationNo } });
        } catch (error) {
            cleanup();
            console.error('❌ Internship submission error:', error);
            if (databaseUnavailableResponse(res, error)) return;
            return res.status(500).json({ message: 'Unable to submit right now. Please try again.' });
        }
    });
});

router.get('/admin/internships/:id/files/:kind', requireAdminAuth, async (req, res) => {
    try {
        const fields = { resume: 'resumePath', photo: 'profilePhotoPath', noc: 'nocPath', 'id-document': 'idDocumentPath' };
        const field = fields[String(req.params.kind || '')];
        if (!field) return res.status(400).json({ message: 'Invalid internship file type.' });
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(req.params.id || ''))) {
            return res.status(404).json({ message: 'Internship application not found.' });
        }
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        const stored = String(application[field] || '');
        const dbKey = keyOf(stored);
        if (dbKey) {
            const row = await getFile(dbKey);
            if (!row) return res.status(404).json({ message: 'File not found.' });
            res.setHeader('Content-Type', row.mimeType || 'application/octet-stream');
            res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(row.originalName || 'file')}"`);
            return res.end(row.data);
        }
        const allowedRoots = ['/private_uploads/internships/', '/uploads/internships/'];
        const prefix = allowedRoots.find(root => stored.startsWith(root));
        if (!prefix) return res.status(404).json({ message: 'File not found.' });
        const filePath = path.resolve(__dirname, '..', stored.slice(1));
        const expectedRoot = path.resolve(__dirname, '..', prefix.slice(1, -1));
        if (!filePath.startsWith(expectedRoot + path.sep) || !fs.existsSync(filePath)) return res.status(404).json({ message: 'File not found.' });
        return res.download(filePath, path.basename(filePath));
    } catch (error) {
        console.error('Internship file access error:', error);
        return res.status(500).json({ message: 'Unable to open the requested file.' });
    }
});

router.get('/admin/internships', requireAdminAuth, async (_req, res) => {
    try {
        const rows = await InternshipApplication.findAll({ order: [['createdAt', 'DESC']] });
        return res.json(rows.map((r) => ({ ...r.toJSON(), resumeUrl: null, profilePhotoUrl: null, nocUrl: null, idDocumentUrl: null, resumeAvailable: Boolean(r.resumePath), profilePhotoAvailable: Boolean(r.profilePhotoPath), nocAvailable: Boolean(r.nocPath), idDocumentAvailable: Boolean(r.idDocumentPath) })));
    } catch (error) { console.error('❌ Admin internships fetch error:', error); return res.status(500).json({ message: 'Unable to load internship applications.' }); }
});

router.patch('/admin/internships/:id/status', requireAdminAuth, async (req, res) => {
    try {
        const status = String(req.body?.status || '');
        if (!['pending', 'reviewed', 'selected', 'completed', 'rejected'].includes(status)) return res.status(400).json({ message: 'Invalid status.' });
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        const now = new Date(); const updates = { status };
        if (status === 'selected') updates.selectedAt = application.selectedAt || now;
        if (status === 'completed') updates.completedAt = now;
        await application.update(updates);
        return res.json({ status: 'success', data: application });
    } catch (error) { console.error('❌ Internship status update error:', error); return res.status(500).json({ message: 'Unable to update status.' }); }
});

// Edit the editable details of an application (not the issued IDs — those are
// managed by the status workflow).
router.patch('/admin/internships/:id', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        const allowed = ['fullName', 'email', 'phone', 'college', 'course', 'internshipType', 'duration', 'startDate', 'message', 'idType', 'identityNumber',
            'programmeType', 'mode', 'state', 'district', 'availability', 'skills', 'portfolioUrl',
            'dateOfBirth', 'gender', 'guardianName', 'addressLine', 'pincode', 'currentSemester', 'collegeAddress',
            'otherDepartment', 'languages', 'referenceName', 'referencePhone', 'sourceChannel', 'priorExperience',
            'guardianConsentName', 'guardianConsentRelation', 'guardianConsentPhone', 'signedName', 'signedPlace'];
        const updates = {};
        for (const field of allowed) if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) updates[field] = req.body[field];
        if (updates.email) { updates.email = String(updates.email).trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(updates.email)) return res.status(400).json({ message: 'Please enter a valid email address.' }); }
        if (updates.fullName !== undefined) { updates.fullName = String(updates.fullName || '').trim(); if (updates.fullName.length < 3) return res.status(400).json({ message: 'Please enter the applicant name.' }); }
        if (updates.startDate !== undefined) updates.startDate = String(updates.startDate || '').trim() || null;
        if (updates.dateOfBirth !== undefined) updates.dateOfBirth = String(updates.dateOfBirth || '').trim() || null;
        if (updates.pincode !== undefined) updates.pincode = String(updates.pincode || '').trim() || null;
        await application.update(updates);
        return res.json({ status: 'success', message: 'Internship application updated.', data: application });
    } catch (error) { console.error('❌ Internship update error:', error); return res.status(500).json({ message: 'Unable to update internship application.' }); }
});

// Issuing a document is the office's act: nothing reaches the intern's login
// until one of these runs, and withdrawing it takes the document away again.
router.post('/admin/internships/:id/issue', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        const key = String(req.body?.document || '');
        const spec = DOCUMENTS[key];
        if (!spec) return res.status(400).json({ message: 'Unknown document type.' });
        if (['id', 'letter', 'assignment'].includes(key) && application.status === 'rejected') {
            return res.status(409).json({ message: 'A rejected application cannot receive documents. Change the status first.' });
        }
        if (key === 'certificate' && !application.internId) {
            return res.status(409).json({ message: 'Issue the intern ID card before the completion certificate.' });
        }
        if (application[spec.field]) return res.status(409).json({ message: `${spec.label} is already issued (${application[spec.field]}).` });

        const now = new Date();
        const updates = { [spec.field]: code(spec.prefix, await documentSerial(application), now), [spec.issuedAt]: now };
        if (key === 'id') { updates.status = 'selected'; updates.selectedAt = application.selectedAt || now; }
        if (key === 'letter') { updates.status = 'selected'; updates.selectedAt = application.selectedAt || now; }
        if (key === 'certificate') { updates.status = 'completed'; updates.completedAt = now; }
        if (req.body?.supervisor !== undefined) updates.supervisor = String(req.body.supervisor || '').trim() || null;
        if (req.body?.validFrom) updates.validFrom = String(req.body.validFrom).slice(0, 10);
        if (req.body?.validTill) updates.validTill = String(req.body.validTill).slice(0, 10);
        await application.update(updates);
        return res.json({ status: 'success', message: `${spec.label} issued.`, data: application });
    } catch (error) { console.error('❌ Internship issue error:', error); return res.status(500).json({ message: 'Unable to issue the document.' }); }
});

// ---- Identity verification slip (office) ---------------------------------
// The applicant shows the original identity document at joining — in person or
// on a video call — and the office records only the document type, the last four
// digits and the checks made. No copy, scan or photo is stored.
const ID_TYPES = new Set(['voter', 'dl', 'passport', 'aadhaar', 'other']);
const VER_STATUS = new Set(['complete', 'incomplete', 'rejected']);

const verificationPayload = (body = {}) => {
    const str = (v, max = 200) => String(v == null ? '' : v).trim().slice(0, max) || null;
    const bool = (v) => (v === true || v === 'true' ? true : v === false || v === 'false' ? false : null);
    const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : null);
    return {
        applicantName: str(body.applicantName, 120),
        programme: str(body.programme, 60),
        department: str(body.department, 60),
        joiningDate: date(body.joiningDate),
        medium: body.medium === 'inperson' ? 'inperson' : 'online',
        verifiedOn: date(body.verifiedOn),
        verifiedTime: str(body.verifiedTime, 40),
        platform: str(body.platform, 120),
        idType: ID_TYPES.has(String(body.idType || '')) ? String(body.idType) : null,
        idOther: str(body.idOther, 60),
        idLast4: (String(body.idLast4 || '').replace(/\D/g, '').slice(-4)) || null,
        nameMatch: bool(body.nameMatch),
        photoMatch: bool(body.photoMatch),
        ageMatch: bool(body.ageMatch),
        addressMatch: bool(body.addressMatch),
        signatureMatch: bool(body.signatureMatch),
        discrepancy: str(body.discrepancy, 600),
        consentAccepted: bool(body.consentAccepted),
        verifierName: str(body.verifierName, 120),
        verifierDesignation: str(body.verifierDesignation, 80),
        status: VER_STATUS.has(String(body.status || '')) ? String(body.status) : 'complete',
        recordedOn: date(body.recordedOn),
        recordedBy: str(body.recordedBy, 120),
        officeNote: str(body.officeNote, 600),
    };
};

const nextVerificationNo = async () => {
    const yy = String(new Date().getFullYear()).slice(-2);
    const prefix = `SSF/VER/${yy}/`;
    const count = await InternshipVerification.count({ where: { verificationNo: { [Op.like]: `${prefix}%` } } });
    return `${prefix}${String(count + 1).padStart(4, '0')}`;
};

router.get('/admin/verifications', requireAdminAuth, async (_req, res) => {
    try {
        const rows = await InternshipVerification.findAll({ order: [['createdAt', 'DESC']], limit: 300 });
        return res.json({ status: 'success', data: rows });
    } catch (error) {
        console.error('❌ Verification list error:', error.message);
        return res.status(500).json({ message: 'Unable to load verification slips.' });
    }
});

router.get('/admin/internships/:id/verification', requireAdminAuth, async (req, res) => {
    try {
        const row = await InternshipVerification.findOne({ where: { applicationId: req.params.id }, order: [['createdAt', 'DESC']] });
        return res.json({ status: 'success', data: row });
    } catch (error) {
        console.error('❌ Verification read error:', error.message);
        return res.status(500).json({ message: 'Unable to load the verification slip.' });
    }
});

router.post('/admin/internships/:id/verification', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        const payload = verificationPayload(req.body || {});
        if (!payload.applicantName) return res.status(400).json({ message: 'Applicant name is required on the slip.' });
        if (payload.idLast4 && payload.idLast4.length !== 4) return res.status(400).json({ message: 'Enter only the last four digits of the identity document.' });
        const existing = await InternshipVerification.findOne({ where: { applicationId: application.id }, order: [['createdAt', 'DESC']] });
        const data = {
            ...payload,
            applicationId: application.id,
            applicationNo: application.applicationNo || null,
            recordedOn: payload.recordedOn || new Date().toISOString().slice(0, 10),
        };
        if (existing) {
            await existing.update({ ...data, verificationNo: existing.verificationNo || await nextVerificationNo() });
            return res.json({ status: 'success', message: 'Verification slip updated.', data: existing });
        }
        const created = await InternshipVerification.create({ ...data, verificationNo: await nextVerificationNo() });
        return res.status(201).json({ status: 'success', message: 'Verification slip issued.', data: created });
    } catch (error) {
        console.error('❌ Verification save error:', error);
        if (databaseUnavailableResponse(res, error)) return;
        return res.status(500).json({ message: 'Unable to save the verification slip.' });
    }
});

router.delete('/admin/internships/:id/issue/:document', requireAdminAuth, async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        const spec = DOCUMENTS[String(req.params.document)];
        if (!spec) return res.status(400).json({ message: 'Unknown document type.' });
        if (!application[spec.field]) return res.status(409).json({ message: `${spec.label} is not issued.` });
        const updates = { [spec.field]: null, [spec.issuedAt]: null };
        // A certificate cannot outlive the intern ID, and a withdrawn ID takes the
        // whole internship record back to "reviewed".
        if (spec.field === 'internId') {
            updates.status = 'reviewed';
            updates.completionCertId = null; updates.certIssuedAt = null;
            updates.joiningLetterId = null; updates.letterIssuedAt = null;
            updates.assignmentId = null; updates.assignmentIssuedAt = null;
        }
        if (spec.field === 'completionCertId') updates.status = 'selected';
        await application.update(updates);
        return res.json({ status: 'success', message: `${spec.label} withdrawn.`, data: application });
    } catch (error) { console.error('❌ Internship withdraw error:', error); return res.status(500).json({ message: 'Unable to withdraw the document.' }); }
});

const removeStoredFile = (storedPath) => { if (!storedPath) return; const filePath = path.join(__dirname, '..', String(storedPath).replace(/^\/+/, '')); try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (error) { console.warn('Internship upload cleanup failed:', error.message); } };
const deleteInternship = async (req, res) => {
    try {
        const application = await InternshipApplication.findByPk(req.params.id);
        if (!application) return res.status(404).json({ message: 'Internship application not found.' });
        removeStoredFile(application.resumePath); removeStoredFile(application.profilePhotoPath); removeStoredFile(application.nocPath); removeStoredFile(application.idDocumentPath);
        await application.destroy();
        return res.json({ status: 'success', message: 'Internship application deleted permanently.' });
    } catch (error) { console.error('❌ Internship delete error:', error); return res.status(500).json({ message: 'Unable to delete internship application.' }); }
};
router.delete('/admin/internships/:id', requireAdminAuth, deleteInternship);
router.post('/admin/internships/:id/delete', requireAdminAuth, deleteInternship);
module.exports = router;
