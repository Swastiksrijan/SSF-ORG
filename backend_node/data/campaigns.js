// Public campaigns and their collection goals.
//
// `goalAmount` is the published budget for the campaign in rupees. These are the
// campaign budgets the owner approved for the public page — edit the number here
// and every progress bar on /Campaign follows. Set 0 to show "goal being prepared"
// instead of a percentage.
//
// `purposes` must use the exact donation-purpose strings the donor form offers
// (see src/components/DonorForm.jsx). A confirmed payment is counted for a
// campaign when its donationPurpose matches one of them, so only change these
// two lists together.
module.exports = [
    {
        slug: 'education-dadar-pilot',
        status: 'active',
        titleHi: 'दादर शिक्षा अभियान — हर बच्चे के लिए सीखना',
        titleEn: 'Education for Every Child — Dadar Pilot',
        goalAmount: 100000,
        purposes: ['Education & Digital Education']
    },
    {
        slug: 'skill-livelihood',
        status: 'planned',
        titleHi: 'कौशल एवं स्वरोजगार',
        titleEn: 'Skills & Rural Livelihoods',
        goalAmount: 150000,
        purposes: ['Skill Development & Livelihood']
    },
    {
        slug: 'health-wellbeing',
        status: 'planned',
        titleHi: 'स्वास्थ्य एवं कल्याण',
        titleEn: 'Health & Well-being',
        goalAmount: 75000,
        purposes: ['Health & Well-being']
    },
    {
        slug: 'women-child',
        status: 'planned',
        titleHi: 'महिला एवं बाल विकास',
        titleEn: 'Women & Child Development',
        goalAmount: 100000,
        purposes: ['Women & Child Development']
    },
    {
        slug: 'environment',
        status: 'planned',
        titleHi: 'पर्यावरण एवं संरक्षण',
        titleEn: 'Environment & Conservation',
        goalAmount: 50000,
        purposes: ['Environment & Conservation']
    },
    {
        slug: 'agriculture-rural',
        status: 'planned',
        titleHi: 'कृषि एवं ग्रामीण विकास',
        titleEn: 'Agriculture & Rural Development',
        goalAmount: 125000,
        purposes: ['Agriculture & Rural Development']
    },
    {
        slug: 'social-awareness',
        status: 'planned',
        titleHi: 'सामाजिक जागरूकता एवं युवा',
        titleEn: 'Social Justice & Awareness',
        goalAmount: 50000,
        purposes: ['Social Justice & Awareness']
    }
];
