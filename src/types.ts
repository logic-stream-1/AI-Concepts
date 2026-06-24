export interface Quiz {
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface LessonVisual {
  type: "next-token" | "prompt-comparison" | "decision-matrix" | "agent-loop" | "eval-brief";
  inputSequence?: string;
  predictedTokens?: Array<{ token: string; probability: string; active: boolean }>;
  beforePrompt?: string;
  afterPrompt?: string;
  matrixData?: Array<{ title: string; criteria: string; bestFor: string; cost: string }>;
  agentSteps?: Array<{ step: string; status: "completed" | "active" | "pending"; desc: string }>;
  evalCriteria?: Array<{ requirement: string; testCase: string; result: string }>;
}

export interface Lesson {
  id: string;
  title: string;
  subtitle: string;
  paragraphs: string[];
  visualInfo: LessonVisual;
}

export interface Unit {
  id: string;
  title: string;
  summary: string;
  keyConcepts: string[];
  lessons: Lesson[];
  quiz: Quiz;
  timeToRead: string;
}

export interface CourseContent {
  units: Unit[];
}

export interface Profile {
  fullName: string;
  email: string;
  avatarUrl: string;
  memberSince: string;
  isPremium: boolean;
}

export interface UserProgress {
  completedLessons: string[]; // array of "unitId-lessonId"
  completedQuizzes: string[]; // array of "unitId"
  currentUnitId: string;
  currentLessonId?: string;
  streakCount: number;
  points: number;
  lastUpdatedDate?: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatarUrl: string;
  streak: number;
  points: number;
  isCurrentUser?: boolean;
}
