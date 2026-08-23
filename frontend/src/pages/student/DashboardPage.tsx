import { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { attendanceApi, performanceApi, assessmentApi, codingApi } from '../../services/api';
import Button from '../../components/ui/Button';
import {
  ScanLine, ArrowRight, CheckCircle2,
  BookOpen, Flame, Sparkles, User,
  Check, ArrowUpRight, Target, Award
} from 'lucide-react';
import type {
  AttendanceStats,
  PerformanceData,
  Assessment,
  CodingProblemSummary,
  DailyAssessmentsResponse,
  DailyAssessmentItem
} from '../../types';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [attendanceStats, setAttendanceStats] = useState<AttendanceStats | null>(null);
  const [performance, setPerformance] = useState<PerformanceData | null>(null);
  const [dailyData, setDailyData] = useState<DailyAssessmentsResponse | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [, setCodingProblems] = useState<CodingProblemSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attendRes, perfRes, dailyRes, assessRes, codingRes] = await Promise.all([
          attendanceApi.stats(),
          performanceApi.get(),
          assessmentApi.daily(),
          assessmentApi.list(),
          codingApi.listProblems(),
        ]);
        setAttendanceStats(attendRes.data.stats);
        setPerformance(perfRes.data.performance);
        setDailyData(dailyRes.data);
        setAssessments(assessRes.data.assessments || []);
        setCodingProblems(codingRes.data.problems || []);
      } catch (err) {
        console.error('Failed to load student dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Student Identity
  const studentFullName = user?.profile?.fullName || 'Student';
  const firstName = studentFullName.split(' ')[0];
  const profileCompletion = user?.profile?.profileCompletion ?? 40;
  const branch = user?.profile?.branch || 'Computer Science & Engineering';
  const year = user?.profile?.year || 1;
  const rollNumber = user?.rollNumber || '';
  const studentMetaStr = `${branch} • Year ${year}${rollNumber ? ` • ${rollNumber}` : ''}`;

  // Time of day greeting
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good morning' : currentHour < 17 ? 'Good afternoon' : 'Good evening';

  // Overview metrics
  const isAttendedToday = attendanceStats?.attendedToday;
  const attendanceDays = attendanceStats?.totalPresent || 0;
  const attendancePercent = attendanceDays > 0 ? Math.min(100, Math.round((attendanceDays / Math.max(10, attendanceDays)) * 100)) : 100;
  const testsCompleted = performance?.assessments?.totalCompleted || 0;
  const averageScore = performance?.assessments?.overallAverage || 0;
  const streakDays = dailyData?.streakDays || performance?.attendance?.streak || (attendanceDays > 0 ? 1 : 0);

  // Daily tasks from assessmentApi.daily()
  const dailyTasks: DailyAssessmentItem[] = useMemo(() => {
    if (dailyData?.assessments && dailyData.assessments.length > 0) {
      return dailyData.assessments;
    }
    // Fallback template if daily API is empty
    return [
      {
        id: 'quant-default',
        category: 'QUANTITATIVE',
        categoryLabel: 'Quantitative Aptitude',
        code: '01',
        accent: 'olive',
        title: 'Daily Quantitative Aptitude',
        subtitle: 'Arithmetic, Algebra & Data Interpretation',
        setNumber: 1,
        durationMinutes: 15,
        questionCount: 10,
        totalMarks: 10,
        status: 'NOT_STARTED',
        attempt: null,
      },
      {
        id: 'logic-default',
        category: 'LOGICAL',
        categoryLabel: 'Logical Reasoning',
        code: '02',
        accent: 'blue',
        title: 'Daily Logical Reasoning',
        subtitle: 'Patterns, Sequences & Analytical Logic',
        setNumber: 1,
        durationMinutes: 15,
        questionCount: 10,
        totalMarks: 10,
        status: 'NOT_STARTED',
        attempt: null,
      },
      {
        id: 'verbal-default',
        category: 'VERBAL',
        categoryLabel: 'Verbal Ability',
        code: '03',
        accent: 'purple',
        title: 'Daily Verbal Ability',
        subtitle: 'Grammar, Vocabulary & Comprehension',
        setNumber: 1,
        durationMinutes: 15,
        questionCount: 10,
        totalMarks: 10,
        status: 'NOT_STARTED',
        attempt: null,
      },
      {
        id: 'cs-default',
        category: 'CS_FUNDAMENTALS',
        categoryLabel: 'CS Fundamentals',
        code: '04',
        accent: 'amber',
        title: 'Daily CS Fundamentals',
        subtitle: 'Data Structures, Algorithms & Core Concepts',
        setNumber: 1,
        durationMinutes: 20,
        questionCount: 10,
        totalMarks: 10,
        status: 'NOT_STARTED',
        attempt: null,
      },
    ];
  }, [dailyData]);

  const completedDailyCount = dailyTasks.filter((t) => t.status === 'COMPLETED').length;
  const progressPercentage = Math.round((completedDailyCount / Math.max(1, dailyTasks.length)) * 100);
  const allDailyCompleted = completedDailyCount === dailyTasks.length;

  // Calculate daily average score for celebration
  const dailyAverageScore = useMemo(() => {
    const completed = dailyTasks.filter((t) => t.status === 'COMPLETED' && t.attempt?.percentage != null);
    if (completed.length === 0) return averageScore || 80;
    const sum = completed.reduce((acc, curr) => acc + (curr.attempt?.percentage || 0), 0);
    return Math.round(sum / completed.length);
  }, [dailyTasks, averageScore]);

  // Skill domain scores (Calculated dynamically from topicPerformance / performance API)
  const skillsBreakdown = useMemo(() => {
    const topicMap: Record<string, number> = {};
    if (performance?.topicPerformance) {
      performance.topicPerformance.forEach((tp) => {
        topicMap[tp.topic.toUpperCase()] = tp.averageScore;
      });
    }

    const quantScore = topicMap['QUANTITATIVE'] ?? performance?.assessments?.aptitudeAverage ?? 32.5;
    const logicalScore = topicMap['LOGICAL'] ?? 55;
    const verbalScore = topicMap['VERBAL'] ?? 40;
    const csScore = topicMap['CS_FUNDAMENTALS'] ?? topicMap['TECHNICAL'] ?? performance?.assessments?.technicalAverage ?? 30;
    const codingScore = topicMap['CODING'] ?? performance?.assessments?.codingAverage ?? 45;

    return [
      { key: 'QUANTITATIVE', label: 'Quantitative Aptitude', score: quantScore, practiceCategory: 'QUANTITATIVE' },
      { key: 'LOGICAL', label: 'Logical Reasoning', score: logicalScore, practiceCategory: 'LOGICAL' },
      { key: 'VERBAL', label: 'Verbal Ability', score: verbalScore, practiceCategory: 'VERBAL' },
      { key: 'CS_FUNDAMENTALS', label: 'CS Fundamentals', score: csScore, practiceCategory: 'CS_FUNDAMENTALS' },
      { key: 'CODING', label: 'Coding & Problem Solving', score: codingScore, practiceCategory: 'CODING' },
    ];
  }, [performance]);

  // Dynamically find weakest and strongest skills for intelligent insights
  const { weakestSkill, strongestSkill } = useMemo(() => {
    const sorted = [...skillsBreakdown].sort((a, b) => a.score - b.score);
    return {
      weakestSkill: sorted[0],
      strongestSkill: sorted[sorted.length - 1],
    };
  }, [skillsBreakdown]);

  // Targeted assessment recommendation based on weakest skill
  const targetedAssessment = useMemo(() => {
    const matching = assessments.find(
      (a) => a.category === weakestSkill.key || a.type === weakestSkill.key
    );
    return matching || assessments[0] || null;
  }, [assessments, weakestSkill]);

  // Recent Activities
  const recentActivities = performance?.recentActivity || [];

  const handleStartTask = (taskId: string) => {
    navigate(`/student/test/${taskId}`);
  };

  const handleReviewTask = (taskId: string) => {
    navigate(`/student/test/${taskId}/result`);
  };

  if (isLoading) {
    return (
      <div className="space-y-10 animate-fade-in max-w-full">
        <div className="h-20 bg-white border border-[#E5E9E4] rounded-2xl animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-white border border-[#E5E9E4] rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-80 bg-white border border-[#E5E9E4] rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-10 sm:space-y-12 animate-fade-in max-w-full">
      {/* ========================================================================= */}
      {/* 1. ELEGANT HEADER (24-32px spacing, greeting + branch + attendance badge) */}
      {/* ========================================================================= */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E9E4]">
        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#172018] tracking-tight">
            {greeting}, {firstName} 👋
          </h1>
          <p className="text-sm sm:text-base text-[#69716A] font-medium">
            {studentMetaStr}
          </p>
        </div>

        {/* Attendance Action or Status Badge */}
        <div className="flex items-center gap-3">
          {isAttendedToday ? (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#EEF3EA] text-[#2E4420] border border-[#DFE8D9] rounded-xl text-xs sm:text-sm font-bold shadow-2xs">
              <CheckCircle2 className="w-4 h-4 text-[#3D5A2B]" />
              <span>Attendance Marked Today</span>
            </div>
          ) : (
            <Link to="/student/attendance">
              <Button
                variant="primary"
                size="md"
                icon={<ScanLine className="w-4 h-4" />}
                className="font-bold shadow-xs hover:shadow-sm bg-[#3D5A2B] hover:bg-[#2E4420] text-white"
              >
                Mark Attendance →
              </Button>
            </Link>
          )}
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. TOP OVERVIEW (Spacious 4 Statistics Cards)                             */}
      {/* ========================================================================= */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-[#172018] tracking-tight">
          Your Overview
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Card 1: Attendance */}
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-7 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:border-[#D3DCD0] transition-all duration-200">
            <span className="text-xs sm:text-sm font-semibold text-[#69716A]">Attendance</span>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#172018] mt-2 tracking-tight">
              {attendancePercent}%
            </p>
            <p className="text-xs sm:text-sm text-[#69716A] mt-1.5 font-medium">
              {attendanceDays} days present this term
            </p>
          </div>

          {/* Card 2: Tests Completed */}
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-7 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:border-[#D3DCD0] transition-all duration-200">
            <span className="text-xs sm:text-sm font-semibold text-[#69716A]">Tests Completed</span>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#172018] mt-2 tracking-tight">
              {testsCompleted}
            </p>
            <p className="text-xs sm:text-sm text-[#69716A] mt-1.5 font-medium">
              Assessments completed
            </p>
          </div>

          {/* Card 3: Average Score */}
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-7 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:border-[#D3DCD0] transition-all duration-200">
            <span className="text-xs sm:text-sm font-semibold text-[#69716A]">Average Score</span>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#2E4420] mt-2 tracking-tight">
              {typeof averageScore === 'number' ? averageScore.toFixed(1) : averageScore}%
            </p>
            <p className="text-xs sm:text-sm text-[#69716A] mt-1.5 font-medium">
              Overall score average
            </p>
          </div>

          {/* Card 4: Current Streak */}
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-7 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:border-[#D3DCD0] transition-all duration-200">
            <span className="text-xs sm:text-sm font-semibold text-[#69716A]">Current Streak</span>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#172018] mt-2 tracking-tight">
              {streakDays} <span className="text-base sm:text-lg font-semibold text-[#69716A]">{streakDays === 1 ? 'day' : 'days'}</span>
            </p>
            <p className="text-xs sm:text-sm text-[#69716A] mt-1.5 font-medium">
              Active daily consistency
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. TODAY'S PRACTICE — MAIN HERO SECTION (Most Important Section)          */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172018] tracking-tight">
              Today's Practice
            </h2>
            <p className="text-sm sm:text-base text-[#69716A] mt-1">
              Complete your daily placement practice and keep building your skills.
            </p>
          </div>

          {/* Right Progress & Streak Indicators */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-[#E5E9E4] shadow-2xs">
              <span className="text-xs font-bold text-[#172018]">
                {completedDailyCount} / {dailyTasks.length} completed
              </span>
              <div className="w-24 h-2 bg-[#EEF3EA] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#3D5A2B] rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <span className="text-xs font-bold text-[#3D5A2B]">{progressPercentage}%</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#FAF5EC] border border-[#EFE4D2] text-[#8C5D1E] rounded-xl text-xs font-bold shadow-2xs">
              <Flame className="w-4 h-4 text-[#D97706]" />
              <span>{streakDays} day streak</span>
            </div>
          </div>
        </div>

        {/* COMPLETION HERO STATE (When all 4 are completed) */}
        {allDailyCompleted ? (
          <div className="bg-gradient-to-br from-[#EEF3EA] via-white to-[#F7F9F5] border border-[#DFE8D9] rounded-2xl p-8 sm:p-10 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#3D5A2B] text-white flex items-center justify-center shadow-sm">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#1E3015] tracking-tight">
                  Today's Practice Complete 🎉
                </h3>
                <p className="text-xs sm:text-sm text-[#4D653E] font-medium mt-0.5">
                  4 / 4 completed • Average Score: {dailyAverageScore}% • 🔥 {streakDays} day streak
                </p>
              </div>
            </div>

            <p className="text-sm sm:text-base text-[#475442] leading-relaxed max-w-2xl">
              You've completed today's placement practice with great consistency. Review your answers below or come back tomorrow for a fresh rotated set.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link to="/student/aptitude">
                <Button variant="primary" size="md" className="bg-[#3D5A2B] hover:bg-[#2E4420] text-white font-bold">
                  View All Assessments →
                </Button>
              </Link>
            </div>
          </div>
        ) : null}

        {/* 4 SPACIOUS DAILY TASKS */}
        <div className="space-y-4">
          {dailyTasks.map((task) => {
            const isCompleted = task.status === 'COMPLETED';
            const isInProgress = task.status === 'IN_PROGRESS';

            return (
              <div
                key={task.id}
                className={`rounded-2xl border transition-all duration-200 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 ${
                  isCompleted
                    ? 'bg-[#FAFBF9] border-[#E8EDE5] shadow-2xs'
                    : 'bg-white border-[#E5E9E4] shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:border-[#CAD6C6]'
                }`}
              >
                {/* Left: Code, Title, Category, Metadata */}
                <div className="flex items-start gap-4 sm:gap-5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-sm flex-shrink-0 border ${
                      isCompleted
                        ? 'bg-[#EEF3EA] text-[#2E4420] border-[#DFE8D9]'
                        : 'bg-[#F5F7F3] text-[#3D5A2B] border-[#E5E9E4]'
                    }`}
                  >
                    {task.code || '01'}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-[#172018] tracking-tight">
                        {task.categoryLabel || task.title}
                      </h3>
                      <span className="text-xs font-semibold text-[#69716A] px-2 py-0.5 bg-[#F5F6F3] rounded-md border border-[#E5E9E4]">
                        {task.durationMinutes} min
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#69716A] font-medium">
                      Daily practice • {task.questionCount} questions • {task.totalMarks} marks
                    </p>
                  </div>
                </div>

                {/* Right: State Indicator + Action Button */}
                <div className="flex items-center justify-between sm:justify-end gap-4 flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F0F2EE]">
                  {/* Status Label */}
                  {isCompleted ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF3EA] border border-[#DFE8D9] text-[#2E4420] text-xs font-bold">
                      <Check className="w-3.5 h-3.5 text-[#3D5A2B]" />
                      <span>Completed ({task.attempt?.score ?? 10}/{task.totalMarks})</span>
                    </div>
                  ) : isInProgress ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      <span>In Progress</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#69716A]">
                      <span className="w-2 h-2 rounded-full bg-[#CBD3C8]" />
                      <span>Not Started</span>
                    </div>
                  )}

                  {/* Action Button */}
                  {isCompleted ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReviewTask(task.id)}
                      className="text-xs font-bold border-[#E5E9E4] text-[#172018] hover:bg-[#F5F6F3]"
                    >
                      Review Results →
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleStartTask(task.id)}
                      iconRight={<ArrowRight className="w-3.5 h-3.5" />}
                      className="text-xs font-bold bg-[#3D5A2B] hover:bg-[#2E4420] text-white shadow-2xs"
                    >
                      {isInProgress ? 'Continue →' : 'Start Test →'}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. YOUR PERFORMANCE & FOCUS AREA (2-Column Desktop Grid)                  */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        {/* Left Column: Skill Performance (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E9E4] p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9E4]">
              <div>
                <h2 className="text-xl font-bold text-[#172018] tracking-tight">Your Performance</h2>
                <p className="text-xs sm:text-sm text-[#69716A] mt-0.5">Your current placement readiness across key skills.</p>
              </div>
              <Link
                to="/student/performance"
                className="text-xs font-bold text-[#3D5A2B] hover:text-[#2E4420] hover:underline flex items-center gap-1"
              >
                View details →
              </Link>
            </div>

            {/* Thin Modern Skill Bars */}
            <div className="space-y-4 pt-4">
              {skillsBreakdown.map((skill) => (
                <div key={skill.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                    <span className="text-[#172018]">{skill.label}</span>
                    <span className="font-bold text-[#172018]">{skill.score}%</span>
                  </div>
                  <div className="h-2 bg-[#F1F4EE] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#3D5A2B] rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(4, skill.score)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#F0F2EE] flex items-center justify-between text-xs text-[#69716A]">
            <span>Placement target threshold: <strong className="text-[#172018]">75%</strong></span>
            <span className="text-[#3D5A2B] font-bold">Updated daily</span>
          </div>
        </div>

        {/* Right Column: Intelligent Focus Area Card (5 cols) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#F4F7F2] via-white to-[#EEF3EA] rounded-2xl border border-[#DFE8D9] p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF2EB] text-[#92400E] border border-[#F3E2D0] text-[11px] font-bold uppercase tracking-wider">
                <Target className="w-3.5 h-3.5" />
                Focus Area
              </span>
              <span className="text-xs font-semibold text-[#69716A]">Current Score: {weakestSkill.score}%</span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#172018] tracking-tight">
                {weakestSkill.label}
              </h3>
              <p className="text-xs sm:text-sm text-[#69716A] leading-relaxed mt-2">
                Your current score in {weakestSkill.label} ({weakestSkill.score}%) is lower than your other skill areas. Focusing here will give you the fastest boost in placement readiness.
              </p>
            </div>

            <div className="p-4 bg-white/80 rounded-xl border border-[#DFE8D9] text-xs text-[#35482C] space-y-1">
              <p className="font-bold">Recommended Daily Practice:</p>
              <p className="text-[#69716A]">15 minutes of focused {weakestSkill.label.toLowerCase()} practice questions.</p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate('/student/aptitude')}
              className="w-full font-bold bg-[#3D5A2B] hover:bg-[#2E4420] text-white shadow-xs"
              iconRight={<ArrowRight className="w-4 h-4" />}
            >
              Practice Now →
            </Button>

            <p className="text-center text-[11px] text-[#69716A]">
              Your strongest area: <strong className="text-[#172018]">{strongestSkill.label} ({strongestSkill.score}%)</strong>
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. RECENT ACTIVITY & RECOMMENDED FOR YOU (2-Column Desktop Grid)          */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        {/* Left Column: Recent Activity (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E9E4] p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9E4]">
              <h2 className="text-xl font-bold text-[#172018] tracking-tight">Recent Activity</h2>
              <span className="text-xs text-[#69716A] font-medium">Latest Submissions</span>
            </div>

            {recentActivities.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <BookOpen className="w-8 h-8 text-[#69716A]/50 mx-auto" />
                <p className="text-sm font-semibold text-[#172018]">No assessments completed yet today.</p>
                <Link
                  to="/student/aptitude"
                  className="inline-block text-xs font-bold text-[#3D5A2B] hover:underline"
                >
                  Start your daily practice test →
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#F0F2EE]">
                {recentActivities.slice(0, 4).map((act, idx) => {
                  const pct = act.percentage;
                  const isHigh = pct >= 70;
                  const isMed = pct >= 50 && pct < 70;

                  return (
                    <div key={idx} className="py-3.5 first:pt-2 last:pb-0 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-[#EEF3EA] text-[#3D5A2B] flex items-center justify-center flex-shrink-0">
                          <Check className="w-4 h-4 stroke-[2.5]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-[#172018] truncate">
                            {act.assessmentTitle}
                          </p>
                          <p className="text-[11px] text-[#69716A] mt-0.5">
                            Completed {new Date(act.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </p>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0 flex items-center gap-2">
                        <div className="text-right">
                          <span className="text-xs sm:text-sm font-extrabold text-[#172018] block">
                            {act.score} / {act.totalMarks}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                            isHigh
                              ? 'bg-[#EEF3EA] text-[#2E4420] border border-[#DFE8D9]'
                              : isMed
                              ? 'bg-amber-50 text-amber-900 border border-amber-200'
                              : 'bg-rose-50 text-rose-800 border border-rose-200'
                          }`}
                        >
                          {act.percentage}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-2">
            <Link
              to="/student/performance"
              className="text-xs font-bold text-[#3D5A2B] hover:underline flex items-center gap-1"
            >
              View complete activity history →
            </Link>
          </div>
        </div>

        {/* Right Column: 1 Intelligent Recommendation (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E9E4] p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9E4]">
              <h2 className="text-xl font-bold text-[#172018] tracking-tight">Recommended for You</h2>
              <Sparkles className="w-4 h-4 text-[#3D5A2B]" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#3D5A2B]">
                Improve {weakestSkill.label}
              </span>
              <h3 className="text-lg font-bold text-[#172018]">
                {targetedAssessment?.title || `Daily ${weakestSkill.label} Set`}
              </h3>
              <p className="text-xs sm:text-sm text-[#69716A] leading-relaxed">
                Your current score is {weakestSkill.score}%. Practicing this module will reinforce fundamental concepts and raise your placement score.
              </p>
            </div>

            <div className="p-3.5 bg-[#F7F8F5] rounded-xl border border-[#E5E9E4] flex items-center justify-between text-xs text-[#69716A]">
              <span>{targetedAssessment?.questionCount || 10} Questions</span>
              <span>•</span>
              <span>~{targetedAssessment?.durationMinutes || 15} Minutes</span>
              <span>•</span>
              <span className="font-semibold text-[#172018]">{targetedAssessment?.totalMarks || 10} Marks</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <Button
              variant="primary"
              size="md"
              onClick={() =>
                targetedAssessment
                  ? navigate(`/student/test/${targetedAssessment.id}`)
                  : navigate('/student/aptitude')
              }
              className="w-full font-bold bg-[#3D5A2B] hover:bg-[#2E4420] text-white shadow-xs"
              iconRight={<ArrowUpRight className="w-4 h-4" />}
            >
              Start Practice →
            </Button>

            <div className="text-center">
              <Link
                to="/student/aptitude"
                className="text-xs font-bold text-[#69716A] hover:text-[#172018] hover:underline"
              >
                View all assessments →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. PROFILE COMPLETION BANNER (Only shown if < 100%)                       */}
      {/* ========================================================================= */}
      {profileCompletion < 100 && (
        <section className="bg-white rounded-2xl border border-[#E5E9E4] p-6 sm:p-7 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#EEF3EA] text-[#2E4420] flex items-center justify-center flex-shrink-0 font-bold border border-[#DFE8D9]">
              <User className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#172018]">Complete your profile</h3>
                <span className="text-xs font-bold text-[#3D5A2B] bg-[#EEF3EA] px-2 py-0.5 rounded-md border border-[#DFE8D9]">
                  {profileCompletion}% complete
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#69716A]">
                Add your skills, resume, and LinkedIn link to improve college placement readiness.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/student/profile')}
            className="text-xs font-bold border-[#E5E9E4] text-[#172018] hover:bg-[#F5F6F3] self-start sm:self-auto flex-shrink-0"
          >
            Complete Profile →
          </Button>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 7. MINIMAL FOOTER                                                         */}
      {/* ========================================================================= */}
      <footer className="pt-8 pb-6 border-t border-[#E5E9E4] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#69716A]">
        <div>
          <span className="font-bold text-[#172018]">KITStitude</span>
          <span> — Kamala Institute of Technology and Science</span>
        </div>

        <div className="flex items-center gap-6">
          <Link to="/student/support" className="hover:text-[#172018] hover:underline">
            Support & Help
          </Link>
          <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-[#172018] hover:underline">
            Privacy
          </a>
          <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-[#172018] hover:underline">
            Terms
          </a>
        </div>
      </footer>
    </div>
  );
}
