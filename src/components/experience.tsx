import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { SkillsEditor } from '@/components/chips-editor';
import { Button, ErrorText, Field, PRIMARY, RED, Select, SkillTags, T, confirmAction } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import {
  CURRENT_JOB_LABEL,
  CURRENT_STUDY_LABEL,
  MONTHS,
  NO_EXPIRY_LABEL,
  ONGOING_PROJECT_LABEL,
  certificationDates,
  degreeTitle,
  emptyAchievement,
  emptyCertification,
  emptyEducation,
  emptyExperience,
  emptyProject,
  formatDuration,
  formatMonth,
  formatRange,
  isExpired,
  sortByDate,
  sortAchievements,
  sortCertifications,
  validateAchievement,
  validateCertification,
  validateEducation,
  validateExperience,
  validateProject,
  type Dated,
} from '@/lib/experience';
import type { Achievement, Certification, Education, Experience, Project } from '@/lib/store';

type IconName = keyof typeof Ionicons.glyphMap;
type Summary = { title: string; subtitle: string; description?: string };
type Tag = { label: string; color: string; bg: string };

/** How a list of entries is ordered, dated and tagged. */
type Kind<E> = {
  sort: (list: E[]) => E[];
  /** The date line, e.g. "Mar 2024 – Present · 1 yr 2 mos". */
  dates: (e: E) => string;
  /** Small coloured tag next to the dates, e.g. "Current". */
  tag?: (e: E) => Tag | null;
  /** Filled timeline dot (ongoing / valid entries). */
  active?: (e: E) => boolean;
};

const GREEN_TAG = { color: '#15803D', bg: '#D5F5E3' };
const RED_TAG = { color: '#B91C1C', bg: '#FDE2E2' };

/** Kind for start/end entries: ongoing first, dates with duration. */
const datedKind = <E extends Dated>(currentLabel: string): Kind<E> => ({
  sort: sortByDate,
  dates: (e) => [formatRange(e), formatDuration(e)].filter(Boolean).join(' · '),
  tag: (e) => (e.current ? { label: currentLabel, ...GREEN_TAG } : null),
  active: (e) => e.current,
});
const experienceKind = datedKind<Experience>('Current');
const educationKind = datedKind<Education>('Pursuing');
const projectKind = datedKind<Project>('Ongoing');
const achievementKind: Kind<Achievement> = {
  sort: sortAchievements,
  dates: (a) => formatMonth(a.date),
  active: () => true,
};
const certificationKind: Kind<Certification> = {
  sort: sortCertifications,
  dates: certificationDates,
  tag: (c) => (isExpired(c) ? { label: 'Expired', ...RED_TAG } : null),
  active: (c) => !isExpired(c),
};

/* =============================================================== timeline */

/** Entries as a vertical timeline, in the kind's order. */
function Timeline<E>({
  items,
  kind,
  describe,
}: {
  items: E[];
  kind: Kind<E>;
  describe: (e: E) => Summary & {
    extra?: string;
    /** Comma-separated values shown as chips (e.g. a project's tech). */
    chips?: string;
    link?: { url: string; label: string } | null;
  };
}) {
  const list = kind.sort(items);
  return (
    <View>
      {list.map((e, i) => {
        const last = i === list.length - 1;
        const s = describe(e);
        const tag = kind.tag?.(e);
        return (
          <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ alignItems: 'center', width: 14 }}>
              <View
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 7,
                  marginTop: 3,
                  backgroundColor: kind.active?.(e) ? PRIMARY : '#fff',
                  borderWidth: 3,
                  borderColor: PRIMARY,
                }}
              />
              {!last ? <View style={{ flex: 1, width: 2, backgroundColor: '#C9D6F5', marginVertical: 2 }} /> : null}
            </View>
            <View style={{ flex: 1, gap: 2, paddingBottom: last ? 0 : 18 }}>
              <T size={15} bold>
                {s.title}
              </T>
              {s.subtitle ? (
                <T size={14} color="#2C3A6B">
                  {s.subtitle}
                </T>
              ) : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <T size={12} muted>
                  {[kind.dates(e), s.extra].filter(Boolean).join(' · ')}
                </T>
                {tag ? (
                  <View style={{ backgroundColor: tag.bg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 1 }}>
                    <T size={11} bold color={tag.color}>
                      {tag.label}
                    </T>
                  </View>
                ) : null}
              </View>
              {s.description ? (
                <T size={13} color="#2C3A6B" style={{ marginTop: 4 }}>
                  {s.description}
                </T>
              ) : null}
              {s.chips ? (
                <View style={{ marginTop: 6 }}>
                  <SkillTags skills={s.chips} />
                </View>
              ) : null}
              {s.link ? (
                <Pressable
                  onPress={() => Linking.openURL(s.link!.url)}
                  accessibilityRole="link"
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4, alignSelf: 'flex-start' }}>
                  <T size={13} bold color={PRIMARY}>
                    {s.link.label}
                  </T>
                  <Ionicons name="open-outline" size={14} color={PRIMARY} />
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function ExperienceTimeline({ items }: { items: Experience[] }) {
  return (
    <Timeline
      items={items}
      kind={experienceKind}
      describe={(e) => ({
        title: e.title,
        subtitle: [e.company, e.location].filter(Boolean).join(' · '),
        description: e.description,
      })}
    />
  );
}

export function EducationTimeline({ items }: { items: Education[] }) {
  return (
    <Timeline
      items={items}
      kind={educationKind}
      describe={(e) => ({
        title: degreeTitle(e),
        subtitle: e.school,
        extra: e.grade,
        description: e.description,
      })}
    />
  );
}

export function CertificationTimeline({ items }: { items: Certification[] }) {
  return (
    <Timeline
      items={items}
      kind={certificationKind}
      describe={(c) => ({
        title: c.name,
        subtitle: c.issuer,
        extra: c.credentialId ? `ID ${c.credentialId}` : '',
        description: c.description,
        link: c.url ? { url: c.url, label: 'Show credential' } : null,
      })}
    />
  );
}

/* ================================================================== forms */

const YEARS = (() => {
  const now = new Date().getFullYear();
  // A few future years for expected graduation dates.
  return Array.from({ length: 56 }, (_, i) => String(now + 5 - i));
})();

/** Month + year pickers bound to a "YYYY-MM" string. */
function MonthYear({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [y, m] = value.split('-');
  const month = m ? MONTHS[Number(m) - 1] : '';
  const set = (year: string, mon: string) => {
    const idx = MONTHS.indexOf(mon as (typeof MONTHS)[number]);
    // Default to January until a month is picked, so the date is always valid.
    onChange(year ? `${year}-${String((idx < 0 ? 0 : idx) + 1).padStart(2, '0')}` : '');
  };
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <View style={{ flex: 1 }}>
        <Select
          label={`${label} month`}
          value={month}
          options={MONTHS}
          placeholder="Month"
          onChange={(v) => set(y || String(new Date().getFullYear()), v)}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Select label={`${label} year`} value={y ?? ''} options={YEARS} placeholder="Year" onChange={(v) => set(v, month)} required />
      </View>
    </View>
  );
}

function CheckRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={22} color={PRIMARY} />
      <T size={14}>{label}</T>
    </Pressable>
  );
}

type FormProps<E> = { initial: E; onSave: (e: E) => void; onCancel: () => void };

/** Form state + the bordered card with Cancel / Save, shared by both forms. */
function useEntryForm<E extends { description: string }>(
  { initial, onSave }: FormProps<E>,
  validate: (e: E) => string,
  /** Trims text and clears fields that don't apply (e.g. end date of an ongoing entry). */
  clean: (e: E) => E,
) {
  const [e, setE] = useState(initial);
  const [error, setError] = useState('');
  const set =
    <K extends keyof E>(k: K) =>
    (v: E[K]) => {
      setError('');
      setE((p) => ({ ...p, [k]: v }));
    };
  const save = () => {
    const err = validate(e);
    if (err) return setError(err);
    onSave(clean({ ...e, description: e.description.trim() }));
  };
  return { e, set, save, error };
}

function FormCard({
  children,
  error,
  onSave,
  onCancel,
}: {
  children: ReactNode;
  error: string;
  onSave: () => void;
  onCancel: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={{ gap: 14, padding: 14, borderRadius: 18, borderWidth: 1.5, borderColor: PRIMARY, backgroundColor: theme.tile }}>
      {children}
      <ErrorText>{error}</ErrorText>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button label="Cancel" variant="secondary" flex onPress={onCancel} />
        <Button label="Save" flex onPress={onSave} />
      </View>
    </View>
  );
}

function ExperienceForm(props: FormProps<Experience>) {
  const { e, set, save, error } = useEntryForm(props, validateExperience, (x) => ({
    ...x,
    title: x.title.trim(),
    company: x.company.trim(),
    location: x.location.trim(),
    end: x.current ? '' : x.end,
  }));
  return (
    <FormCard error={error} onSave={save} onCancel={props.onCancel}>
      <Field label="Job title" required value={e.title} onChangeText={set('title')} placeholder="e.g. Software Developer" />
      <Field label="Company" required value={e.company} onChangeText={set('company')} placeholder="e.g. TechNova Pvt Ltd" />
      <Field label="Location" value={e.location} onChangeText={set('location')} placeholder="City or Remote" />
      <MonthYear label="Start" value={e.start} onChange={set('start')} />
      <CheckRow label={CURRENT_JOB_LABEL} checked={e.current} onChange={set('current')} />
      {!e.current ? <MonthYear label="End" value={e.end} onChange={set('end')} /> : null}
      <Field label="Description" value={e.description} onChangeText={set('description')} multiline placeholder="What did you work on? Key achievements?" />
    </FormCard>
  );
}

function EducationForm(props: FormProps<Education>) {
  const { e, set, save, error } = useEntryForm(props, validateEducation, (x) => ({
    ...x,
    degree: x.degree.trim(),
    school: x.school.trim(),
    field: x.field.trim(),
    grade: x.grade.trim(),
    end: x.current ? '' : x.end,
  }));
  return (
    <FormCard error={error} onSave={save} onCancel={props.onCancel}>
      <Field label="Degree / Course" required value={e.degree} onChangeText={set('degree')} placeholder="e.g. B.Tech, MBA, Class XII" />
      <Field label="Field of study" value={e.field} onChangeText={set('field')} placeholder="e.g. Computer Science" />
      <Field label="School / College / University" required value={e.school} onChangeText={set('school')} placeholder="e.g. VTU Bangalore" />
      <MonthYear label="Start" value={e.start} onChange={set('start')} />
      <CheckRow label={CURRENT_STUDY_LABEL} checked={e.current} onChange={set('current')} />
      {!e.current ? <MonthYear label="End (or expected)" value={e.end} onChange={set('end')} /> : null}
      <Field label="Grade" value={e.grade} onChangeText={set('grade')} placeholder="e.g. 8.4 CGPA or 89%" />
      <Field label="Description" value={e.description} onChangeText={set('description')} multiline placeholder="Projects, activities, achievements" />
    </FormCard>
  );
}

function CertificationForm(props: FormProps<Certification>) {
  const { e, set, save, error } = useEntryForm(props, validateCertification, (x) => ({
    ...x,
    name: x.name.trim(),
    issuer: x.issuer.trim(),
    credentialId: x.credentialId.trim(),
    url: x.url.trim(),
    expires: x.noExpiry ? '' : x.expires,
  }));
  return (
    <FormCard error={error} onSave={save} onCancel={props.onCancel}>
      <Field label="Certification name" required value={e.name} onChangeText={set('name')} placeholder="e.g. AWS Certified Cloud Practitioner" />
      <Field label="Issuing organization" required value={e.issuer} onChangeText={set('issuer')} placeholder="e.g. Amazon Web Services, Coursera" />
      <MonthYear label="Issue" value={e.issued} onChange={set('issued')} />
      <CheckRow label={NO_EXPIRY_LABEL} checked={e.noExpiry} onChange={set('noExpiry')} />
      {!e.noExpiry ? <MonthYear label="Expiry" value={e.expires} onChange={set('expires')} /> : null}
      <Field label="Credential ID" value={e.credentialId} onChangeText={set('credentialId')} placeholder="Optional" />
      <Field
        label="Credential URL"
        value={e.url}
        onChangeText={set('url')}
        placeholder="https://… (link to verify, optional)"
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Field label="Description" value={e.description} onChangeText={set('description')} multiline placeholder="What did you learn? (optional)" />
    </FormCard>
  );
}

/* ================================================================= editor */

/** Add / edit / remove entries one at a time. */
function EntryListEditor<E>({
  kind,
  heading,
  emptyHint,
  noun,
  icon,
  color,
  value,
  onChange,
  onEditingChange,
  summarize,
  newEntry,
  Form,
}: {
  kind: Kind<E>;
  heading: string;
  emptyHint: string;
  noun: string;
  icon: IconName;
  color: string;
  value: E[];
  onChange: (v: E[]) => void;
  onEditingChange?: (editing: boolean) => void;
  summarize: (e: E) => Summary;
  newEntry: () => E;
  Form: (p: FormProps<E>) => ReactNode;
}) {
  const theme = useTheme();
  // index being edited, 'new' while adding, null when no form is open
  const [editing, setEditingState] = useState<number | 'new' | null>(null);
  const setEditing = (v: number | 'new' | null) => {
    setEditingState(v);
    onEditingChange?.(v !== null);
  };
  const list = kind.sort(value);

  const save = (e: E) => {
    if (editing === 'new') onChange(kind.sort([...list, e]));
    else if (editing !== null) onChange(kind.sort(list.map((x, i) => (i === editing ? e : x))));
    setEditing(null);
  };
  const remove = (i: number) => {
    const s = summarize(list[i]);
    confirmAction(`Remove ${noun}?`, [s.title, s.subtitle].filter(Boolean).join(' — '), () => {
      onChange(list.filter((_, j) => j !== i));
      setEditing(null);
    });
  };

  return (
    <View style={{ gap: 10 }}>
      <T size={15} bold>
        {heading}
      </T>
      {list.length === 0 && editing === null ? (
        <T size={13} muted>
          {emptyHint}
        </T>
      ) : null}

      {list.map((e, i) => {
        if (editing === i) return <Form key={i} initial={e} onSave={save} onCancel={() => setEditing(null)} />;
        const s = summarize(e);
        return (
          <View
            key={i}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              padding: 14,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: theme.border,
              backgroundColor: theme.card,
            }}>
            <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: color + '1A', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={icon} size={19} color={color} />
            </View>
            <View style={{ flex: 1 }}>
              <T size={15} bold numberOfLines={1}>
                {s.title || 'Untitled'}
              </T>
              {s.subtitle ? (
                <T size={13} numberOfLines={1}>
                  {s.subtitle}
                </T>
              ) : null}
              <T size={12} muted>
                {kind.dates(e) || 'Dates not set'}
              </T>
            </View>
            <Pressable onPress={() => setEditing(i)} hitSlop={8} accessibilityLabel={`Edit ${noun}`}>
              <Ionicons name="create-outline" size={21} color={PRIMARY} />
            </Pressable>
            <Pressable onPress={() => remove(i)} hitSlop={8} accessibilityLabel={`Remove ${noun}`}>
              <Ionicons name="trash-outline" size={20} color={RED} />
            </Pressable>
          </View>
        );
      })}

      {editing === 'new' ? (
        <Form initial={newEntry()} onSave={save} onCancel={() => setEditing(null)} />
      ) : editing === null ? (
        <Button label={`+ Add ${noun}`} variant="outline" onPress={() => setEditing('new')} />
      ) : null}
    </View>
  );
}

type EditorProps<E> = {
  value: E[];
  onChange: (v: E[]) => void;
  /** Tells the parent whether an add/edit form is open (with possibly unsaved input). */
  onEditingChange?: (editing: boolean) => void;
};

export function ExperienceEditor(props: EditorProps<Experience>) {
  return (
    <EntryListEditor
      {...props}
      kind={experienceKind}
      heading="Work experience"
      emptyHint="No experience added yet. Add each job separately — freshers can add internships too."
      noun="experience"
      icon="briefcase"
      color="#7C3AED"
      summarize={(e) => ({ title: e.title, subtitle: e.company })}
      newEntry={emptyExperience}
      Form={ExperienceForm}
    />
  );
}

export function EducationEditor(props: EditorProps<Education>) {
  return (
    <EntryListEditor
      {...props}
      kind={educationKind}
      heading="Education"
      emptyHint="No education added yet. Add each degree or course separately."
      noun="education"
      icon="school"
      color="#16A34A"
      summarize={(e) => ({ title: degreeTitle(e), subtitle: e.school })}
      newEntry={emptyEducation}
      Form={EducationForm}
    />
  );
}

export function CertificationEditor(props: EditorProps<Certification>) {
  return (
    <EntryListEditor
      {...props}
      kind={certificationKind}
      heading="Certifications"
      emptyHint="No certifications added yet. Add each certificate or licence separately."
      noun="certification"
      icon="ribbon"
      color="#D97706"
      summarize={(c) => ({ title: c.name, subtitle: c.issuer })}
      newEntry={emptyCertification}
      Form={CertificationForm}
    />
  );
}

/* =============================================================== projects */

export function ProjectTimeline({ items }: { items: Project[] }) {
  return (
    <Timeline
      items={items}
      kind={projectKind}
      describe={(p) => ({
        title: p.name,
        subtitle: p.role,
        description: p.description,
        chips: p.tech,
        link: p.url ? { url: p.url, label: 'View project' } : null,
      })}
    />
  );
}

function ProjectForm(props: FormProps<Project>) {
  // Tech typed into the chips box but not yet added.
  const [techPending, setTechPending] = useState(false);
  const { e, set, save, error } = useEntryForm(
    props,
    (x) => (techPending ? 'Tap "Add" to add the technology you typed, or clear it.' : validateProject(x)),
    (x) => ({ ...x, name: x.name.trim(), role: x.role.trim(), url: x.url.trim(), end: x.current ? '' : x.end }),
  );
  return (
    <FormCard error={error} onSave={save} onCancel={props.onCancel}>
      <Field label="Project name" required value={e.name} onChangeText={set('name')} placeholder="e.g. Grocery delivery app" />
      <Field label="Your role" value={e.role} onChangeText={set('role')} placeholder="e.g. Lead developer, Team of 4" />
      <MonthYear label="Start" value={e.start} onChange={set('start')} />
      <CheckRow label={ONGOING_PROJECT_LABEL} checked={e.current} onChange={set('current')} />
      {!e.current ? <MonthYear label="End" value={e.end} onChange={set('end')} /> : null}
      <Field label="Description" value={e.description} onChangeText={set('description')} multiline placeholder="What it does, what you built, the impact" />
      <SkillsEditor label="Technologies / tools" placeholder="e.g. React Native" value={e.tech} onChange={set('tech')} onPendingChange={setTechPending} />
      <Field
        label="Project link"
        value={e.url}
        onChangeText={set('url')}
        placeholder="https://… (live app or GitHub, optional)"
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
      />
    </FormCard>
  );
}

export function ProjectEditor(props: EditorProps<Project>) {
  return (
    <EntryListEditor
      {...props}
      kind={projectKind}
      heading="Projects"
      emptyHint="No projects added yet. Add personal, college or work projects separately."
      noun="project"
      icon="construct"
      color="#DB2777"
      summarize={(p) => ({ title: p.name, subtitle: p.role })}
      newEntry={emptyProject}
      Form={ProjectForm}
    />
  );
}

/* =========================================================== achievements */

export function AchievementTimeline({ items }: { items: Achievement[] }) {
  return (
    <Timeline
      items={items}
      kind={achievementKind}
      describe={(a) => ({
        title: a.title,
        subtitle: a.issuer,
        description: a.description,
        link: a.url ? { url: a.url, label: 'View details' } : null,
      })}
    />
  );
}

function AchievementForm(props: FormProps<Achievement>) {
  const { e, set, save, error } = useEntryForm(props, validateAchievement, (x) => ({
    ...x,
    title: x.title.trim(),
    issuer: x.issuer.trim(),
    url: x.url.trim(),
  }));
  return (
    <FormCard error={error} onSave={save} onCancel={props.onCancel}>
      <Field label="Title" required value={e.title} onChangeText={set('title')} placeholder="e.g. Winner — Smart India Hackathon" />
      <Field label="Awarded by / Event" value={e.issuer} onChangeText={set('issuer')} placeholder="e.g. Government of India, your company" />
      <MonthYear label="Date" value={e.date} onChange={set('date')} />
      <Field label="Description" value={e.description} onChangeText={set('description')} multiline placeholder="What did you achieve and why does it matter?" />
      <Field
        label="Link"
        value={e.url}
        onChangeText={set('url')}
        placeholder="https://… (proof or write-up, optional)"
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
      />
    </FormCard>
  );
}

export function AchievementEditor(props: EditorProps<Achievement>) {
  return (
    <EntryListEditor
      {...props}
      kind={achievementKind}
      heading="Achievements"
      emptyHint="No achievements added yet. Add awards, competition wins and honours separately."
      noun="achievement"
      icon="trophy"
      color="#CA8A04"
      summarize={(a) => ({ title: a.title, subtitle: a.issuer })}
      newEntry={emptyAchievement}
      Form={AchievementForm}
    />
  );
}
