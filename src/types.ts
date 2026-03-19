export interface CharacterInfo {
  character: string;
  pinyin: string;
  meaning: string;
  example: string;
  category: string;
}

export interface FlashcardData extends CharacterInfo {
  imageUrl?: string;
  audioUrl?: string;
}

export const CATEGORIES = [
  { id: 'nature', name: '自然', icon: 'Leaf' },
  { id: 'animals', name: '动物', icon: 'Dog' },
  { id: 'numbers', name: '数字', icon: 'Hash' },
  { id: 'daily', name: '生活', icon: 'Home' },
  { id: 'custom', name: '自定义', icon: 'Plus' },
];
