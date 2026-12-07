export type UserRole = 'student' | 'teacher';

export type NavPage =
  | 'dashboard'
  | 'materials'
  | 'practice'
  | 'classroom'
  | 'adapto'
  | 'report'
  | 'settings'
  | 'teacher_classes'
  | 'teacher_modules'
  | 'teacher_reports';

export type TargetCategory =
  | 'akademik'
  | 'teknologi'
  | 'kreativitas'
  | 'praktikum'
  | 'kebiasaan'
  | 'cita_cita';

export type TaskTimerStatus = 'idle' | 'active' | 'completed' | 'expired';

export interface TargetTask {
  id: string;
  title: string;
  subject: string;
  category: TargetCategory;
  xpReward: number;
  progressPct: number;
  status: TaskTimerStatus;
  startedAt: number | null;
  deadlineAt: number | null;
  completedCount: number;
  expiredCount: number;
  assignedByTeacher?: boolean;
}

export interface StudyProgram {
  id: string;
  title: string;
  category: TargetCategory;
  scheduleDays: string;
  scheduleHours: string;
  dreamGoalTag: string;
  active: boolean;
  tasks: TargetTask[];
}

export type MaterialType = 'video' | 'bse' | 'ai_summary';

export interface LearningMaterial {
  id: string;
  title: string;
  subject: string;
  category: TargetCategory;
  type: MaterialType;
  gradeLevel: string;
  durationLabel: string;
  xpReward: number;
  description: string;
  videoUrl?: string;
  sourceKind?:
    | 'video_link'
    | 'pdf'
    | 'word'
    | 'powerpoint'
    | 'm4_media'
    | 'google_drive'
    | 'bse'
    | 'ai_summary';
  videoKeyPoints: string[];
  bseChapters: Array<{ title: string; content: string }>;
  aiSummary: string;
  flashConcepts?: Array<{ term: string; definition: string }>;
  practiceQuestions?: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  subject: string;
  category: TargetCategory;
  difficulty: 'Dasar' | 'Menengah' | 'HOTS';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExamResultRecord {
  id: string;
  title: string;
  subject: string;
  mode: 'quiz' | 'exam';
  score: number;
  totalQuestions: number;
  correctCount: number;
  xpEarned: number;
  dateLabel: string;
  feedback: string;
}

export interface ClassScheduleItem {
  id: string;
  day: string;
  time: string;
  subject: string;
  teacherName: string;
  room: string;
  status: 'Berlangsung' | 'Terjadwal' | 'Selesai';
  topic: string;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
}

export interface ForumReply {
  id: string;
  authorName: string;
  authorRole: UserRole;
  text: string;
  timestamp: string;
}

export interface ForumPost {
  id: string;
  authorName: string;
  authorRole: UserRole;
  subject: string;
  title: string;
  body: string;
  upvotes: number;
  timestamp: string;
  replies: ForumReply[];
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  category: string;
  requirement: string;
  rewardTitle: string;
}

export interface SchoolClassGroup {
  id: string;
  name: string;
  grade: string;
  subject: string;
  studentCount: number;
  schedule: string;
  averageScore: number;
  completionRate: number;
}

export interface StudentRosterEntry {
  id: string;
  name: string;
  className: string;
  dreamGoal: string;
  level: number;
  xp: number;
  averageScore: number;
  completedTasks: number;
  expiredTasks: number;
  streak: number;
  teacherNote: string;
}

export type EducationTrack = 'SMK' | 'SMA';

export type SmkBidangId =
  | 'teknologi_rekayasa'
  | 'energi_pertambangan'
  | 'tik'
  | 'kesehatan_sosial'
  | 'agribisnis'
  | 'kemaritiman'
  | 'bisnis_manajemen'
  | 'pariwisata'
  | 'seni_ekraf';

export interface SmkMajor {
  id: string;
  code: string;
  name: string;
  program: string;
  bidangId: SmkBidangId;
  bidangLabel: string;
  practiceTools: string[];
  practiceFocus: string;
  regionHub: string;
}

export interface PelajarProfileState {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  educationTrack: EducationTrack;
  province: string;
  regency: string;
  smkMajorId: string;
  smkMajorName: string;
  smkBidang: string;
  schoolName: string;
  className: string;
  dreamGoal: string;
  xp: number;
  level: number;
  streak: number;
  weeklyTargetMinutes: number;
  completedMinutesThisWeek: number;
  tutorialCompleted: boolean;
  voiceEnabled: boolean;
  programs: StudyProgram[];
  completedMaterialIds: string[];
  examResults: ExamResultRecord[];
  unlockedBadgeIds: string[];
  virtualRewards: string[];
  weeklyXpSeries: Array<{ label: string; xp: number; minutes: number }>;
  monthlyXpSeries: Array<{ label: string; xp: number; score: number }>;
  updatedAt?: unknown;
}
