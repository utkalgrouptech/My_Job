import type { Achievement, Certification, Education, Experience, Project } from '@/lib/store';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** Anything with a date range: experience and education entries. */
export type Dated = { start: string; end: string; current: boolean };

/* ------------------------------------------------------------------ dates */

/** "2024-03" → "Mar 2024", "2024" → "2024". */
export function formatMonth(d: string): string {
  const [y, m] = d.split('-');
  if (!y) return '';
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
}

/** "Mar 2024 – Present" */
export function formatRange(e: Dated): string {
  const start = formatMonth(e.start);
  const end = e.current ? 'Present' : formatMonth(e.end);
  if (!start) return end;
  return end ? `${start} – ${end}` : start;
}

/** Months since year 0; a missing month counts as January. */
const toMonths = (d: string) => {
  const [y, m] = d.split('-');
  return Number(y) * 12 + (m ? Number(m) - 1 : 0);
};
const nowMonths = () => {
  const now = new Date();
  return now.getFullYear() * 12 + now.getMonth();
};

/** "1 yr 4 mos" (counting both the first and the last month). */
export function formatDuration(e: Dated): string {
  // Year-only dates (from old free-text entries) are too vague for a duration.
  if (!e.start.includes('-') || (!e.current && !e.end.includes('-'))) return '';
  const total = (e.current ? nowMonths() : toMonths(e.end)) - toMonths(e.start) + 1;
  if (!Number.isFinite(total) || total <= 0) return '';
  const y = Math.floor(total / 12);
  const m = total % 12;
  const parts = [];
  if (y) parts.push(`${y} yr${y > 1 ? 's' : ''}`);
  if (m) parts.push(`${m} mo${m > 1 ? 's' : ''}`);
  return parts.join(' ');
}

/** Ongoing entries first, then newest start date first. */
export function sortByDate<T extends Dated>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    if (a.current !== b.current) return a.current ? -1 : 1;
    return (b.start ? toMonths(b.start) : 0) - (a.start ? toMonths(a.start) : 0);
  });
}

/** Date checks shared by both kinds of entry. Returns an error message or ''. */
function validateDates(e: Dated, currentLabel: string, allowFutureEnd: boolean): string {
  if (!e.start) return 'Please select the start date.';
  if (!e.current && !e.end) return `Please select the end date, or tick "${currentLabel}".`;
  if (!e.current && toMonths(e.end) < toMonths(e.start)) return 'End date cannot be before the start date.';
  if (toMonths(e.start) > nowMonths()) return 'Start date cannot be in the future.';
  if (!allowFutureEnd && !e.current && toMonths(e.end) > nowMonths()) return 'End date cannot be in the future.';
  return '';
}

/**
 * Splits one line of old free text, "First part, Second part (2019 - 2023)",
 * into its pieces. The year range is optional; "Present" marks an ongoing entry.
 */
function parseLegacyLine(line: string) {
  const dates = line.match(/\(\s*(\d{4})\s*[-–]\s*(\d{4}|present|current|now)\s*\)\s*$/i);
  const rest = (dates ? line.slice(0, dates.index) : line).trim();
  const comma = rest.indexOf(',');
  const current = !!dates && !/^\d{4}$/.test(dates[2]);
  return {
    first: comma >= 0 ? rest.slice(0, comma).trim() : rest,
    second: comma >= 0 ? rest.slice(comma + 1).trim() : '',
    start: dates?.[1] ?? '',
    end: dates && !current ? dates[2] : '',
    current,
  };
}
/** "Title, Place (Range)", leaving out whatever is empty. */
const summaryLine = (title: string, place: string, e: Dated) => {
  const range = formatRange(e);
  return [title, place].filter(Boolean).join(', ') + (range ? ` (${range})` : '');
};
const lines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

/* ------------------------------------------------------------- experience */

export const CURRENT_JOB_LABEL = 'I currently work here';

export const emptyExperience = (): Experience => ({
  title: '',
  company: '',
  location: '',
  start: '',
  end: '',
  current: false,
  description: '',
});

/** Returns an error message, or '' when the entry is valid. */
export function validateExperience(e: Experience): string {
  if (!e.title.trim()) return 'Please enter a job title.';
  if (!e.company.trim()) return 'Please enter the company name.';
  return validateDates(e, CURRENT_JOB_LABEL, false);
}

/** Plain-text summary stored in the legacy `experience` field. */
export function experienceSummary(list: Experience[]): string {
  return sortByDate(list)
    .map((e) => summaryLine(e.title, e.company, e))
    .join('\n');
}

/** Old free text ("Role, Company (2023 - 2024)" per line) → entries. */
export function parseLegacyExperience(text: string): Experience[] {
  return lines(text).map((l) => {
    const p = parseLegacyLine(l);
    return { ...emptyExperience(), title: p.first, company: p.second, start: p.start, end: p.end, current: p.current };
  });
}

/** The user's experiences, falling back to their old free-text entry. */
export function experiencesOf(u: { experiences?: Experience[]; experience?: string }): Experience[] {
  if (u.experiences?.length) return u.experiences;
  return u.experience ? parseLegacyExperience(u.experience) : [];
}

/* -------------------------------------------------------------- education */

export const CURRENT_STUDY_LABEL = 'I currently study here';

export const emptyEducation = (): Education => ({
  degree: '',
  school: '',
  field: '',
  grade: '',
  start: '',
  end: '',
  current: false,
  description: '',
});

/** "B.Tech in Computer Science" */
export const degreeTitle = (e: Education) => (e.field ? `${e.degree} in ${e.field}` : e.degree);

/** Returns an error message, or '' when the entry is valid. Expected graduation may be in the future. */
export function validateEducation(e: Education): string {
  if (!e.degree.trim()) return 'Please enter the degree or course.';
  if (!e.school.trim()) return 'Please enter the school, college or university.';
  return validateDates(e, CURRENT_STUDY_LABEL, true);
}

/** Plain-text summary stored in the legacy `education` field. */
export function educationSummary(list: Education[]): string {
  return sortByDate(list)
    .map((e) => summaryLine(degreeTitle(e), e.school, e))
    .join('\n');
}

/** Old free text ("B.Tech in CS, VTU (2019 - 2023)" per line) → entries. */
export function parseLegacyEducation(text: string): Education[] {
  return lines(text).map((l) => {
    const p = parseLegacyLine(l);
    // "B.Tech in Computer Science" → degree "B.Tech", field "Computer Science"
    const m = p.first.match(/^(.+?)\s+in\s+(.+)$/i);
    return {
      ...emptyEducation(),
      degree: m ? m[1] : p.first,
      field: m ? m[2] : '',
      school: p.second,
      start: p.start,
      end: p.end,
      current: p.current,
    };
  });
}

/** The user's education, falling back to their old free-text entry. */
export function educationsOf(u: { educations?: Education[]; education?: string }): Education[] {
  if (u.educations?.length) return u.educations;
  return u.education ? parseLegacyEducation(u.education) : [];
}

/* --------------------------------------------------------- certifications */

export const NO_EXPIRY_LABEL = 'This credential does not expire';

export const emptyCertification = (): Certification => ({
  name: '',
  issuer: '',
  issued: '',
  expires: '',
  noExpiry: false,
  credentialId: '',
  url: '',
  description: '',
});

/** True once the expiry month has passed. */
export const isExpired = (c: Certification) => !c.noExpiry && !!c.expires && toMonths(c.expires) < nowMonths();

/** "Issued Mar 2024 · Expires Mar 2027" / "Issued Mar 2024 · No expiry" / "Issued … · Expired Mar 2023" */
export function certificationDates(c: Certification): string {
  const parts = [];
  if (c.issued) parts.push(`Issued ${formatMonth(c.issued)}`);
  if (c.noExpiry) parts.push('No expiry');
  else if (c.expires) parts.push(`${isExpired(c) ? 'Expired' : 'Expires'} ${formatMonth(c.expires)}`);
  return parts.join(' · ');
}

/** Newest issued first. */
export function sortCertifications(list: Certification[]): Certification[] {
  return [...list].sort((a, b) => (b.issued ? toMonths(b.issued) : 0) - (a.issued ? toMonths(a.issued) : 0));
}

/** Returns an error message, or '' when the entry is valid. */
export function validateCertification(c: Certification): string {
  if (!c.name.trim()) return 'Please enter the certification name.';
  if (!c.issuer.trim()) return 'Please enter the issuing organization.';
  if (!c.issued) return 'Please select the issue date.';
  if (toMonths(c.issued) > nowMonths()) return 'Issue date cannot be in the future.';
  if (!c.noExpiry && !c.expires) return `Please select the expiry date, or tick "${NO_EXPIRY_LABEL}".`;
  if (!c.noExpiry && toMonths(c.expires) < toMonths(c.issued)) return 'Expiry date cannot be before the issue date.';
  const url = c.url.trim();
  if (url && !/^https?:\/\/\S+\.\S+$/i.test(url)) return 'Credential link must start with http:// or https://';
  return '';
}

/* --------------------------------------------------------------- projects */

export const ONGOING_PROJECT_LABEL = 'This project is ongoing';

export const emptyProject = (): Project => ({
  name: '',
  role: '',
  tech: '',
  url: '',
  start: '',
  end: '',
  current: false,
  description: '',
});

/** Returns an error message, or '' when the entry is valid. */
export function validateProject(p: Project): string {
  if (!p.name.trim()) return 'Please enter the project name.';
  const err = validateDates(p, ONGOING_PROJECT_LABEL, false);
  if (err) return err;
  const url = p.url.trim();
  if (url && !/^https?:\/\/\S+\.\S+$/i.test(url)) return 'Project link must start with http:// or https://';
  return '';
}

/* ----------------------------------------------------------- achievements */

export const emptyAchievement = (): Achievement => ({
  title: '',
  issuer: '',
  date: '',
  url: '',
  description: '',
});

/** Newest first. */
export function sortAchievements(list: Achievement[]): Achievement[] {
  return [...list].sort((a, b) => (b.date ? toMonths(b.date) : 0) - (a.date ? toMonths(a.date) : 0));
}

/** Returns an error message, or '' when the entry is valid. */
export function validateAchievement(a: Achievement): string {
  if (!a.title.trim()) return 'Please enter the achievement title.';
  if (!a.date) return 'Please select when you received it.';
  if (toMonths(a.date) > nowMonths()) return 'Date cannot be in the future.';
  const url = a.url.trim();
  if (url && !/^https?:\/\/\S+\.\S+$/i.test(url)) return 'Link must start with http:// or https://';
  return '';
}
