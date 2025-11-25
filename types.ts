
export type UserRole = 'guest' | 'student' | 'teacher' | 'admin' | 'super_admin';

export interface UserPreferences {
  theme?: Theme;
}

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  email?: string;
  photoURL?: string;
  preferences?: UserPreferences;
}

export interface Classroom {
  id: string;
  name: string;
  teacherId: string;
  inviteCode: string;
  studentIds: string[];
}

export type AssignmentType = 'lesson' | 'exam' | 'class_assignment';

export interface Assignment {
  id: string;
  title: string;
  category: string;
  subCategory?: string;
  content: string;
  classId: string | 'public';
  language: 'th' | 'en';
  difficulty: 'easy' | 'medium' | 'hard';

  // Assignment/Scheduling
  startDate?: string;
  dueDate?: string;

  // Hierarchy
  unitId?: string;
  unitName?: string;
  sessionId?: string;
  sessionName?: string;
  order?: number;
  originalAssignmentId?: string; // For Class Assignments (Reference Model)

  // Exam specific
  type: AssignmentType;
  timeLimit?: number; // in minutes (for exams)
  passingScore?: number; // Minimum Accuracy % to pass
  gradingCriteria?: string; // Description text
}

export interface TypingResult {
  id: string;
  userId: string;
  assignmentId: string;
  wpm: number;
  accuracy: number;
  timeTaken: number; // in seconds
  timestamp: number;
  mistakes: number;
  isPass?: boolean; // For exams
}

export type PageView = 'home' | 'login' | 'dashboard' | 'practice' | 'classes' | 'assignments';

export interface KeyConfig {
  key: string;
  code: string;
  finger: 'lp' | 'lr' | 'lm' | 'li' | 't' | 'ri' | 'rm' | 'rr' | 'rp';
  labelEn: string;
  labelTh: string;
  shiftEn?: string;
  shiftTh?: string;
}

export type Theme = 'light' | 'dark' | 'system';

// Data Structure Interfaces (for data.ts)
export interface Level {
  id: string;
  name: string;
  text: string;
  timeLimit?: number;
}

export interface Session {
  id: string;
  name: string;
  levels: Level[];
}

export interface Unit {
  id: string;
  name: string;
  sessions: Session[];
}

export interface Language {
  id: string;
  name: string;
  units: Unit[];
}
