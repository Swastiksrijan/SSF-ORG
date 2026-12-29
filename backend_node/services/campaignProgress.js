// Pure helpers behind GET /api/public/campaigns. Kept free of database access so
// the arithmetic (raised, remaining, percentage) can be tested directly.

const normalise = (value) => String(value || '').trim().toLowerCase();

const matchesPurpose = (campaignPurposes, recordPurpose) => {
    const purpose = normalise(recordPurpose);
    if (!purpose) return false;
    return campaignPurposes.some((candidate) => {
        const target = normalise(candidate);
        return target && (purpose === target || purpose.includes(target) || target.includes(purpose));
    });
};

const toAmount = (value) => {
    const amount = Number(value);
    return Number.isFinite(amount) ? amount : 0;
};

const round = (value) => Math.round(value * 100) / 100;

/**
 * @param {Array} campaigns  campaign definitions from data/campaigns.js
 * @param {Array<{donationPurpose: string, amount: number|string}>} paidRecords
 *        confirmed (paymentStatus === 'paid') donor records
 */
function buildCampaignProgress(campaigns, paidRecords) {
    const records = Array.isArray(paidRecords) ? paidRecords : [];

    const list = campaigns.map((campaign) => {
        const matched = records.filter((record) => matchesPurpose(campaign.purposes || [], record.donationPurpose));
        const raised = round(matched.reduce((sum, record) => sum + toAmount(record.amount), 0));
        const goalAmount = round(toAmount(campaign.goalAmount));
        const goalPublished = goalAmount > 0;
        const remaining = goalPublished ? Math.max(round(goalAmount - raised), 0) : null;
        const percent = goalPublished ? Math.min(round((raised / goalAmount) * 100), 100) : null;

        return {
            slug: campaign.slug,
            status: campaign.status || 'planned',
            titleHi: campaign.titleHi,
            titleEn: campaign.titleEn,
            goalAmount: goalPublished ? goalAmount : 0,
            goalPublished,
            raised,
            remaining,
            percent,
            donors: matched.length
        };
    });

    const publishedGoals = list.filter((campaign) => campaign.goalPublished);
    const overallGoal = round(publishedGoals.reduce((sum, campaign) => sum + campaign.goalAmount, 0));
    const overallRaised = round(records.reduce((sum, record) => sum + toAmount(record.amount), 0));

    return {
        campaigns: list,
        overall: {
            goalAmount: overallGoal,
            goalPublished: overallGoal > 0,
            raised: overallRaised,
            remaining: overallGoal > 0 ? Math.max(round(overallGoal - overallRaised), 0) : null,
            percent: overallGoal > 0 ? Math.min(round((overallRaised / overallGoal) * 100), 100) : null,
            donations: records.length
        }
    };
}

module.exports = { buildCampaignProgress, matchesPurpose };
