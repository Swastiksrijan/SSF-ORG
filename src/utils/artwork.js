// Code-drawn artwork that stands in for stock photography.
//
// Every scene is a small SVG built here, encoded as a data URI, so an ordinary
// <img> tag keeps working: no network request, nothing to break, and no stock
// photo pretending to be an SSF moment. Usage:
//
//   import { artUrl } from "../utils/artwork";
//   <img src={artUrl("education")} alt="..." />

const NAVY = "#12345A";
const DEEP = "#0B2942";
const GREEN = "#176447";
const GREEN_LIGHT = "#2E8B62";
const GOLD = "#F7A814";
const CREAM = "#EAF0F6";
const WHITE = "#FFFFFF";

const sun = (cx = 292, cy = 62, r = 30, color = GOLD) =>
  `<circle cx="${cx}" cy="${cy}" r="${r + 22}" fill="${color}" opacity="0.14"/>` +
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" opacity="0.9"/>`;

const hills = (back = GREEN_LIGHT, front = GREEN) =>
  `<path d="M0 150 L70 108 L140 150 L210 104 L280 150 L320 122 L320 200 L0 200 Z" fill="${back}" opacity="0.55"/>` +
  `<path d="M0 172 L60 140 L130 176 L200 138 L260 172 L320 146 L320 200 L0 200 Z" fill="${front}" opacity="0.85"/>`;

const MOTIFS = {
  education: `<rect x="94" y="74" width="34" height="46" rx="4" fill="${WHITE}"/>
    <rect x="128" y="74" width="34" height="46" rx="4" fill="${CREAM}"/>
    <rect x="125" y="72" width="6" height="50" rx="3" fill="${GOLD}"/>
    <path d="M102 86 H118 M102 96 H118 M102 106 H110" stroke="${NAVY}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>
    <path d="M136 86 H152 M136 96 H152 M136 106 H144" stroke="${NAVY}" stroke-width="2.4" stroke-linecap="round" opacity="0.45"/>`,
  people: [-44, 0, 44].map((dx, i) => `<g transform="translate(${160 + dx} ${i === 1 ? 130 : 140})">
      <circle cx="0" cy="-34" r="12" fill="${i === 1 ? GOLD : NAVY}"/>
      <path d="M-16 6 C-16 -12 16 -12 16 6 L16 20 L-16 20 Z" fill="${i === 1 ? GOLD : NAVY}"/></g>`).join(""),
  community: [-44, 0, 44].map((dx, i) => `<g transform="translate(${160 + dx} ${i === 1 ? 130 : 140})">
      <circle cx="0" cy="-34" r="12" fill="${i === 1 ? WHITE : GOLD}"/>
      <path d="M-16 6 C-16 -12 16 -12 16 6 L16 20 L-16 20 Z" fill="${i === 1 ? WHITE : GOLD}"/></g>`).join(""),
  environment: `<path d="M160 150 C158 122 138 112 120 116 C124 138 142 148 160 150 Z" fill="${GREEN_LIGHT}"/>
    <path d="M160 150 C162 120 182 108 202 112 C198 136 178 148 160 150 Z" fill="${GREEN}"/>
    <rect x="157" y="150" width="6" height="34" rx="3" fill="${DEEP}" opacity="0.8"/>`,
  care: `<path d="M160 162 C118 132 120 96 144 96 C154 96 160 104 160 112 C160 104 166 96 176 96 C200 96 202 132 160 162 Z" fill="${GOLD}"/>`,
  donation: `<circle cx="160" cy="128" r="36" fill="${GOLD}" opacity="0.18"/><circle cx="160" cy="128" r="26" fill="${WHITE}"/>
    <path d="M150 116 H172 M150 124 H172 M164 116 C164 130 158 134 150 136 L168 144" stroke="${GREEN}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  partnership: `<rect x="108" y="120" width="44" height="24" rx="10" fill="${NAVY}"/><rect x="168" y="120" width="44" height="24" rx="10" fill="${GREEN}"/>
    <circle cx="160" cy="132" r="13" fill="${GOLD}"/>`,
  digital: `<rect x="122" y="98" width="76" height="50" rx="6" fill="${NAVY}"/><rect x="128" y="104" width="64" height="38" rx="3" fill="${CREAM}"/>
    <path d="M136 120 H164 M136 128 H172 M136 136 H156" stroke="${GREEN}" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="112" y="148" width="96" height="8" rx="4" fill="${DEEP}"/>`,
  movement: `<path d="M126 112 L178 96 L178 152 L126 136 Z" fill="${GOLD}"/><rect x="114" y="110" width="16" height="28" rx="6" fill="${NAVY}"/>
    <path d="M186 108 C200 118 200 134 186 144" stroke="${GREEN}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M194 98 C214 114 214 138 194 154" stroke="${GREEN}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.6"/>`,
  livestock: `<ellipse cx="160" cy="132" rx="46" ry="26" fill="${CREAM}"/><circle cx="120" cy="118" r="17" fill="${CREAM}"/>
    <circle cx="114" cy="114" r="4" fill="${NAVY}"/><path d="M130 104 C134 94 142 94 144 102" stroke="${GOLD}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="166" cy="136" rx="12" ry="8" fill="#D6B56D" opacity="0.7"/><path d="M140 156 L140 170 M174 156 L174 170" stroke="${NAVY}" stroke-width="4" stroke-linecap="round"/>`,
  health: `<circle cx="160" cy="128" r="34" fill="${WHITE}" opacity="0.9"/>
    <path d="M146 110 C146 134 154 142 160 142 C166 142 174 134 174 110" stroke="${GREEN}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="160" cy="146" r="6" fill="${GOLD}"/>`,
  safety: `<path d="M160 94 L190 106 V130 C190 148 174 158 160 164 C146 158 130 148 130 130 V106 Z" fill="${NAVY}" opacity="0.9"/>
    <path d="M150 130 L158 138 L172 122" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  legal: `<rect x="158" y="98" width="4" height="56" rx="2" fill="${NAVY}"/><rect x="130" y="94" width="60" height="5" rx="2.5" fill="${NAVY}"/>
    <path d="M130 98 L116 128 H144 Z" fill="${GREEN}" opacity="0.85"/><path d="M190 98 L176 128 H204 Z" fill="${GOLD}" opacity="0.9"/>
    <rect x="138" y="154" width="44" height="6" rx="3" fill="${DEEP}"/>`,
};

const SKIES = {
  education: [NAVY, "#1C4A75"],
  people: [DEEP, NAVY],
  community: [GREEN, GREEN_LIGHT],
  environment: ["#0F3B2A", GREEN],
  care: ["#4A1D2B", "#8C2F45"],
  donation: [NAVY, "#1F5C8B"],
  partnership: ["#123A56", "#1B6B63"],
  digital: [DEEP, "#245A82"],
  movement: ["#5A3A0B", "#A8741A"],
  livestock: ["#2F4A2A", "#4C7A3F"],
  health: ["#123A56", GREEN_LIGHT],
  safety: ["#1B2E44", "#33587A"],
  legal: ["#1F2B3A", "#3D5570"],
};

export const ART_THEMES = Object.keys(MOTIFS);

const cache = {};

export function artUrl(theme = "people") {
  const key = MOTIFS[theme] ? theme : "people";
  if (cache[key]) return cache[key];
  const [top, bottom] = SKIES[key];
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="${top}"/><stop offset="100%" stop-color="${bottom}"/></linearGradient></defs>` +
    `<rect width="320" height="200" fill="url(#g)"/>` +
    sun() +
    hills() +
    `<circle cx="60" cy="70" r="3" fill="${WHITE}" opacity="0.5"/>` +
    `<circle cx="250" cy="34" r="2.5" fill="${WHITE}" opacity="0.45"/>` +
    `<circle cx="210" cy="96" r="2" fill="${WHITE}" opacity="0.35"/>` +
    MOTIFS[key] +
    `<rect y="186" width="320" height="14" fill="${DEEP}" opacity="0.28"/>` +
    `</svg>`;
  cache[key] = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  return cache[key];
}
