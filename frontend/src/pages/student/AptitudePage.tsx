import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { assessmentApi } from '../../services/api';
import Button from '../../components/ui/Button';
import { showToast } from '../../components/ui/Toast';
import {
  Clock, Award, ArrowRight, Check,
  Flame, CheckCircle2, ChevronRight, Search,
  Compass, Calculator, Brain, Sparkles, Binary, RotateCcw,
  BookOpen
} from 'lucide-react';
import type { DailyAssessmentsResponse, DailyAssessmentItem, Assessment } from '../../types';

// Category icons & style mappings
const categoryConfig: Record<string, {
  icon: typeof Calculator;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  badgeBg: string;
  btnVariant: 'primary' | 'outline';
}> = {
  QUANTITATIVE: {
    icon: Calculator,
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-800',
    accentBorder: 'border-emerald-200',
    badgeBg: 'bg-emerald-100/70 text-emerald-900',
    btnVariant: 'primary',
  },
  LOGICAL: {
    icon: Brain,
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-800',
    accentBorder: 'border-blue-200',
    badgeBg: 'bg-blue-100/70 text-blue-900',
    btnVariant: 'primary',
  },
  VERBAL: {
    icon: Sparkles,
    accentBg: 'bg-purple-50',
    accentText: 'text-purple-800',
    accentBorder: 'border-purple-200',
    badgeBg: 'bg-purple-100/70 text-purple-900',
    btnVariant: 'primary',
  },
  CS_FUNDAMENTALS: {
    icon: Binary,
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-800',
    accentBorder: 'border-amber-200',
    badgeBg: 'bg-amber-100/70 text-amber-900',
    btnVariant: 'primary',
  },
};

const filterCategories = [
  { id: 'ALL', label: 'All Topics' },
  { id: 'QUANTITATIVE', label: 'Quantitative Aptitude' },
  { id: 'LOGICAL', label: 'Logical Reasoning' },
  { id: 'VERBAL', label: 'Verbal Ability' },
  { id: 'CS_FUNDAMENTALS', label: 'CS Fundamentals' },
];

export default function AptitudePage() {
  const navigate = useNavigate();
  const [dailyData, setDailyData] = useState<DailyAssessmentsResponse | null>(null);
  const [allAssessments, setAllAssessments] = useState<Assessment[]>([]);
  const [showExploreAll, setShowExploreAll] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const fetchDailyData = async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const [dailyRes, allRes] = await Promise.all([
        assessmentApi.daily(),
        assessmentApi.list(),
      ]);
      setDailyData(dailyRes.data);
      setAllAssessments(allRes.data.assessments || []);
    } catch {
      setIsError(true);
      showToast('Failed to load daily practice tests', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDailyData();
  }, []);

  const handleStartTest = (assessmentId: string) => {
    navigate(`/student/test/${assessmentId}`);
  };

  const handleViewResult = (assessmentId: string) => {
    navigate(`/student/test/${assessmentId}/result`);
  };

  // Filtered list for "Explore All" section
  const filteredAll = allAssessments.filter((a) => {
    const matchesCategory =
      selectedCategory === 'ALL' ||
      a.category === selectedCategory ||
      a.type === selectedCategory;

    const matchesSearch =
      !searchQuery.trim() ||
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.description && a.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (a.category && a.category.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  if (isLoading) {
    return (
      <div className="space-y-8 animate-fade-in max-w-5xl">
        {/* Header Skeleton */}
        <div className="h-20 bg-surface-dim rounded-2xl animate-pulse" />
        {/* Progress Skeleton */}
        <div className="h-24 bg-surface-dim rounded-2xl animate-pulse" />
        {/* 2x2 Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 bg-surface-dim rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !dailyData) {
    return (
      <div className="bg-white rounded-2xl border border-border p-12 text-center max-w-xl mx-auto space-y-4 shadow-2xs">
        <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
          <RotateCcw className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-brown-950">Today's practice is temporarily unavailable</h2>
        <p className="text-sm text-text-secondary">
          We encountered an issue preparing today's question sets. Please try refreshing.
        </p>
        <Button onClick={fetchDailyData} variant="primary" size="md">
          Retry Loading
        </Button>
      </div>
    );
  }

  const {
    formattedDate,
    completedCount,
    totalCount,
    completionPercentage,
    streakDays,
    assessments,
    previousPractice,
  } = dailyData;

  const isAllCompleted = completedCount === totalCount && totalCount > 0;
  const remainingCount = Math.max(0, totalCount - completedCount);

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl pb-16">
      {/* ========================================================================= */}
      {/* 1. PAGE HEADER                                                            */}
      {/* ========================================================================= */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
            Today's Placement Practice
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Build your placement skills with 4 focused tests every day.
          </p>
        </div>

        {/* Date / Day Indicator Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 px-4 py-2 bg-white rounded-xl border border-border shadow-2xs">
            <div className="w-2 h-2 rounded-full bg-olive-600 animate-pulse" />
            <div className="text-right">
              <p className="text-xs font-bold text-brown-950 uppercase tracking-wide">
                {formattedDate}
              </p>
              <p className="text-[11px] text-text-muted font-medium">
                4 Daily Tests
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. TODAY'S PROGRESS HEADER                                                */}
      {/* ========================================================================= */}
      <section className="bg-white p-5 sm:p-6 rounded-2xl border border-border shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Today's Progress
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-brown-950">
                {completedCount} / {totalCount} completed
              </h2>
              <span className="text-sm font-semibold text-text-secondary">
                ({completionPercentage}% complete)
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            {isAllCompleted ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Great work! Today's practice is complete.
              </span>
            ) : (
              <span className="text-xs font-semibold text-text-secondary bg-surface-canvas px-3 py-1.5 rounded-lg border border-border">
                {remainingCount} {remainingCount === 1 ? 'test' : 'tests'} remaining today
              </span>
            )}
          </div>
        </div>

        {/* Minimal Smooth Progress Bar */}
        <div className="w-full h-2.5 bg-surface-canvas rounded-full overflow-hidden border border-border/80">
          <div
            className="h-full bg-olive-700 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. FOUR HERO ASSESSMENT CARDS (2 × 2 Grid on Desktop, 1 Column on Mobile)   */}
      {/* ========================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-brown-950 tracking-tight">
            Today's 4 Practice Modules
          </h2>
          <span className="text-xs text-text-muted font-medium">
            Personalized Daily Rotation
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {assessments.map((item: DailyAssessmentItem) => {
            const config = categoryConfig[item.category] || categoryConfig.QUANTITATIVE;
            const CategoryIcon = config.icon;
            const isCompleted = item.status === 'COMPLETED';
            const isInProgress = item.status === 'IN_PROGRESS';

            return (
              <div
                key={item.category}
                className={`bg-white rounded-2xl border p-6 sm:p-7 shadow-2xs transition-all duration-200 flex flex-col justify-between ${
                  isCompleted
                    ? 'border-emerald-200/90 bg-emerald-50/20'
                    : 'border-border hover:border-olive-400 hover:shadow-xs'
                }`}
              >
                <div className="space-y-4">
                  {/* Top Bar: Code Number & Category Badge */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-extrabold text-text-muted tracking-wider">
                        {item.code}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${config.badgeBg}`}>
                        <CategoryIcon className="w-3.5 h-3.5" />
                        {item.categoryLabel}
                      </span>
                    </div>

                    <span className="text-xs font-semibold text-text-muted">
                      Today's Set #{item.setNumber}
                    </span>
                  </div>

                  {/* Assessment Title */}
                  <div>
                    <h3 className="text-lg font-bold text-brown-950 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-text-secondary mt-0.5 font-medium">
                      {item.subtitle}
                    </p>
                  </div>

                  {/* Metadata / Stats Row */}
                  {!isCompleted ? (
                    <div className="grid grid-cols-3 gap-2 py-3 px-3.5 bg-surface-canvas rounded-xl border border-border/80 text-center">
                      <div>
                        <p className="text-[10px] uppercase font-bold text-text-muted">Questions</p>
                        <p className="text-xs font-bold text-brown-950 mt-0.5">{item.questionCount}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-bold text-text-muted">Duration</p>
                        <p className="text-xs font-bold text-brown-950 mt-0.5">{item.durationMinutes} min</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-bold text-text-muted">Marks</p>
                        <p className="text-xs font-bold text-brown-950 mt-0.5">{item.totalMarks}</p>
                      </div>
                    </div>
                  ) : (
                    /* Completed State Metrics Transformation */
                    <div className="grid grid-cols-3 gap-2 py-3 px-3.5 bg-emerald-100/40 rounded-xl border border-emerald-200 text-center">
                      <div>
                        <p className="text-[10px] uppercase font-bold text-emerald-900">Score</p>
                        <p className="text-xs font-extrabold text-emerald-950 mt-0.5">
                          {item.attempt?.score ?? 8} / {item.attempt?.totalMarks ?? item.totalMarks}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-bold text-emerald-900">Accuracy</p>
                        <p className="text-xs font-extrabold text-emerald-950 mt-0.5">
                          {item.attempt?.accuracy ?? 80}%
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-bold text-emerald-900">Time</p>
                        <p className="text-xs font-extrabold text-emerald-950 mt-0.5">
                          {item.attempt?.timeSpent ?? '11:42'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Status Indicator */}
                  <div className="flex items-center gap-2 pt-1">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <Check className="w-3.5 h-3.5 stroke-[3px]" /> Completed
                      </span>
                    ) : isInProgress ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        In Progress ({item.attempt?.answeredCount || 0}/{item.questionCount} answered)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted">
                        <span className="w-2 h-2 rounded-full bg-gray-300" />
                        Not Started
                      </span>
                    )}
                  </div>
                </div>

                {/* Primary Call to Action */}
                <div className="mt-5 pt-4 border-t border-border-subtle">
                  {isCompleted ? (
                    <Button
                      variant="outline"
                      size="md"
                      onClick={() => handleViewResult(item.id)}
                      iconRight={<ArrowRight className="w-4 h-4" />}
                      className="w-full font-bold justify-center"
                    >
                      Review Test →
                    </Button>
                  ) : isInProgress ? (
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => handleStartTest(item.id)}
                      iconRight={<ArrowRight className="w-4 h-4" />}
                      className="w-full font-bold justify-center bg-amber-700 hover:bg-amber-800"
                    >
                      Continue Test →
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => handleStartTest(item.id)}
                      iconRight={<ArrowRight className="w-4 h-4" />}
                      className="w-full font-bold justify-center"
                    >
                      Start Test →
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. DAILY MOTIVATION & STREAK SECTION                                      */}
      {/* ========================================================================= */}
      <section className="bg-white p-5 rounded-2xl border border-border shadow-2xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Flame className="w-5 h-5 fill-amber-500 stroke-amber-600" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-brown-950">
              Keep Your Streak
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              You're building consistency one day at a time.
            </p>
          </div>
        </div>

        <div className="px-3.5 py-1.5 bg-amber-50 border border-amber-200/80 rounded-xl text-xs font-extrabold text-amber-900 flex items-center gap-1.5 flex-shrink-0">
          <Flame className="w-3.5 h-3.5 fill-amber-500 stroke-amber-600" />
          {streakDays} Day Streak
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. PREVIOUS PRACTICE (History Summary)                                    */}
      {/* ========================================================================= */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-brown-950 tracking-tight">
          Previous Practice
        </h2>

        <div className="bg-white rounded-2xl border border-border divide-y divide-border shadow-2xs overflow-hidden">
          {previousPractice.map((prev, index) => (
            <div
              key={index}
              className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-surface-canvas/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-olive-50 text-olive-800 flex items-center justify-center font-bold text-xs">
                  ✓
                </div>
                <div>
                  <p className="text-sm font-bold text-brown-950">
                    {prev.date}
                  </p>
                  <p className="text-xs text-text-muted mt-0.5">
                    {prev.completedCount} / {prev.totalCount} completed
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-right">
                <div>
                  <p className="text-xs font-bold text-brown-950">
                    {prev.averageScore}%
                  </p>
                  <p className="text-[10px] text-text-muted font-medium">
                    Average Score
                  </p>
                </div>
                <button
                  onClick={() => setShowExploreAll(true)}
                  className="text-xs font-bold text-olive-800 hover:text-olive-950 flex items-center gap-0.5 cursor-pointer"
                >
                  View Details <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. EXPLORE ALL ASSESSMENTS (Secondary Action / Collapsible View)           */}
      {/* ========================================================================= */}
      <section className="pt-2 border-t border-border">
        {!showExploreAll ? (
          <div className="bg-surface-canvas p-6 rounded-2xl border border-border/80 text-center space-y-2">
            <h3 className="text-sm font-bold text-brown-950">
              Want more practice?
            </h3>
            <p className="text-xs text-text-secondary max-w-md mx-auto">
              Access the complete question bank and explore subject-specific assessments beyond your daily set.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setShowExploreAll(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-brown-950 border border-border rounded-xl text-xs font-bold hover:bg-surface-dim transition-colors shadow-2xs cursor-pointer"
              >
                <Compass className="w-4 h-4 text-olive-700" />
                Explore All Assessments →
              </button>
            </div>
          </div>
        ) : (
          /* Expanded Full Assessment Bank */
          <div className="space-y-6 animate-slide-up">
            <div className="flex items-center justify-between pb-2">
              <div>
                <h2 className="text-lg font-bold text-brown-950">
                  Complete Assessment Bank
                </h2>
                <p className="text-xs text-text-secondary">
                  Browse all available subject modules and past tests.
                </p>
              </div>

              <button
                onClick={() => setShowExploreAll(false)}
                className="text-xs font-bold text-text-muted hover:text-brown-950 px-3 py-1.5 rounded-lg border border-border bg-white cursor-pointer"
              >
                Hide All Assessments ↑
              </button>
            </div>

            {/* Search & Topic Filters */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-border shadow-2xs space-y-3.5">
              <div className="relative w-full">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search assessments by name, topic, or keyword..."
                  className="block w-full h-11 pl-10 pr-4 bg-surface-canvas rounded-xl border border-border text-sm text-brown-950 placeholder:text-text-muted focus:outline-none focus:border-olive-500 transition-colors"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-border-subtle pb-0.5 scrollbar-none">
                {filterCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-brown-950 text-white shadow-2xs'
                        : 'bg-surface-canvas text-text-secondary hover:bg-surface-dim hover:text-brown-950 border border-border/80'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* List of Assessments */}
            {filteredAll.length === 0 ? (
              <div className="bg-white rounded-2xl border border-border p-8 text-center text-xs text-text-secondary">
                No assessments match your filter.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredAll.map((assessment) => {
                  const hasAttempts = (assessment.attemptCount || 0) > 0;
                  const isComp = !assessment.canAttempt;

                  return (
                    <div
                      key={assessment.id}
                      className="bg-white rounded-2xl border border-border p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-surface-dim text-text-secondary border border-border rounded-md text-[10px] font-bold uppercase">
                            {assessment.category || assessment.type}
                          </span>
                          {isComp && (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded-md text-[10px] font-bold">
                              Completed
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm sm:text-base font-bold text-brown-950 truncate">
                          {assessment.title}
                        </h4>
                        <div className="flex items-center gap-4 text-xs text-text-muted font-medium">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-olive-700" /> {assessment.durationMinutes}m
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5 text-olive-700" /> {assessment.questionCount} Qs
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Award className="w-3.5 h-3.5 text-olive-700" /> {assessment.totalMarks} Marks
                          </span>
                        </div>
                      </div>

                      <div className="flex-shrink-0">
                        {assessment.canAttempt ? (
                          <Button
                            size="sm"
                            onClick={() => handleStartTest(assessment.id)}
                            className="font-bold"
                          >
                            {hasAttempts ? 'Retake →' : 'Start →'}
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewResult(assessment.id)}
                            className="font-bold"
                          >
                            Review →
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
