import { useEffect, useState } from 'react';
import { performanceApi } from '../../services/api';
import Card, { CardTitle } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import {
  TrendingUp, Target, BookOpen, Code, Award,
  BarChart3
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PerformanceData } from '../../types';

export default function PerformancePage() {
  const [data, setData] = useState<PerformanceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        const res = await performanceApi.get();
        setData(res.data.performance);
      } catch {
        // Silently handle
      } finally {
        setIsLoading(false);
      }
    };
    fetchPerformance();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-20 bg-surface-dim rounded-2xl animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-surface-dim rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const overallAvg = data?.assessments.overallAverage || 0;
  const readinessTier = overallAvg >= 75 ? 'Placement Ready' : overallAvg >= 50 ? 'Developing Proficiency' : 'Foundational Stage';

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/80">
        <div>
          <Badge variant="default" size="sm" className="mb-1.5">Academic Analytics</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
            Performance & Placement Growth
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            Evaluate your test scores, topic mastery, and placement assessment readiness over time.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={overallAvg >= 60 ? 'success' : 'brown'} size="md">
            Status: {readinessTier}
          </Badge>
        </div>
      </div>

      {/* 4 Stat Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card hover padding="md" className="border-border/80">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-text-muted uppercase">Aptitude Avg</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-brown-950">
                {data?.assessments.aptitudeAverage || 0}%
              </p>
            </div>
            <div className="p-2.5 rounded-2xl bg-olive-50 text-olive-700 border border-olive-200">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-text-secondary">Quantitative & Logical</p>
        </Card>

        <Card hover padding="md" className="border-border/80">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-text-muted uppercase">Coding Avg</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-brown-950">
                {data?.assessments.codingAverage || 0}%
              </p>
            </div>
            <div className="p-2.5 rounded-2xl bg-brown-50 text-brown-800 border border-brown-200">
              <Code className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-text-secondary">Logic & Algorithms</p>
        </Card>

        <Card hover padding="md" className="border-border/80">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-text-muted uppercase">Overall Avg</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-olive-700">
                {overallAvg}%
              </p>
            </div>
            <div className="p-2.5 rounded-2xl bg-olive-100 text-olive-800 border border-olive-200">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-text-secondary">Across All Assessments</p>
        </Card>

        <Card hover padding="md" className="border-border/80">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-text-muted uppercase">Tests Done</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-brown-950">
                {data?.assessments.totalCompleted || 0}
              </p>
            </div>
            <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-xs text-text-secondary">Assessments Evaluated</p>
        </Card>
      </div>

      {/* Topic Mastery Breakdown */}
      <Card padding="lg" className="border-border/80">
        <div className="flex items-center justify-between pb-4 border-b border-border/80 mb-6">
          <div>
            <CardTitle size="sm">Topic Mastery Breakdown</CardTitle>
            <p className="text-xs text-text-secondary mt-0.5">Average accuracy by question category</p>
          </div>
          <Badge variant="outline" size="xs">Live Calibration</Badge>
        </div>

        {data?.topicPerformance && data.topicPerformance.length > 0 ? (
          <div className="space-y-4">
            {data.topicPerformance.map((topic) => (
              <div key={topic.topic} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-semibold text-brown-900">{topic.topic}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-text-muted">{topic.attempts} tests attempted</span>
                    <span className="font-extrabold text-brown-950">{topic.averageScore}%</span>
                  </div>
                </div>
                <div className="h-2.5 bg-surface-dim rounded-full overflow-hidden p-0.5 border border-border/60">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      topic.averageScore >= 70 ? 'bg-olive-600' : topic.averageScore >= 40 ? 'bg-amber-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.min(100, topic.averageScore)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-text-muted">
            <BarChart3 className="w-10 h-10 mx-auto mb-2 opacity-50 text-olive-600" />
            <p className="text-xs sm:text-sm text-text-secondary">
              Topic scores will automatically populate as you complete daily aptitude and coding tests.
            </p>
          </div>
        )}
      </Card>

      {/* Test History Table */}
      <Card padding="lg" className="border-border/80">
        <div className="flex items-center justify-between pb-4 border-b border-border/80 mb-4">
          <div>
            <CardTitle size="sm">Assessment History Log</CardTitle>
            <p className="text-xs text-text-secondary mt-0.5">Verified submission scores and timestamps</p>
          </div>
        </div>

        {data?.recentActivity && data.recentActivity.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border/80 text-text-muted font-bold uppercase text-[11px] tracking-wider">
                  <th className="py-3 px-3">Assessment</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3 text-right">Score</th>
                  <th className="py-3 px-3 text-right">Percentage</th>
                  <th className="py-3 px-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {data.recentActivity.map((act, i) => (
                  <tr key={i} className="hover:bg-surface-dim/60 transition-colors">
                    <td className="py-3.5 px-3 font-semibold text-brown-950">{act.assessmentTitle}</td>
                    <td className="py-3.5 px-3">
                      <Badge variant={act.type === 'CODING' ? 'brown' : 'default'} size="xs">
                        {act.type}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-brown-900">
                      {act.score} <span className="text-text-muted font-normal">/ {act.totalMarks}</span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <Badge
                        variant={act.percentage >= 60 ? 'success' : act.percentage >= 40 ? 'warning' : 'error'}
                        size="xs"
                      >
                        {act.percentage}%
                      </Badge>
                    </td>
                    <td className="py-3.5 px-3 text-right text-text-muted">
                      {act.submittedAt ? new Date(act.submittedAt).toLocaleDateString('en-IN') : 'Recent'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10">
            <Award className="w-10 h-10 mx-auto mb-3 text-text-muted opacity-40" />
            <h4 className="text-sm font-bold text-brown-900">No Assessment Records Yet</h4>
            <p className="text-xs text-text-secondary mt-1 max-w-sm mx-auto">
              Take your first aptitude test to build your verifiable academic performance log.
            </p>
            <div className="mt-4">
              <Link to="/student/aptitude">
                <Button variant="primary" size="sm">Start Practice Test</Button>
              </Link>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
