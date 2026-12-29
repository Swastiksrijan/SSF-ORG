// Donation confirmation, shared by the Razorpay callback and the reconciler.
//
// The callback only fires when the donor comes back to the site after paying. A
// donor who pays inside the UPI app and closes the tab never triggers it, so the
// record stayed `pending` and the campaign bar never moved. The reconciler asks
// Razorpay about each recent pending link instead of waiting to be told.
const { Op } = require('sequelize');
const Donor = require('../models/Donor');
const identity = require('./identityService');
const { sendMail } = require('./mailer');

// Never reuse a donor number: the next one is the highest already issued plus
// one, so a deleted record cannot cause a duplicate ID.
const getDonorNumber = async (date = new Date()) => identity.nextDonorId(Donor, date);

// A donation certificate is issued once the payment is confirmed. Its ID is
// derived from the donor's own number so the certificate and the receipt stay
// linked to the same person without a second sequence.
const donorCertificateId = (donor) => (donor.donorId ? String(donor.donorId).replace('SSF-DON-', 'SSF-DONCERT-') : null);

const markDonationPaid = async (donor, paymentId) => {
    const updates = {
        paymentStatus: 'paid',
        paymentMode: 'Razorpay',
        paymentId: String(paymentId || '').slice(0, 100) || null
    };
    if (!donor.certId) {
        if (!donor.donorId) updates.donorId = await getDonorNumber();
        updates.certId = donorCertificateId({ donorId: updates.donorId || donor.donorId });
    }
    await donor.update(updates);
    if (donor.email) {
        try {
            await sendMail({
                to: donor.email,
                replyTo: process.env.EMAIL_USER || undefined,
                subject: `Donation received — ${donor.donorId || ''}`.trim(),
                text: `Dear ${donor.fullName},\n\nYour donation of ₹${Number(donor.amount || 0).toLocaleString('en-IN')} has been received and recorded.\n\nDonor Reference: ${donor.donorId || '—'}\nReceipt Reference: ${donor.certId || '—'}\nPurpose: ${donor.donationPurpose || 'General Donation'}\nPayment: Razorpay (${updates.paymentId || paymentId})\n\n80G: the Samiti holds provisional 80G approval for FY 2025-26 and 2026-27; final approval has been applied for.\n\nFor any correction, reply to this email.\n\nRegards,\nSwastik Srijan Foundation Samiti\nhttps://swastiksrijan.org/`
            });
        } catch (emailError) {
            console.error('Donation receipt email failed:', emailError.message);
        }
    }
    return donor;
};

const razorpayAuthorization = () => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) return null;
    return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
};

const paymentIdOf = (link) => {
    const first = Array.isArray(link?.payments) ? link.payments[0] : null;
    if (!first) return null;
    return typeof first === 'string' ? first : first.payment_id || first.id || null;
};

/**
 * Confirm recent pending donations by asking Razorpay for the link's real status.
 * @param {{days?: number, limit?: number, fetchImpl?: Function}} options
 * @returns {Promise<{checked: number, confirmed: number, ids: string[]}>}
 */
async function reconcilePendingDonations({ days = 7, limit = 25, fetchImpl = globalThis.fetch } = {}) {
    const authorization = razorpayAuthorization();
    if (!authorization) return { checked: 0, confirmed: 0, ids: [], skipped: 'not-configured' };

    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const pending = await Donor.findAll({
        where: {
            paymentStatus: 'pending',
            paymentLinkId: { [Op.ne]: null },
            createdAt: { [Op.gte]: since }
        },
        order: [['createdAt', 'DESC']],
        limit
    });

    let confirmed = 0;
    const ids = [];
    for (const donor of pending) {
        let link;
        try {
            const response = await fetchImpl(`https://api.razorpay.com/v1/payment_links/${encodeURIComponent(donor.paymentLinkId)}`, {
                headers: { Authorization: authorization }
            });
            if (!response.ok) continue;
            link = await response.json();
        } catch (error) {
            console.error('Donation reconcile lookup failed:', error.message);
            continue;
        }
        if (String(link?.status) !== 'paid') continue;
        await markDonationPaid(donor, paymentIdOf(link) || donor.paymentId);
        confirmed += 1;
        ids.push(donor.donorId || donor.id);
    }
    if (confirmed) console.log(`✅ Donation reconciler confirmed ${confirmed}: ${ids.join(', ')}`);
    return { checked: pending.length, confirmed, ids };
}

module.exports = { getDonorNumber, donorCertificateId, markDonationPaid, razorpayAuthorization, reconcilePendingDonations };
