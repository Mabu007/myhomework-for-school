export enum UserRole {
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
  PARENT = 'PARENT'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  classIds?: string[]; // For students/teachers
  childIds?: string[]; // For parents
}

export enum AssessmentType {
  QUIZ = 'QUIZ',
  ASSIGNMENT = 'ASSIGNMENT',
  PREP_EXAM = 'PREP_EXAM'
}

export enum QuestionType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  SHORT_ANSWER = 'SHORT_ANSWER',
  LONG_ANSWER = 'LONG_ANSWER'
}

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  options?: string[]; // For MCQ
  correctAnswer?: string; // For MCQ/Short Answer auto-check
  rubric?: string; // For Long Answer AI grading
  points: number;
}

export interface Assessment {
  id: string;
  title: string;
  description?: string;
  type: AssessmentType;
  questions: Question[];
  classId: string;
  teacherId: string;
  createdAt: number;
  dueDate?: number;
  timeLimitMinutes?: number; // 0 for unlimited
  isLocked?: boolean; // For Prep Exams once started (simulated) or manually locked by teacher
}

export interface Answer {
  questionId: string;
  value: string;
  score?: number; // Null if not yet graded
  feedback?: string;
}

export interface Submission {
  id: string;
  assessmentId: string;
  studentId: string;
  submittedAt: number;
  answers: Answer[];
  totalScore?: number;
  status: 'PENDING' | 'GRADED';
  aiSummary?: string;
}

export interface ClassGroup {
  id: string;
  name: string;
  teacherId: string;
  studentIds: string[];
}