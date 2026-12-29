// Campaign goals shown before the live API answers. The authoritative copy is
// backend_node/data/campaigns.js — keep slugs, goals and purposes in step.
export const DONATION_PURPOSE = {
  "education-dadar-pilot": "Education & Digital Education",
  "skill-livelihood": "Skill Development & Livelihood",
  "health-wellbeing": "Health & Well-being",
  "women-child": "Women & Child Development",
  "environment": "Environment & Conservation",
  "agriculture-rural": "Agriculture & Rural Development",
  "social-awareness": "Social Justice & Awareness",
};

const GOALS = {
  "education-dadar-pilot": 100000,
  "skill-livelihood": 150000,
  "health-wellbeing": 75000,
  "women-child": 100000,
  "environment": 50000,
  "agriculture-rural": 125000,
  "social-awareness": 50000,
};

const seed = (slug, status, titleHi, titleEn) => {
  const goalAmount = GOALS[slug] || 0;
  return {
    slug,
    status,
    titleHi,
    titleEn,
    goalAmount,
    goalPublished: goalAmount > 0,
    raised: 0,
    remaining: goalAmount,
    percent: 0,
    donors: 0,
  };
};

export const CAMPAIGN_FALLBACK = {
  generatedAt: null,
  campaigns: [
    seed("education-dadar-pilot", "active", "दादर शिक्षा अभियान — हर बच्चे के लिए सीखना", "Education for Every Child — Dadar Pilot"),
    seed("skill-livelihood", "planned", "कौशल एवं स्वरोजगार", "Skills & Rural Livelihoods"),
    seed("health-wellbeing", "planned", "स्वास्थ्य एवं कल्याण", "Health & Well-being"),
    seed("women-child", "planned", "महिला एवं बाल विकास", "Women & Child Development"),
    seed("environment", "planned", "पर्यावरण एवं संरक्षण", "Environment & Conservation"),
    seed("agriculture-rural", "planned", "कृषि एवं ग्रामीण विकास", "Agriculture & Rural Development"),
    seed("social-awareness", "planned", "सामाजिक जागरूकता एवं युवा", "Social Justice & Awareness"),
  ],
  overall: {
    goalAmount: Object.values(GOALS).reduce((sum, value) => sum + value, 0),
    goalPublished: true,
    raised: 0,
    remaining: Object.values(GOALS).reduce((sum, value) => sum + value, 0),
    percent: 0,
    donations: 0,
  },
};

export const findCampaign = (data, slug) =>
  (data?.campaigns || []).find((campaign) => campaign.slug === slug) || null;
