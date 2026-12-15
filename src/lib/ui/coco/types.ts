/** Émotions de Coco (SPEC §6). */
export const EMOTIONS = ['neutral', 'happy', 'very-happy', 'sad', 'thinking', 'sleeping'] as const;
export type Emotion = (typeof EMOTIONS)[number];

export const EMOTION_LABELS: Readonly<Record<Emotion, string>> = {
  neutral: 'Coco te regarde',
  happy: 'Coco est content',
  'very-happy': 'Coco saute de joie',
  sad: 'Coco est un peu triste',
  thinking: 'Coco réfléchit',
  sleeping: 'Coco dort',
};
