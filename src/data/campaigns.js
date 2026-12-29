// Campaign goals shown before the live API answers. The backend keeps the
// authoritative copy (backend_node/data/campaigns.js); keep the slugs, goals and
// purposes in step with it.
export const DONATION_PURPOSE = {
  "education-dadar-pilot": "Education & Digital Education",
  "skill-livelihood": "Skill Development & Livelihood",
  "health-wellbeing": "Health & Well-being",
  "women-child": "Women & Child Development",
  "environment": "Environment & Conservation",
  "agriculture-rural": "Agriculture & Rural Development",
  "social-awareness": "Social Justice & Awareness",
};

const goal = 100000;

export const CAMPAIGN_FALLBACK = {
  generatedAt: null,
  campaigns: [
    {
      slug: "education-dadar-pilot",
      status: "active",
      titleHi: "दादर शिक्षा अभियान — हर बच्चे के लिए सीखना",
      titleEn: "Education for Every Child — Dadar Pilot",
      goalAmount: goal,
      goalPublished: true,
      raised: 0,
      remaining: goal,
      percent: 0,
      donors: 0,
    },
  ],
  overall: {
    goalAmount: goal,
    goalPublished: true,
    raised: 0,
    remaining: goal,
    percent: 0,
    donations: 0,
  },
};

export const findCampaign = (data, slug) =>
  (data?.campaigns || []).find((campaign) => campaign.slug === slug) || null;
