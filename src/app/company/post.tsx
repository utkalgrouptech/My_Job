import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { SkillsEditor } from '@/components/chips-editor';
import { Button, ErrorText, Field, Screen, Segment, Select, T } from '@/components/ui';
import { showToast } from '@/lib/toast';
import {
  EXPERIENCE_LEVELS,
  JOB_CATEGORIES,
  JOB_TYPES,
  useStore,
  type JobType,
} from '@/lib/store';

export default function PostJob() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { jobs, user, orgId, saveJob } = useStore();
  const existing = jobs.find((j) => j.id === id && j.companyId === orgId);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState(existing?.category ?? '');
  const [location, setLocation] = useState(existing?.location ?? user?.location ?? '');
  const [type, setType] = useState<JobType>(existing?.type ?? 'Full Time');
  const [experience, setExperience] = useState(existing?.experience ?? '');
  const [salary, setSalary] = useState(existing?.salary ?? '');
  const [skills, setSkills] = useState(existing?.skills ?? '');
  const [skillPending, setSkillPending] = useState(false);
  const [description, setDescription] = useState(existing?.description ?? '');
  const [requirements, setRequirements] = useState(existing?.requirements ?? '');
  const [error, setError] = useState('');

  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    if (!title.trim()) return setError('Job title is required.');
    if (!category) return setError('Please select a job category.');
    if (!experience) return setError('Please select an experience level.');
    if (!description.trim()) return setError('Please add a job description.');
    if (skillPending) return setError('Tap "Add" to add the skill you typed, or clear it.');
    setBusy(true);
    const r = await saveJob({
      id: existing?.id,
      title: title.trim(),
      category,
      location: location.trim(),
      type,
      experience,
      salary: salary.trim(),
      skills: skills.trim(),
      description: description.trim(),
      requirements: requirements.trim(),
      mode: existing?.mode ?? '',
    });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    router.back();
    showToast(existing ? 'Vacancy updated' : 'Job posted');
  };

  return (
    <Screen footer={<Button label={existing ? 'Save Changes' : 'Post Job'} flex onPress={submit} />}>
      <T size={22} bold>
        Job Details
      </T>
      <Field label="Job Title" required value={title} onChangeText={setTitle} placeholder="e.g. Software Engineer" />
      <Select
        label="Job Category"
        required
        value={category}
        options={JOB_CATEGORIES}
        placeholder="Select Category"
        onChange={setCategory}
      />
      <View style={{ gap: 6 }}>
        <T size={15} bold>
          Work Type <T size={15} bold color="#DC2626">*</T>
        </T>
        <Segment options={JOB_TYPES} value={type} onChange={(v) => setType(v as JobType)} />
      </View>
      <Select
        label="Experience Level"
        required
        value={experience}
        options={EXPERIENCE_LEVELS}
        placeholder="Select Experience"
        onChange={setExperience}
      />
      <Field
        label="Job Description"
        required
        value={description}
        onChangeText={setDescription}
        multiline
        placeholder="Describe the role, responsibilities..."
      />
      <Field label="Location" value={location} onChangeText={setLocation} />
      <Field label="Salary (optional)" value={salary} onChangeText={setSalary} placeholder="e.g. ₹8L - ₹12L/yr" />
      <SkillsEditor label="Key Skills" value={skills} onChange={setSkills} onPendingChange={setSkillPending} />
      <Field label="Requirements (one per line)" value={requirements} onChangeText={setRequirements} multiline />
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}
