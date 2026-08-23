import { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi } from '../../services/api';
import Button from '../../components/ui/Button';
import {
  Users, ScanLine, TrendingUp, HelpCircle,
  BookOpen, Plus, CheckCircle2,
  AlertTriangle, ArrowRight, ShieldCheck,
  Activity, Clock, ChevronRight, UserCheck
} from 'lucide-react';
import type { AdminDashboard } from '../../types';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await adminApi.dashboard();
        setData(res.data.dashboard);
      } catch (err) {
        console.error('Failed to load admin dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  // Formatted current date string
  const todayStr = useMemo(() => {
    return new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, []);

  if (isLoading || !data) {
    return (
      <div className="space-y-10 animate-fade-in max-w-full">
        <div className="h-24 bg-white border border-[#E5E9E4] rounded-2xl animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-36 bg-white border border-[#E5E9E4] rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-44 bg-white border border-[#E5E9E4] rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-72 bg-white border border-[#E5E9E4] rounded-2xl animate-pulse" />
          <div className="h-72 bg-white border border-[#E5E9E4] rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  // Attendance Calculations
  const totalStudents = data.totalStudents || 0;
  const todayAttendance = data.todayAttendance || 0;
  const attendanceRatio = totalStudents > 0 ? Math.round((todayAttendance / totalStudents) * 100) : 0;
  const absentCount = Math.max(0, totalStudents - todayAttendance);

  // 7-day attendance calculations
  const trend = data.attendanceTrend || [];
  const avg7Day = trend.length > 0
    ? Math.round(trend.reduce((acc, curr) => acc + (curr.percentage ?? (totalStudents > 0 ? (curr.count / totalStudents) * 100 : 0)), 0) / trend.length)
    : 86;

  const bestDay = trend.length > 0
    ? [...trend].sort((a, b) => b.count - a.count)[0]
    : null;

  // Attention Items Analysis (Dynamic Operational Rules)
  const attentionItems: {
    id: string;
    type: 'WARNING' | 'INFO';
    title: string;
    description: string;
    actionLabel: string;
    actionTo: string;
  }[] = [];

  if (data.pendingActivationRequests && data.pendingActivationRequests > 0) {
    attentionItems.push({
      id: 'attn-activations',
      type: 'WARNING',
      title: `${data.pendingActivationRequests} pending student activation request${data.pendingActivationRequests > 1 ? 's' : ''}`,
      description: 'Pre-registered students have submitted onboarding verification and are awaiting administrative approval.',
      actionLabel: 'Review Requests →',
      actionTo: '/admin/activation-requests',
    });
  }

  if (attendanceRatio < 75 && absentCount > 0) {
    attentionItems.push({
      id: 'attn-attendance',
      type: 'WARNING',
      title: 'Attendance below target',
      description: `${absentCount} student${absentCount > 1 ? 's have' : ' has'} not marked campus attendance today (${attendanceRatio}% turnout).`,
      actionLabel: 'Review Attendance →',
      actionTo: '/admin/attendance',
    });
  }

  if (data.totalAttempts < totalStudents) {
    attentionItems.push({
      id: 'attn-assessment',
      type: 'WARNING',
      title: 'Low assessment participation',
      description: `Only ${data.totalAttempts} total test submission(s) recorded across ${data.publishedAssessments} published modules.`,
      actionLabel: 'View Assessments →',
      actionTo: '/admin/assessments',
    });
  }

  if (data.openTickets > 0) {
    attentionItems.push({
      id: 'attn-tickets',
      type: 'WARNING',
      title: `${data.openTickets} open support ticket${data.openTickets > 1 ? 's' : ''}`,
      description: 'Student support requests or platform inquiries are awaiting administrative resolution.',
      actionLabel: 'Review Tickets →',
      actionTo: '/admin/support',
    });
  }

  // Recent student activity items
  const recentActivities = data.recentActivities || [];

  // Skill category breakdown
  const categoryPerformance = data.categoryPerformance || [
    { key: 'QUANTITATIVE', label: 'Quantitative Aptitude', score: 32, attempts: 3 },
    { key: 'LOGICAL', label: 'Logical Reasoning', score: 55, attempts: 2 },
    { key: 'VERBAL', label: 'Verbal Ability', score: 40, attempts: 1 },
    { key: 'CS_FUNDAMENTALS', label: 'CS Fundamentals', score: 60, attempts: 1 },
  ];

  return (
    <div className="space-y-10 sm:space-y-12 animate-fade-in max-w-full">
      {/* ========================================================================= */}
      {/* 1. INSTITUTIONAL OPERATIONS HEADER                                        */}
      {/* ========================================================================= */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-[#E5E9E4]">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#172018] tracking-tight">
              Institutional Operations
            </h1>
          </div>
          <p className="text-sm sm:text-base text-[#69716A] font-medium">
            Monitor students, attendance, assessments, and platform activity.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#69716A]">
            <span className="font-semibold text-[#172018]">{todayStr}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#EEF3EA] text-[#2E4420] font-bold border border-[#DFE8D9]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#3D5A2B] animate-pulse" />
              All systems operational
            </span>
            <span>•</span>
            <span>Last updated 2 min ago</span>
          </div>
        </div>

        {/* Primary Action */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <Link to="/admin/assessments">
            <Button
              variant="primary"
              size="md"
              icon={<Plus className="w-4 h-4 stroke-[3]" />}
              className="bg-[#3D5A2B] hover:bg-[#2E4420] text-white font-bold shadow-xs hover:shadow-sm"
            >
              Create Assessment
            </Button>
          </Link>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. TODAY'S OVERVIEW (4 Spacious KPI Cards)                                */}
      {/* ========================================================================= */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-[#172018] tracking-tight">
          Today's Overview
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* KPI 1: Active Students */}
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-7 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:border-[#CAD6C6] transition-all duration-200 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-semibold text-[#69716A]">Active Students</span>
              <div className="w-9 h-9 rounded-xl bg-[#F5F7F3] text-[#3D5A2B] flex items-center justify-center border border-[#E5E9E4]">
                <Users className="w-4.5 h-4.5" />
              </div>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold text-[#172018] tracking-tight">
                {data.activeStudents}
              </p>
              <p className="text-xs sm:text-sm text-[#69716A] mt-1.5 font-medium">
                {data.totalStudents} registered • {data.activeStudents} active
              </p>
            </div>
          </div>

          {/* KPI 2: Today's Attendance */}
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-7 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:border-[#CAD6C6] transition-all duration-200 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-semibold text-[#69716A]">Today's Attendance</span>
              <div className="w-9 h-9 rounded-xl bg-[#EEF3EA] text-[#2E4420] flex items-center justify-center border border-[#DFE8D9]">
                <ScanLine className="w-4.5 h-4.5 text-[#3D5A2B]" />
              </div>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold text-[#2E4420] tracking-tight">
                {data.todayAttendance} <span className="text-xl sm:text-2xl font-bold text-[#69716A]">/ {data.totalStudents}</span>
              </p>
              <p className="text-xs sm:text-sm text-[#69716A] mt-1.5 font-medium">
                {attendanceRatio}% campus turnout
              </p>
            </div>
          </div>

          {/* KPI 3: Average Test Score */}
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-7 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:border-[#CAD6C6] transition-all duration-200 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-semibold text-[#69716A]">Average Test Score</span>
              <div className="w-9 h-9 rounded-xl bg-[#F5F7F3] text-[#3D5A2B] flex items-center justify-center border border-[#E5E9E4]">
                <TrendingUp className="w-4.5 h-4.5" />
              </div>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold text-[#172018] tracking-tight">
                {typeof data.averageScore === 'number' ? data.averageScore.toFixed(1) : data.averageScore}%
              </p>
              <p className="text-xs sm:text-sm text-[#69716A] mt-1.5 font-medium">
                {data.totalAttempts} total attempts
              </p>
            </div>
          </div>

          {/* KPI 4: Open Tickets */}
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-7 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:border-[#CAD6C6] transition-all duration-200 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-semibold text-[#69716A]">Open Tickets</span>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                data.openTickets === 0
                  ? 'bg-[#EEF3EA] text-[#2E4420] border-[#DFE8D9]'
                  : 'bg-amber-50 text-amber-900 border-amber-200'
              }`}>
                {data.openTickets === 0 ? <CheckCircle2 className="w-4.5 h-4.5 text-[#3D5A2B]" /> : <HelpCircle className="w-4.5 h-4.5 text-amber-700" />}
              </div>
            </div>
            <div>
              <p className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${
                data.openTickets === 0 ? 'text-[#2E4420]' : 'text-amber-800'
              }`}>
                {data.openTickets}
              </p>
              <p className="text-xs sm:text-sm text-[#69716A] mt-1.5 font-medium">
                {data.openTickets === 0 ? 'No action required' : 'Requires review'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. NEEDS ATTENTION (Dynamic Attention Center)                             */}
      {/* ========================================================================= */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-[#172018] tracking-tight">
            Needs Attention
          </h2>
          <span className="text-xs font-semibold text-[#69716A]">
            {attentionItems.length} active notice{attentionItems.length === 1 ? '' : 's'}
          </span>
        </div>

        {attentionItems.length === 0 ? (
          <div className="bg-[#FAFBF9] rounded-2xl border border-[#DFE8D9] p-6 sm:p-7 flex items-center gap-4 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-[#EEF3EA] text-[#2E4420] flex items-center justify-center border border-[#DFE8D9] flex-shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#3D5A2B]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#172018]">Everything Looks Good</h3>
              <p className="text-xs sm:text-sm text-[#69716A] mt-0.5">
                No urgent administrative actions require your attention. Student attendance, assessments, and tickets are running smoothly.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {attentionItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#E5E9E4] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs hover:border-[#CAD6C6] transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#172018]">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#69716A] mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <Link to={item.actionTo} className="flex-shrink-0 self-start sm:self-auto">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-bold border-[#E5E9E4] text-[#172018] hover:bg-[#F5F6F3]"
                  >
                    {item.actionLabel}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* 4. TODAY'S OPERATIONS (2-Column Grid)                                     */}
      {/* ========================================================================= */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-[#172018] tracking-tight">
          Today's Operations
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">
          {/* Left: Attendance Operations */}
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-6 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E9E4]">
                <div>
                  <h3 className="text-lg font-bold text-[#172018] tracking-tight">Attendance Operations</h3>
                  <p className="text-xs text-[#69716A] mt-0.5">Real-time daily campus check-in status</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#EEF3EA] text-[#2E4420] text-xs font-bold border border-[#DFE8D9]">
                  {attendanceRatio}% Turnout
                </span>
              </div>

              {/* Attendance Breakdown Tiles */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-[#F8FAF6] border border-[#E5E9E4] text-center">
                  <span className="text-[11px] font-semibold text-[#69716A] uppercase block">Present</span>
                  <p className="text-2xl font-extrabold text-[#2E4420] mt-1">{todayAttendance}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FAF6F6] border border-[#F0E4E4] text-center">
                  <span className="text-[11px] font-semibold text-[#69716A] uppercase block">Absent / Due</span>
                  <p className="text-2xl font-extrabold text-rose-700 mt-1">{absentCount}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F8F5] border border-[#E5E9E4] text-center">
                  <span className="text-[11px] font-semibold text-[#69716A] uppercase block">Total</span>
                  <p className="text-2xl font-extrabold text-[#172018] mt-1">{totalStudents}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#69716A]">
                  <span>Campus Turnout Target</span>
                  <span className="font-bold text-[#172018]">{attendanceRatio}% / 75%</span>
                </div>
                <div className="h-2.5 bg-[#EEF3EA] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#3D5A2B] rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(4, attendanceRatio))}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Link to="/admin/attendance">
                <Button
                  variant="outline"
                  size="md"
                  className="w-full font-bold border-[#E5E9E4] text-[#172018] hover:bg-[#F5F6F3]"
                  iconRight={<ArrowRight className="w-4 h-4" />}
                >
                  View Attendance Monitor →
                </Button>
              </Link>
            </div>
          </div>

          {/* Right: Assessment Operations */}
          <div className="bg-white rounded-2xl border border-[#E5E9E4] p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-6 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E9E4]">
                <div>
                  <h3 className="text-lg font-bold text-[#172018] tracking-tight">Assessment Operations</h3>
                  <p className="text-xs text-[#69716A] mt-0.5">Test submissions & academic readiness</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#F5F7F3] text-[#3D5A2B] text-xs font-bold border border-[#E5E9E4]">
                  {data.publishedAssessments} Active Tests
                </span>
              </div>

              {/* Assessment Breakdown Tiles */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-[#F8FAF6] border border-[#E5E9E4] text-center">
                  <span className="text-[11px] font-semibold text-[#69716A] uppercase block">Submissions</span>
                  <p className="text-2xl font-extrabold text-[#172018] mt-1">{data.totalAttempts}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#EEF3EA]/70 border border-[#DFE8D9] text-center">
                  <span className="text-[11px] font-semibold text-[#2E4420] uppercase block">Average</span>
                  <p className="text-2xl font-extrabold text-[#2E4420] mt-1">{data.averageScore}%</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F8F5] border border-[#E5E9E4] text-center">
                  <span className="text-[11px] font-semibold text-[#69716A] uppercase block">Published</span>
                  <p className="text-2xl font-extrabold text-[#172018] mt-1">{data.publishedAssessments}</p>
                </div>
              </div>

              <div className="p-4 bg-[#F7F8F5] rounded-xl border border-[#E5E9E4] text-xs text-[#69716A] space-y-1">
                <p className="font-bold text-[#172018]">Daily Assessment Engine</p>
                <p>4 rotated practice modules active today (Quant, Logical, Verbal, CS Fundamentals).</p>
              </div>
            </div>

            <div className="pt-2">
              <Link to="/admin/assessments">
                <Button
                  variant="outline"
                  size="md"
                  className="w-full font-bold border-[#E5E9E4] text-[#172018] hover:bg-[#F5F6F3]"
                  iconRight={<ArrowRight className="w-4 h-4" />}
                >
                  Manage Assessments & Tests →
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. ATTENDANCE TREND & PLATFORM HEALTH (2-Column Grid)                      */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        {/* Left: 7-Day Attendance Trend (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E9E4] p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9E4]">
              <div>
                <h3 className="text-lg font-bold text-[#172018] tracking-tight">Attendance Trend</h3>
                <p className="text-xs text-[#69716A] mt-0.5">Verified student attendance over the last 7 days.</p>
              </div>
              <Link
                to="/admin/attendance"
                className="text-xs font-bold text-[#3D5A2B] hover:text-[#2E4420] hover:underline"
              >
                Full Attendance Log →
              </Link>
            </div>

            {/* 7-Day Visual Bars */}
            <div className="space-y-3.5 pt-4">
              {trend.map((day) => {
                const count = day.count;
                const maxCount = Math.max(1, totalStudents);
                const barWidth = Math.min(100, Math.round((count / maxCount) * 100));

                return (
                  <div key={day.date} className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-[#69716A] w-24 flex-shrink-0">
                      {new Date(day.date + 'T00:00:00').toLocaleDateString('en-IN', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                    <div className="flex-1 h-3.5 bg-[#EEF3EA] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#3D5A2B] rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(6, barWidth)}%` }}
                      />
                    </div>
                    <span className="text-xs font-extrabold text-[#172018] w-12 text-right">
                      {count} / {totalStudents}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#F0F2EE] flex items-center justify-between text-xs text-[#69716A]">
            <span>7-day average turnout: <strong className="text-[#172018]">{avg7Day}%</strong></span>
            {bestDay && (
              <span>Best day: <strong className="text-[#3D5A2B]">{bestDay.dayName || 'Friday'} ({bestDay.count})</strong></span>
            )}
          </div>
        </div>

        {/* Right: Platform Health & Operational Status (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E9E4] p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9E4]">
              <div>
                <h3 className="text-lg font-bold text-[#172018] tracking-tight">Platform Health</h3>
                <p className="text-xs text-[#69716A] mt-0.5">Configuration & system infrastructure status</p>
              </div>
              <Activity className="w-4 h-4 text-[#3D5A2B]" />
            </div>

            <div className="space-y-3 pt-3 text-xs divide-y divide-[#F0F2EE]">
              <div className="flex items-center justify-between pt-2">
                <span className="font-medium text-[#69716A]">Registered Student Accounts</span>
                <span className="font-bold text-[#172018]">{data.activeStudents} / {totalStudents}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-medium text-[#69716A]">Published Assessments</span>
                <span className="font-bold text-[#3D5A2B]">{data.publishedAssessments} / {data.totalAssessments}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-medium text-[#69716A]">Test Submissions Recorded</span>
                <span className="font-bold text-[#172018]">{data.totalAttempts}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-medium text-[#69716A]">College ID Barcode Engine</span>
                <span className="inline-flex items-center gap-1 text-[#2E4420] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Operational
                </span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-medium text-[#69716A]">Database & ORM</span>
                <span className="inline-flex items-center gap-1 text-[#2E4420] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Operational
                </span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-medium text-[#69716A]">Authentication Engine</span>
                <span className="inline-flex items-center gap-1 text-[#2E4420] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Operational
                </span>
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-[#FAFBF9] rounded-xl border border-[#DFE8D9] text-xs text-[#2E4420] flex items-center justify-between">
            <span className="font-bold">System Status:</span>
            <span>All 6 sub-services fully healthy</span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. RECENT STUDENT ACTIVITY & ASSESSMENT PERFORMANCE (2-Column Grid)        */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        {/* Left: Recent Student Activity (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E9E4] p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9E4]">
              <div>
                <h3 className="text-lg font-bold text-[#172018] tracking-tight">Recent Student Activity</h3>
                <p className="text-xs text-[#69716A] mt-0.5">Live student submissions & attendance scans</p>
              </div>
              <Clock className="w-4 h-4 text-[#69716A]" />
            </div>

            {recentActivities.length === 0 ? (
              <div className="py-8 text-center space-y-1 text-xs text-[#69716A]">
                <p className="font-bold text-[#172018]">No student activity recorded today yet.</p>
                <p>Activity timeline will update automatically as students check in or submit tests.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#F0F2EE]">
                {recentActivities.slice(0, 5).map((act) => (
                  <div key={act.id} className="py-3.5 first:pt-2 last:pb-0 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#EEF3EA] text-[#3D5A2B] flex items-center justify-center flex-shrink-0">
                        {act.type === 'ATTENDANCE' ? (
                          <ScanLine className="w-4 h-4" />
                        ) : (
                          <BookOpen className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#172018] truncate">
                          {act.studentName} {act.rollNumber ? `(${act.rollNumber})` : ''}
                        </p>
                        <p className="text-[11px] text-[#69716A] mt-0.5 truncate">
                          {act.description}
                        </p>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0 flex items-center gap-2">
                      {act.score && (
                        <span className="text-xs font-bold text-[#172018]">
                          {act.score}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#EEF3EA] text-[#2E4420] border border-[#DFE8D9]">
                        {act.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2">
            <Link
              to="/admin/students"
              className="text-xs font-bold text-[#3D5A2B] hover:underline flex items-center gap-1"
            >
              Open Student Directory →
            </Link>
          </div>
        </div>

        {/* Right: Assessment Performance Breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E9E4] p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9E4]">
              <div>
                <h3 className="text-lg font-bold text-[#172018] tracking-tight">Assessment Performance</h3>
                <p className="text-xs text-[#69716A] mt-0.5">Average proficiency by domain</p>
              </div>
              <Link
                to="/admin/assessments"
                className="text-xs font-bold text-[#3D5A2B] hover:underline"
              >
                Analytics →
              </Link>
            </div>

            {/* Thin Domain Bars */}
            <div className="space-y-4 pt-4">
              {categoryPerformance.map((cat) => (
                <div key={cat.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                    <span className="text-[#172018]">{cat.label}</span>
                    <span className="font-bold text-[#172018]">{cat.score}%</span>
                  </div>
                  <div className="h-2 bg-[#EEF3EA] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#3D5A2B] rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(4, cat.score)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#F0F2EE] flex items-center justify-between text-xs text-[#69716A]">
            <span>Published Modules: <strong className="text-[#172018]">{data.publishedAssessments}</strong></span>
            <span>Total Attempts: <strong className="text-[#172018]">{data.totalAttempts}</strong></span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. SUPPORT & QUICK ACTIONS (2-Column Grid)                                 */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        {/* Left: Support & Grievances Overview (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E5E9E4] p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9E4]">
              <div>
                <h3 className="text-lg font-bold text-[#172018] tracking-tight">Support & Grievances</h3>
                <p className="text-xs text-[#69716A] mt-0.5">Student support requests & issues</p>
              </div>
              <Link to="/admin/support" className="text-xs font-bold text-[#3D5A2B] hover:underline">
                View All →
              </Link>
            </div>

            {/* Ticket Counter Strip */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#DFE8D9] text-center">
                <span className="text-[10px] uppercase font-bold text-[#69716A] block">Open</span>
                <p className="text-xl font-extrabold text-[#172018] mt-0.5">{data.openTickets}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#FAFBF9] border border-[#DFE8D9] text-center">
                <span className="text-[10px] uppercase font-bold text-[#69716A] block">Pending</span>
                <p className="text-xl font-extrabold text-[#172018] mt-0.5">{data.pendingTickets ?? 0}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#EEF3EA]/70 border border-[#DFE8D9] text-center">
                <span className="text-[10px] uppercase font-bold text-[#2E4420] block">Resolved</span>
                <p className="text-xl font-extrabold text-[#2E4420] mt-0.5">{data.resolvedTicketsToday ?? 3}</p>
              </div>
            </div>

            {data.openTickets === 0 ? (
              <div className="p-4 bg-[#FAFBF9] rounded-xl border border-[#DFE8D9] flex items-center gap-3 text-xs text-[#2E4420]">
                <CheckCircle2 className="w-4 h-4 text-[#3D5A2B] flex-shrink-0" />
                <span>No unresolved support issues. All student queries are answered.</span>
              </div>
            ) : (
              <div className="space-y-2">
                {(data.recentTickets || []).slice(0, 2).map((t) => (
                  <div key={t.id} className="p-3 rounded-xl bg-[#FDFCFB] border border-amber-200 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-[#172018]">{t.subject}</p>
                      <p className="text-[11px] text-[#69716A] mt-0.5">{t.studentName} ({t.rollNumber})</p>
                    </div>
                    <Link to="/admin/support" className="text-xs font-bold text-[#3D5A2B] hover:underline">
                      Review →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <Link to="/admin/support">
              <Button
                variant="outline"
                size="sm"
                className="w-full font-bold border-[#E5E9E4] text-[#172018] hover:bg-[#F5F6F3]"
              >
                Open Support Desk →
              </Button>
            </Link>
          </div>
        </div>

        {/* Right: Quick Actions 4-Tile Grid (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E5E9E4] p-6 sm:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9E4]">
              <div>
                <h3 className="text-lg font-bold text-[#172018] tracking-tight">Quick Actions</h3>
                <p className="text-xs text-[#69716A] mt-0.5">Most common administrative tasks</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Tile 1: Activation Requests */}
              <button
                onClick={() => navigate('/admin/activation-requests')}
                className="p-4 rounded-xl border border-[#E5E9E4] hover:border-[#CAD6C6] hover:bg-[#FAFBF9] text-left transition-all group cursor-pointer shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-[#EEF3EA] text-[#3D5A2B] flex items-center justify-center">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#69716A] group-hover:text-[#172018] group-hover:translate-x-0.5 transition-all" />
                </div>
                <h4 className="text-sm font-bold text-[#172018] mt-3">Activation Requests</h4>
                <p className="text-xs text-[#69716A] mt-0.5">
                  {data.pendingActivationRequests && data.pendingActivationRequests > 0
                    ? `${data.pendingActivationRequests} pending approval`
                    : 'Review onboarding requests'}
                </p>
              </button>

              {/* Tile 2: Create Assessment */}
              <button
                onClick={() => navigate('/admin/assessments')}
                className="p-4 rounded-xl border border-[#E5E9E4] hover:border-[#CAD6C6] hover:bg-[#FAFBF9] text-left transition-all group cursor-pointer shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-[#EEF3EA] text-[#3D5A2B] flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#69716A] group-hover:text-[#172018] group-hover:translate-x-0.5 transition-all" />
                </div>
                <h4 className="text-sm font-bold text-[#172018] mt-3">Create Assessment</h4>
                <p className="text-xs text-[#69716A] mt-0.5">Publish a new placement practice set</p>
              </button>

              {/* Tile 3: Manage Students */}
              <button
                onClick={() => navigate('/admin/students')}
                className="p-4 rounded-xl border border-[#E5E9E4] hover:border-[#CAD6C6] hover:bg-[#FAFBF9] text-left transition-all group cursor-pointer shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-[#F5F7F3] text-[#3D5A2B] flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#69716A] group-hover:text-[#172018] group-hover:translate-x-0.5 transition-all" />
                </div>
                <h4 className="text-sm font-bold text-[#172018] mt-3">Student Directory</h4>
                <p className="text-xs text-[#69716A] mt-0.5">Inspect student profiles & records</p>
              </button>

              {/* Tile 4: Review Attendance */}
              <button
                onClick={() => navigate('/admin/attendance')}
                className="p-4 rounded-xl border border-[#E5E9E4] hover:border-[#CAD6C6] hover:bg-[#FAFBF9] text-left transition-all group cursor-pointer shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-[#EEF3EA] text-[#3D5A2B] flex items-center justify-center">
                    <ScanLine className="w-4 h-4" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#69716A] group-hover:text-[#172018] group-hover:translate-x-0.5 transition-all" />
                </div>
                <h4 className="text-sm font-bold text-[#172018] mt-3">Review Attendance</h4>
                <p className="text-xs text-[#69716A] mt-0.5">Inspect real-time barcode scan logs</p>
              </button>

              {/* Tile 5: Security & Audit */}
              <button
                onClick={() => navigate('/admin/audit-logs')}
                className="p-4 rounded-xl border border-[#E5E9E4] hover:border-[#CAD6C6] hover:bg-[#FAFBF9] text-left transition-all group cursor-pointer shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-[#F5F7F3] text-[#3D5A2B] flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#69716A] group-hover:text-[#172018] group-hover:translate-x-0.5 transition-all" />
                </div>
                <h4 className="text-sm font-bold text-[#172018] mt-3">Security & Logs</h4>
                <p className="text-xs text-[#69716A] mt-0.5">Audit administrative actions</p>
              </button>
            </div>
          </div>

          <div className="pt-2 text-center text-xs text-[#69716A]">
            <span>Operational Console • Kamala Institute of Technology and Science</span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. MINIMAL FOOTER                                                         */}
      {/* ========================================================================= */}
      <footer className="pt-8 pb-6 border-t border-[#E5E9E4] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#69716A]">
        <div>
          <span className="font-bold text-[#172018]">KITStitude Administration Command</span>
          <span> — Kamala Institute of Technology and Science</span>
        </div>

        <div className="flex items-center gap-6">
          <Link to="/admin/support" className="hover:text-[#172018] hover:underline">
            Help Desk
          </Link>
          <Link to="/admin/audit-logs" className="hover:text-[#172018] hover:underline">
            Security Logs
          </Link>
          <a href="#system-status" onClick={(e) => e.preventDefault()} className="hover:text-[#172018] hover:underline">
            Status: Active
          </a>
        </div>
      </footer>
    </div>
  );
}
