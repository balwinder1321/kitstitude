import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assessmentApi } from '../../services/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { showToast } from '../../components/ui/Toast';
import {
  Clock, ChevronLeft, ChevronRight, Flag, AlertTriangle, Award
} from 'lucide-react';
import type { Question, AttemptResult } from '../../types';

export default function TestPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [attemptId, setAttemptId] = useState('');
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [assessmentInfo, setAssessmentInfo] = useState<any>(null);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Start assessment attempt
  useEffect(() => {
    const startTest = async () => {
      try {
        const res = await assessmentApi.start(id!);
        setQuestions(res.data.questions || []);
        setAttemptId(res.data.attempt.id);
        setExpiresAt(new Date(res.data.attempt.expiresAt));
        setAssessmentInfo(res.data.assessment);
      } catch (err: any) {
        showToast(err.response?.data?.error || 'Failed to initialize assessment', 'error');
        navigate('/student/aptitude');
      } finally {
        setIsLoading(false);
      }
    };
    startTest();
  }, [id, navigate]);

  const handleSubmit = useCallback(async (isAutoSubmit = false) => {
    if (isSubmitting || result) return;
    setIsSubmitting(true);

    try {
      const res = await assessmentApi.submit(id!, { attemptId, answers });
      setResult(res.data.result);
      showToast(
        isAutoSubmit ? 'Time expired. Assessment auto-submitted.' : 'Assessment submitted successfully!',
        isAutoSubmit ? 'warning' : 'success'
      );
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Submission failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  }, [id, attemptId, answers, isSubmitting, result]);

  // Assessment Timer
  useEffect(() => {
    if (!expiresAt) return;

    const interval = setInterval(() => {
      const now = new Date();
      const diff = expiresAt.getTime() - now.getTime();

      if (diff <= 0) {
        clearInterval(interval);
        setTimeLeft('00:00');
        handleSubmit(true);
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, handleSubmit]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-olive-200 border-t-olive-600 rounded-full animate-spin mx-auto" />
          <p className="text-xs text-text-muted font-medium">Preparing Assessment Questions...</p>
        </div>
      </div>
    );
  }

  // Result Scorecard Screen
  if (result) {
    const isPassed = result.passed;
    return (
      <div className="max-w-xl mx-auto py-6 animate-fade-in">
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-border shadow-[var(--shadow-card)] text-center space-y-6">
          <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto shadow-md ${
            isPassed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
          }`}>
            {isPassed ? <Award className="w-10 h-10" /> : <AlertTriangle className="w-10 h-10" />}
          </div>

          <div>
            <Badge variant={isPassed ? 'success' : 'error'} size="md" className="mb-2">
              {isPassed ? 'Assessment Passed' : 'Needs Practice'}
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brown-950">
              {isPassed ? 'Excellent Performance!' : 'Test Completed'}
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary mt-1">
              {assessmentInfo?.title || 'Daily Assessment'}
            </p>
          </div>

          <div className="p-6 bg-surface-dim rounded-2xl border border-border grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-[10px] uppercase font-bold text-text-muted">Total Marks</p>
              <p className="text-lg sm:text-xl font-extrabold text-brown-900 mt-0.5">
                {result.score} <span className="text-xs font-normal text-text-muted">/ {result.totalMarks}</span>
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-text-muted">Percentage</p>
              <p className="text-lg sm:text-xl font-extrabold text-olive-700 mt-0.5">{result.percentage}%</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-text-muted">Status</p>
              <p className={`text-xs font-bold mt-1.5 ${isPassed ? 'text-emerald-700' : 'text-rose-700'}`}>
                {isPassed ? 'PASSED' : 'RETAKE REQ'}
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              variant="outline"
              size="md"
              onClick={() => navigate('/student/aptitude')}
              className="w-full sm:w-auto font-semibold"
            >
              All Assessments
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate('/student/dashboard')}
              className="w-full sm:w-auto font-bold shadow-md"
            >
              Return to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const isTimeCritical = parseInt(timeLeft) <= 3;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Top Test Header Card */}
      <Card padding="sm" className="border-border/80 shadow-xs flex items-center justify-between gap-4">
        <div className="min-w-0">
          <Badge variant="default" size="xs" className="mb-1">Assessment Session</Badge>
          <h2 className="text-sm sm:text-base font-bold text-brown-950 truncate">
            {assessmentInfo?.title || 'Aptitude Test'}
          </h2>
          <p className="text-xs text-text-secondary">
            {answeredCount} of {questions.length} questions attempted
          </p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-mono text-sm font-extrabold border ${
            isTimeCritical
              ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
              : 'bg-olive-50 text-olive-800 border-olive-200'
          }`}>
            <Clock className="w-4 h-4" />
            <span>{timeLeft || '00:00'}</span>
          </div>
        </div>
      </Card>

      {/* Main Question Card */}
      {currentQuestion && (
        <Card padding="lg" className="border-border/80 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-border/80">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-olive-600 text-white font-extrabold text-xs flex items-center justify-center">
                {currentIndex + 1}
              </span>
              <span className="text-xs font-bold text-brown-900">
                Question {currentIndex + 1} of {questions.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="outline" size="xs">{currentQuestion.difficulty}</Badge>
              <Badge variant="default" size="xs">
                {currentQuestion.marks} Mark{currentQuestion.marks !== 1 ? 's' : ''}
              </Badge>
            </div>
          </div>

          {/* Question Text */}
          <p className="text-sm sm:text-base font-medium text-brown-950 leading-relaxed">
            {currentQuestion.questionText}
          </p>

          {/* Options List */}
          <div className="space-y-3 pt-2">
            {currentQuestion.options.map((opt) => {
              const isSelected = answers[currentQuestion.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt.id }))}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all duration-200 cursor-pointer flex items-center gap-3.5 ${
                    isSelected
                      ? 'border-olive-600 bg-olive-50/90 text-brown-950 shadow-xs'
                      : 'border-border bg-white hover:border-olive-300 hover:bg-surface-dim/70 text-text'
                  }`}
                >
                  <div className={`w-7 h-7 rounded-xl font-bold text-xs flex items-center justify-center flex-shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-olive-600 text-white'
                      : 'bg-surface-dim text-text-secondary border border-border'
                  }`}>
                    {opt.id}
                  </div>
                  <span className="text-xs sm:text-sm font-medium leading-relaxed">{opt.text}</span>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* Prev / Next / Submit Navigation */}
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="outline"
          size="md"
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
          icon={<ChevronLeft className="w-4 h-4" />}
        >
          Previous
        </Button>

        {currentIndex < questions.length - 1 ? (
          <Button
            variant="primary"
            size="md"
            onClick={() => setCurrentIndex((i) => i + 1)}
            iconRight={<ChevronRight className="w-4 h-4" />}
          >
            Next Question
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="md"
            onClick={() => handleSubmit(false)}
            isLoading={isSubmitting}
            icon={<Flag className="w-4 h-4" />}
            className="font-bold shadow-md"
          >
            Submit Assessment
          </Button>
        )}
      </div>

      {/* Question Navigator Grid */}
      <Card padding="md" className="border-border/80">
        <p className="text-xs font-bold text-brown-900 uppercase tracking-wider mb-3">
          Question Navigator
        </p>
        <div className="flex flex-wrap gap-2">
          {questions.map((q, idx) => {
            const isAnswered = !!answers[q.id];
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(idx)}
                className={`w-9 h-9 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-brown-900 text-white ring-2 ring-olive-500 ring-offset-2 scale-105'
                    : isAnswered
                    ? 'bg-olive-600 text-white shadow-2xs'
                    : 'bg-surface-dim text-text-muted hover:bg-olive-100 hover:text-olive-900 border border-border/80'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
