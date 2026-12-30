import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { PRIMARY, RED, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';

const MAX_LEN = 40;

const POPULAR_SKILLS = [
  'Communication',
  'Teamwork',
  'Problem Solving',
  'JavaScript',
  'TypeScript',
  'React',
  'React Native',
  'Node.js',
  'Python',
  'Java',
  'SQL',
  'Excel',
  'Git',
  'Figma',
  'UI/UX Design',
  'Digital Marketing',
  'Sales',
  'Customer Service',
  'Project Management',
  'Data Analysis',
];

/** "React, Node" ⇄ ['React', 'Node'] — skills and languages are stored as one comma-separated string. */
export const splitSkills = (s: string) =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
export const joinSkills = (list: string[]) => list.join(', ');

const POPULAR_LANGUAGES = [
  'English',
  'Hindi',
  'Bengali',
  'Marathi',
  'Telugu',
  'Tamil',
  'Gujarati',
  'Urdu',
  'Kannada',
  'Odia',
  'Malayalam',
  'Punjabi',
  'Assamese',
  'French',
  'German',
  'Spanish',
  'Japanese',
  'Arabic',
  'Mandarin',
];

type ChipsProps = {
  label?: string;
  /** Comma-separated values. */
  value: string;
  onChange: (v: string) => void;
  /** True while there is typed text that hasn't been added yet. */
  onPendingChange?: (pending: boolean) => void;
  suggestions?: string[];
  placeholder?: string;
};

export const SkillsEditor = (p: ChipsProps) => (
  <ChipsEditor label="Skills" noun="skill" plural="skills" max={30} suggestions={POPULAR_SKILLS} placeholder="e.g. React Native" {...p} />
);

export const LanguagesEditor = (p: ChipsProps) => (
  <ChipsEditor label="Languages" noun="language" plural="languages" max={15} suggestions={POPULAR_LANGUAGES} placeholder="e.g. English" {...p} />
);

/**
 * Add values one at a time as chips. Typing a comma or pressing Enter / Add adds
 * what was typed; × on a chip removes it.
 */
function ChipsEditor({
  label,
  noun,
  plural,
  max,
  value,
  onChange,
  onPendingChange,
  suggestions = [],
  placeholder,
}: ChipsProps & {
  noun: string;
  plural: string;
  max: number;
}) {
  const theme = useTheme();
  const [text, setTextState] = useState('');
  const [error, setError] = useState('');
  const [focused, setFocused] = useState(false);
  const list = splitSkills(value);
  const has = (s: string) => list.some((x) => x.toLowerCase() === s.toLowerCase());

  const setText = (t: string) => {
    setTextState(t);
    onPendingChange?.(t.trim().length > 0);
  };

  /** Adds each comma-separated piece; returns whatever couldn't be added. */
  const add = (raw: string) => {
    const next = [...list];
    let err = '';
    for (const piece of splitSkills(raw)) {
      const s = piece.replace(/\s+/g, ' ');
      if (s.length > MAX_LEN) err = `Keep each ${noun} under ${MAX_LEN} characters.`;
      else if (next.some((x) => x.toLowerCase() === s.toLowerCase())) err = `"${s}" is already added.`;
      else if (next.length >= max) err = `You can add up to ${max} ${plural}.`;
      else next.push(s);
    }
    setError(err);
    if (next.length !== list.length) onChange(joinSkills(next));
  };

  const onChangeText = (t: string) => {
    setError('');
    // A comma finishes the current entry (also handles pasting "A, B, C").
    if (t.includes(',')) {
      const parts = t.split(',');
      add(parts.slice(0, -1).join(','));
      setText(parts[parts.length - 1].trimStart());
    } else setText(t);
  };

  const submit = () => {
    if (!text.trim()) return;
    add(text);
    setText('');
  };

  const remove = (s: string) => {
    setError('');
    onChange(joinSkills(list.filter((x) => x !== s)));
  };

  const query = text.trim().toLowerCase();
  const suggested = suggestions
    .filter((s) => !has(s) && (!query || s.toLowerCase().includes(query)))
    .slice(0, 8);

  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T size={15} bold>
          {label}
        </T>
        <T size={12} muted>
          {list.length}/{max}
        </T>
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          paddingLeft: 14,
          paddingRight: 6,
          borderRadius: 16,
          borderWidth: 1.5,
          borderColor: focused ? PRIMARY : theme.backgroundSelected,
          backgroundColor: theme.card,
        }}>
        <TextInput
          value={text}
          onChangeText={onChangeText}
          onSubmitEditing={submit}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          submitBehavior="submit"
          returnKeyType="done"
          autoCapitalize="words"
          maxLength={MAX_LEN + 1}
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          style={[{ flex: 1, fontSize: 15, color: theme.text, paddingVertical: 12 }, { outlineStyle: 'none' } as object]}
        />
        <Pressable
          onPress={submit}
          disabled={!text.trim()}
          accessibilityRole="button"
          accessibilityLabel={`Add ${noun}`}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 12,
            backgroundColor: PRIMARY,
            opacity: text.trim() ? 1 : 0.4,
          }}>
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Add</Text>
        </Pressable>
      </View>
      {error ? (
        <T size={13} color={RED} bold>
          {error}
        </T>
      ) : null}

      {list.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {list.map((s) => (
            <View
              key={s}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingLeft: 12,
                paddingRight: 6,
                paddingVertical: 6,
                borderRadius: 16,
                backgroundColor: theme.backgroundElement,
              }}>
              <Text style={{ color: theme.text, fontSize: 13, fontWeight: '600' }}>{s}</Text>
              <Pressable onPress={() => remove(s)} hitSlop={8} accessibilityLabel={`Remove ${s}`}>
                <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
              </Pressable>
            </View>
          ))}
        </View>
      ) : (
        <T size={13} muted>
          No {plural} added yet. Add them one at a time.
        </T>
      )}

      {suggested.length && list.length < max ? (
        <View style={{ gap: 6 }}>
          <T size={12} muted bold>
            Suggestions
          </T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {suggested.map((s) => (
              <Pressable
                key={s}
                onPress={() => {
                  add(s);
                  if (query) setText('');
                }}
                accessibilityLabel={`Add ${s}`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderStyle: 'dashed',
                  borderColor: PRIMARY,
                }}>
                <Ionicons name="add" size={14} color={PRIMARY} />
                <Text style={{ color: PRIMARY, fontSize: 13, fontWeight: '600' }}>{s}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}
