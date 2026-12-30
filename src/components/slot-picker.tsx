import { useState } from 'react';
import { ScrollView } from 'react-native';

import { Chip, T } from '@/components/ui';

const HOURS = [9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20];

/** Proposes a session time: one of the next 14 days plus an hour. Calls back with 0 until both are picked. */
export function SlotPicker({ onChange }: { onChange: (ts: number) => void }) {
  const [days] = useState(() =>
    Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + i);
      return d;
    }),
  );
  const [day, setDay] = useState<number | null>(null);
  const [hour, setHour] = useState<number | null>(null);
  const [now] = useState(() => Date.now());

  const at = (d: number, h: number) => new Date(days[d]).setHours(h, 0, 0, 0);
  const pick = (d: number | null, h: number | null) => {
    const valid = d !== null && h !== null && at(d, h) > now;
    setDay(d);
    setHour(valid || d === null ? h : null);
    onChange(valid ? at(d, h) : 0);
  };

  return (
    <>
      <T bold>Day</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {days.map((d, i) => (
          <Chip
            key={d.getTime()}
            label={d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}
            active={day === i}
            onPress={() => pick(i, hour)}
          />
        ))}
      </ScrollView>
      <T bold>Time</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {HOURS.filter((h) => day === null || at(day, h) > now).map((h) => (
          <Chip key={h} label={`${h > 12 ? h - 12 : h} ${h < 12 ? 'AM' : 'PM'}`} active={hour === h} onPress={() => pick(day, h)} />
        ))}
      </ScrollView>
    </>
  );
}
