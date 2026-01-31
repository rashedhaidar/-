export interface PoemRequest {
  topic: string;
  style: string;
  structure: string;
  rhyme?: string; // Optional: Specific rhyme letter
  creativity?: 'conservative' | 'balanced' | 'imaginative'; // Creativity level
}

export interface Verse {
  firstHemistich: string; // Sadr
  secondHemistich: string; // Ajuz
}

export interface PoemResponse {
  id: string; // Unique ID for history
  date: string; // Generation timestamp
  title: string;
  meter: string; // The Bahr (e.g., Basit, Tawil)
  verses: Verse[];
  explanation: string; // Brief analysis of the imagery/balagha
}

export enum PoetryStyle {
  WIJDANI = 'وجداني (Emotional/Spiritual)',
  HAMASI = 'حماسي (Epic/Enthusiastic)',
  HIKMAH = 'حكمة (Wisdom)',
  MADH = 'مدح (Praise)',
  RITHA = 'رثاء (Lamentation)',
}
