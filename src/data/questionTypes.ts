export const LIKELY_REPEATED_TAG = '🔥 LIKELY REPEATED - HIGH CHANCE - JAMB asks this topic every year';

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  speedTactic?: string;
  topic?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  likelyRepeated?: boolean;
  likelyRepeatedTag?: string;
}
