export const ROLES = {
  FACILITATOR: "FACILITATOR",
  INDIVIDUAL: "INDIVIDUAL",
  BAND: "BAND",
};

export const ROLE_LABELS = {
  FACILITATOR: "Facilitator",
  INDIVIDUAL: "Individual",
  BAND: "Band",
};

export const FACILITATOR_TYPES = {
  INDIVIDUAL: "INDIVIDUAL",
  CHURCH: "CHURCH",
  GROUP: "GROUP",
};

export const FACILITATOR_TYPE_LABELS = {
  INDIVIDUAL: "Individual",
  CHURCH: "Church",
  GROUP: "Group / Organization",
};

// Skills an individual can offer.
export const SKILLS = {
  SINGER: "SINGER",
  INSTRUMENTALIST: "INSTRUMENTALIST",
  SPEAKER: "SPEAKER",
  VOLUNTEER: "VOLUNTEER",
};

export const SKILL_LABELS = {
  SINGER: "Singer",
  INSTRUMENTALIST: "Instrumentalist",
  SPEAKER: "Speaker",
  VOLUNTEER: "Volunteer",
};

// Roles a program can request. Individuals fill a skill; bands fill BAND.
export const PROGRAM_ROLES = {
  ...SKILLS,
  BAND: "BAND",
};

export const PROGRAM_ROLE_LABELS = {
  ...SKILL_LABELS,
  BAND: "Band",
};

export const REGISTRATION_STATUS = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  DECLINED: "DECLINED",
};

export const STATUS_LABELS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  DECLINED: "Declined",
};

export const STATUS_STYLES = {
  PENDING: "bg-amber-100 text-amber-800 ring-amber-600/20",
  CONFIRMED: "bg-emerald-100 text-emerald-800 ring-emerald-600/20",
  DECLINED: "bg-rose-100 text-rose-800 ring-rose-600/20",
};

// Helpers for comma-separated multi-value string fields.
export const toList = (value) =>
  (value || "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

export const fromList = (list) => (list || []).filter(Boolean).join(",");
