import { router } from 'expo-router';
import { useState } from 'react';

import { AchievementEditor, CertificationEditor, EducationEditor, ExperienceEditor, ProjectEditor } from '@/components/experience';
import { LanguagesEditor, SkillsEditor } from '@/components/chips-editor';
import { CollegeLink } from '@/components/college-link';
import { PhotoEditor } from '@/components/photo-editor';
import { Button, ErrorText, Field, IconField, Screen, T } from '@/components/ui';
import { showToast } from '@/lib/toast';
import { educationSummary, educationsOf, experienceSummary, experiencesOf } from '@/lib/experience';
import { useStore, type Achievement, type Certification, type Education, type Experience, type Project } from '@/lib/store';

export default function EditProfile() {
  const { user, updateProfile } = useStore();
  const [f, setF] = useState({
    name: user?.name ?? '',
    headline: user?.headline ?? '',
    phone: user?.phone ?? '',
    location: user?.location ?? '',
    about: user?.about ?? '',
    skills: user?.skills ?? '',
    languages: user?.languages ?? '',
  });
  // Older profiles only have free text; it is converted into separate entries here.
  const [experiences, setExperiences] = useState<Experience[]>(() => (user ? experiencesOf(user) : []));
  const [educations, setEducations] = useState<Education[]>(() => (user ? educationsOf(user) : []));
  const [certifications, setCertifications] = useState<Certification[]>(() => user?.certifications ?? []);
  const [projects, setProjects] = useState<Project[]>(() => user?.projects ?? []);
  const [achievements, setAchievements] = useState<Achievement[]>(() => user?.achievements ?? []);
  // Which entry forms are open with possibly unsaved input.
  const [open, setOpen] = useState({ skills: false, languages: false, experience: false, education: false, project: false, certification: false, achievement: false });
  const [error, setError] = useState('');
  const set = (k: keyof typeof f) => (v: string) => {
    setError('');
    setF((p) => ({ ...p, [k]: v }));
  };
  const track = (k: keyof typeof open) => (v: boolean) => {
    setError('');
    setOpen((p) => ({ ...p, [k]: v }));
  };

  const save = () => {
    if (!f.name.trim()) return setError('Name cannot be empty.');
    if (open.skills) return setError('Tap "Add" to add the skill you typed, or clear it.');
    if (open.languages) return setError('Tap "Add" to add the language you typed, or clear it.');
    if (open.experience) return setError('Save or cancel the experience you are editing first.');
    if (open.education) return setError('Save or cancel the education you are editing first.');
    if (open.project) return setError('Save or cancel the project you are editing first.');
    if (open.certification) return setError('Save or cancel the certification you are editing first.');
    if (open.achievement) return setError('Save or cancel the achievement you are editing first.');
    updateProfile({
      ...f,
      name: f.name.trim(),
      experiences,
      experience: experienceSummary(experiences),
      educations,
      education: educationSummary(educations),
      projects,
      certifications,
      achievements,
    });
    router.back();
    showToast('Profile updated');
  };

  return (
    <Screen footer={<Button label="Save Changes" flex onPress={save} />}>
      <PhotoEditor />
      <T size={20} bold>
        Personal Details
      </T>
      <IconField label="Full name" icon="person-outline" value={f.name} onChangeText={set('name')} />
      <IconField label="Headline" icon="ribbon-outline" value={f.headline} onChangeText={set('headline')} placeholder="e.g. Frontend developer" />
      <IconField label="Phone" icon="call-outline" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" placeholder="+91 98765 43210" />
      <IconField label="Location" icon="location-outline" value={f.location} onChangeText={set('location')} placeholder="City, State" />
      <T size={20} bold style={{ marginTop: 8 }}>
        Professional Details
      </T>
      <Field label="About me" value={f.about} onChangeText={set('about')} multiline placeholder="A short summary about you" />
      <CollegeLink />
      <SkillsEditor value={f.skills} onChange={set('skills')} onPendingChange={track('skills')} />
      <LanguagesEditor value={f.languages} onChange={set('languages')} onPendingChange={track('languages')} />
      <ExperienceEditor
        value={experiences}
        onChange={(v) => {
          setError('');
          setExperiences(v);
        }}
        onEditingChange={track('experience')}
      />
      <EducationEditor
        value={educations}
        onChange={(v) => {
          setError('');
          setEducations(v);
        }}
        onEditingChange={track('education')}
      />
      <ProjectEditor
        value={projects}
        onChange={(v) => {
          setError('');
          setProjects(v);
        }}
        onEditingChange={track('project')}
      />
      <CertificationEditor
        value={certifications}
        onChange={(v) => {
          setError('');
          setCertifications(v);
        }}
        onEditingChange={track('certification')}
      />
      <AchievementEditor
        value={achievements}
        onChange={(v) => {
          setError('');
          setAchievements(v);
        }}
        onEditingChange={track('achievement')}
      />
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}
