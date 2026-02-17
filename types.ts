
export interface Exercise {
  id: string;
  date: string;
  title: string;
  source?: string;
  transcript: string;
  userSummary: string;
  aiFeedback?: AIFeedback;
  timestamp: number;
}

export interface AIFeedback {
  analysis: string;
  strengths: string[];
  improvements: string[];
  refinedSummary: string;
  score: number; // 0-100
}

export enum Step {
  INPUT_SOURCE = 0,
  TRANSCRIPTION = 1,
  SUMMARY = 2,
  ANALYSIS = 3
}
