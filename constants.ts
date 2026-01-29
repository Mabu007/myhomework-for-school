import { Assessment, AssessmentType, ClassGroup, QuestionType, Submission, User, UserRole } from "./types";

export const MOCK_USERS: User[] = [
  { id: 't1', name: 'Ms. Johnson', role: UserRole.TEACHER, classIds: ['c1'] },
  { id: 's1', name: 'Alice Student', role: UserRole.STUDENT, classIds: ['c1'] },
  { id: 's2', name: 'Bob Scholar', role: UserRole.STUDENT, classIds: ['c1'] },
  { id: 'p1', name: 'Mr. Student (Parent)', role: UserRole.PARENT, childIds: ['s1'] },
];

export const MOCK_CLASSES: ClassGroup[] = [
  { id: 'c1', name: 'Grade 10 Science', teacherId: 't1', studentIds: ['s1', 's2'] }
];

export const INITIAL_ASSESSMENTS: Assessment[] = [
  {
    id: 'a1',
    title: 'Photosynthesis Quiz',
    description: 'Quick check on basics.',
    type: AssessmentType.QUIZ,
    classId: 'c1',
    teacherId: 't1',
    createdAt: Date.now(),
    dueDate: Date.now() + 86400000 * 2, // +2 days
    timeLimitMinutes: 15,
    questions: [
      {
        id: 'q1',
        text: 'What is the primary pigment used in photosynthesis?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['Mitochondria', 'Chlorophyll', 'Ribosome', 'Cytoplasm'],
        correctAnswer: 'Chlorophyll',
        points: 5
      },
      {
        id: 'q2',
        text: 'Explain the role of sunlight in the process.',
        type: QuestionType.SHORT_ANSWER,
        rubric: 'Must mention energy source and conversion to chemical energy.',
        points: 10
      }
    ]
  }
];

export const INITIAL_SUBMISSIONS: Submission[] = [];
