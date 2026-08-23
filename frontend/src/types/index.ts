// Shared TypeScript types for KITStitude

export interface User {
  id: string;
  email: string;
  rollNumber: string | null;
  role: 'STUDENT' | 'SUPER_ADMIN' | 'ACADEMIC_ADMIN' | 'ATTENDANCE_ADMIN';
  isActive: boolean;
  mustChangePassword: boolean;
  profile?: StudentProfile | null;
}

export interface StudentProfile {
  id?: string;
  fullName: string | null;
  phone: string | null;
  branch: string | null;
  year: number | null;
  section: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  description: string | null;
  skills: string[];
  photoPath: string | null;
  resumePath: string | null;
  profileCompletion: number;
}

export interface AttendanceRecord {
  id: string;
  attendanceDate: string;
  scannedAt: string;
  status: 'PRESENT' | 'CORRECTED';
}

export interface AttendanceStats {
  totalPresent: number;
  attendedToday: boolean;
  todayDate: string;
  recentAttendance: AttendanceRecord[];
}

export interface AttendanceStatus {
  attendedToday: boolean;
  isWithinWindow: boolean;
  attendanceWindow: {
    start: string;
    end: string;
    timezone: string;
  };
  currentDate: string;
}

export interface DailyAssessmentItem {
  id: string;
  category: 'QUANTITATIVE' | 'LOGICAL' | 'VERBAL' | 'CS_FUNDAMENTALS';
  categoryLabel: string;
  code: string;
  accent: 'olive' | 'blue' | 'purple' | 'amber';
  title: string;
  subtitle: string;
  setNumber: number;
  durationMinutes: number;
  questionCount: number;
  totalMarks: number;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  attempt?: {
    id: string;
    score?: number;
    totalMarks?: number;
    percentage?: number;
    accuracy?: number;
    timeSpent?: string;
    submittedAt?: string;
    answeredCount?: number;
    totalQuestions?: number;
  } | null;
}

export interface PreviousPracticeItem {
  date: string;
  completedCount: number;
  totalCount: number;
  averageScore: number;
}

export interface DailyAssessmentsResponse {
  date: string;
  formattedDate: string;
  dayNumber: number;
  monthName: string;
  completedCount: number;
  totalCount: number;
  completionPercentage: number;
  streakDays: number;
  assessments: DailyAssessmentItem[];
  previousPractice: PreviousPracticeItem[];
}

export interface Assessment {
  id: string;
  title: string;
  description: string | null;
  type: 'APTITUDE' | 'CODING' | 'TECHNICAL' | 'MOCK_PLACEMENT';
  durationMinutes: number;
  totalMarks: number;
  maxAttempts: number;
  questionCount: number;
  category: string | null;
  attemptCount?: number;
  bestScore?: number | null;
  bestPercentage?: number | null;
  canAttempt?: boolean;
}

export interface Question {
  id: string;
  questionText: string;
  category: string;
  difficulty: string;
  options: { id: string; text: string }[];
  marks: number;
}

export interface AttemptResult {
  score: number;
  totalMarks: number;
  percentage: number;
  passed: boolean;
}

export interface PerformanceData {
  attendance: {
    totalPresent: number;
    streak: number;
  };
  assessments: {
    totalCompleted: number;
    aptitudeAverage: number;
    codingAverage: number;
    technicalAverage: number;
    overallAverage: number;
  };
  topicPerformance: {
    topic: string;
    averageScore: number;
    attempts: number;
  }[];
  recentActivity: {
    assessmentTitle: string;
    type: string;
    score: number;
    totalMarks: number;
    percentage: number;
    submittedAt: string;
  }[];
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  category: string;
  subject: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  createdAt: string;
  updatedAt: string;
  messages?: SupportMessage[];
}

export interface SupportMessage {
  id: string;
  message: string;
  isAdminReply: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

// ============================================
// CODING ARENA & ONLINE JUDGE TYPES
// ============================================
export interface CodingProblemSummary {
  id: string;
  title: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  marks: number;
  timeLimitMs: number;
  memoryLimitMb: number;
  supportedLanguages: string[];
  totalTestCases: number;
  isSolved: boolean;
  isAttempted: boolean;
  bestScore: number;
  createdAt: string;
}

export interface CodingProblemDetail {
  id: string;
  title: string;
  problemStatement: string;
  constraints?: string;
  examples: {
    input: string;
    output: string;
    explanation?: string;
  }[];
  inputFormat?: string;
  outputFormat?: string;
  timeLimitMs: number;
  memoryLimitMb: number;
  supportedLanguages: string[];
  marks: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  sampleTestCases: {
    testIndex: number;
    input: string;
    expectedOutput: string;
    explanation?: string;
  }[];
  starterCodes: Record<string, string>;
  recentSubmissions: {
    id: string;
    language: string;
    status: string;
    score: number;
    executionTimeMs: number;
    submittedAt: string;
  }[];
}

export interface TestCaseResult {
  testIndex: number;
  passed: boolean;
  input?: string;
  expectedOutput?: string;
  actualOutput?: string;
  executionTimeMs: number;
  status: string;
  isPublic: boolean;
  weight: number;
  errorMessage?: string;
}

export interface CodingRunResult {
  mode: 'SAMPLE_TESTS' | 'CUSTOM_INPUT';
  status?: string;
  stdout?: string;
  stderr?: string;
  passedTests?: number;
  totalTests?: number;
  allPassed?: boolean;
  executionTimeMs: number;
  testResults?: TestCaseResult[];
  compilerError?: string;
  runtimeError?: string;
  errorMessage?: string;
}

export interface CodingSubmissionResult {
  submissionId: string;
  status: 'ACCEPTED' | 'PARTIALLY_CORRECT' | 'WRONG_ANSWER' | 'COMPILE_ERROR' | 'RUNTIME_ERROR' | 'TLE' | 'SYSTEM_ERROR';
  score: number;
  totalMarks: number;
  percentage: number;
  passedTests: number;
  totalTests: number;
  executionTimeMs: number;
  testResults: TestCaseResult[];
  compilerError?: string;
  runtimeError?: string;
}

export interface CodingSubmissionItem {
  id: string;
  language: string;
  status: string;
  score: number;
  code: string;
  executionTimeMs: number;
  submittedAt: string;
  testResults: TestCaseResult[];
}

// Admin Types
export interface AdminDashboard {
  totalStudents: number;
  activeStudents: number;
  todayAttendance: number;
  totalAssessments: number;
  publishedAssessments: number;
  totalAttempts: number;
  openTickets: number;
  pendingTickets?: number;
  resolvedTicketsToday?: number;
  pendingActivationRequests?: number;
  averageScore: number;
  attendanceTrend: { date: string; dayName?: string; count: number; percentage?: number }[];
  categoryPerformance?: {
    key: string;
    label: string;
    score: number;
    attempts: number;
  }[];
  recentActivities?: {
    id: string;
    type: 'ASSESSMENT' | 'ATTENDANCE';
    studentName: string;
    rollNumber: string;
    title: string;
    description: string;
    score: string | null;
    percentage: number | null;
    status: string;
    timestamp: string;
  }[];
  recentTickets?: {
    id: string;
    ticketNumber: string;
    subject: string;
    category: string;
    status: string;
    studentName: string;
    rollNumber: string;
    createdAt: string;
  }[];
  systemHealth?: {
    database: string;
    barcodeScanner: string;
    authEngine: string;
    storage: string;
  };
  lastUpdated?: string;
}

export interface StudentActivationRequestItem {
  id: string;
  rollNumber: string;
  email: string;
  fullName: string | null;
  course: string;
  branch: string | null;
  year: number | null;
  section: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
  requestedAt: string;
  reviewedAt: string | null;
  reviewedBy?: string | null;
  rejectionReason?: string | null;
  emailStatus?: 'PENDING' | 'SENT' | 'FAILED';
  verificationChecklist?: {
    recordFound: boolean;
    rollMatched: boolean;
    emailMatched: boolean;
  };
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
