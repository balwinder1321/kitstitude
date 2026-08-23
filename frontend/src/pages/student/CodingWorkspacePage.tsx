import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { codingApi } from '../../services/api';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { showToast } from '../../components/ui/Toast';
import {
  Play, Send, ArrowLeft, RotateCcw, Copy, Check,
  CheckCircle2, XCircle, Clock, Terminal,
  Code2, FileText, History, Info, Sparkles
} from 'lucide-react';
import type {
  CodingProblemDetail, CodingRunResult, CodingSubmissionResult, CodingSubmissionItem
} from '../../types';

export default function CodingWorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Problem State
  const [problem, setProblem] = useState<CodingProblemDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Editor State
  const [language, setLanguage] = useState<string>('python');
  const [code, setCode] = useState<string>('');
  const [fontSize, setFontSize] = useState<number>(14);

  // Workspace Panel State
  const [leftTab, setLeftTab] = useState<'problem' | 'submissions' | 'constraints'>('problem');
  const [bottomTab, setBottomTab] = useState<'samples' | 'custom' | 'output' | 'results'>('samples');
  const [mobileTab, setMobileTab] = useState<'problem' | 'code' | 'output' | 'tests'>('code');

  // Execution & Submission State
  const [customInput, setCustomInput] = useState<string>('');
  const [selectedSampleIndex, setSelectedSampleIndex] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [runResult, setRunResult] = useState<CodingRunResult | null>(null);
  const [submissionResult, setSubmissionResult] = useState<CodingSubmissionResult | null>(null);
  const [submissionHistory, setSubmissionHistory] = useState<CodingSubmissionItem[]>([]);
  const [copiedInputIndex, setCopiedInputIndex] = useState<number | null>(null);

  // Fetch Problem Details
  useEffect(() => {
    const fetchProblem = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const res = await codingApi.getProblem(id);
        const prob = res.data.problem;
        setProblem(prob);

        // Set default language & starter code
        const initialLang = prob.supportedLanguages.includes('python') ? 'python' : prob.supportedLanguages[0] || 'python';
        setLanguage(initialLang);
        setCode(prob.starterCodes?.[initialLang] || '# Write your solution here\n');

        // Preload custom input from first sample
        if (prob.sampleTestCases?.[0]?.input) {
          setCustomInput(prob.sampleTestCases[0].input);
        }

        // Fetch submissions
        fetchSubmissions();
      } catch {
        showToast('Failed to load coding challenge', 'error');
        navigate('/student/coding');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProblem();
  }, [id, navigate]);

  // Fetch student's submission history
  const fetchSubmissions = async () => {
    if (!id) return;
    try {
      const res = await codingApi.getSubmissions(id);
      setSubmissionHistory(res.data.submissions || []);
    } catch {
      // Ignore
    }
  };

  // Switch Language
  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
    if (problem?.starterCodes?.[newLang]) {
      setCode(problem.starterCodes[newLang]);
    }
  };

  // Reset to starter code
  const handleResetCode = () => {
    if (problem?.starterCodes?.[language]) {
      setCode(problem.starterCodes[language]);
      showToast('Code reset to default starter template', 'info');
    }
  };

  // Copy sample input to clipboard & custom input tab
  const handleCopyInput = (inputStr: string, idx: number) => {
    navigator.clipboard.writeText(inputStr);
    setCustomInput(inputStr);
    setCopiedInputIndex(idx);
    showToast('Input copied to clipboard & Custom Input tab', 'success');
    setTimeout(() => setCopiedInputIndex(null), 2000);
  };

  // Execute Code against Sample Tests
  const handleRunCode = async () => {
    if (!id || !code.trim()) {
      showToast('Please write some code before running', 'warning');
      return;
    }

    setIsRunning(true);
    setBottomTab('output');
    setMobileTab('output');

    try {
      const isCustom = bottomTab === 'custom';
      const payload: any = { code, language };
      if (isCustom) {
        payload.customInput = customInput;
      }

      const res = await codingApi.runCode(id, payload);
      setRunResult(res.data);

      if (res.data.compilerError) {
        showToast('Compilation error encountered', 'error');
      } else if (res.data.allPassed) {
        showToast('All sample test cases passed!', 'success');
      } else if (res.data.mode === 'CUSTOM_INPUT') {
        showToast('Custom input execution finished', 'success');
      } else {
        showToast('Some sample test cases failed', 'warning');
      }
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Code execution failed', 'error');
    } finally {
      setIsRunning(false);
    }
  };

  // Submit Solution for Hidden Test Evaluation
  const handleSubmitCode = async () => {
    if (!id || !code.trim()) {
      showToast('Please write code before submitting', 'warning');
      return;
    }

    setIsSubmitting(true);
    setBottomTab('results');
    setMobileTab('output');

    try {
      const res = await codingApi.submitCode(id, { code, language });
      setSubmissionResult(res.data);
      fetchSubmissions();

      if (res.data.status === 'ACCEPTED') {
        showToast('🎉 Solution Accepted! Full marks awarded.', 'success');
      } else if (res.data.status === 'PARTIALLY_CORRECT') {
        showToast(`Score: ${res.data.percentage}% - Partially correct`, 'warning');
      } else if (res.data.status === 'COMPILE_ERROR') {
        showToast('Compilation Error on submission', 'error');
      } else {
        showToast('Submission completed. Review test case results.', 'info');
      }
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Submission failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !problem) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-olive-200 border-t-olive-600 rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-text-secondary">Loading Coding Workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-9.5rem)] -my-4 -mx-2 sm:-mx-4 md:-mx-6 lg:-mx-8">
      {/* 1. TOP IDE WORKSPACE HEADER */}
      <header className="bg-white border-b border-border px-4 py-2.5 flex items-center justify-between gap-4 z-20 flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/student/coding"
            className="p-1.5 rounded-lg text-text-secondary hover:text-brown-950 hover:bg-surface-dim transition-colors"
            title="Back to Challenges"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold text-brown-950 truncate">
                {problem.title}
              </h1>
              <Badge
                variant={
                  problem.difficulty === 'EASY'
                    ? 'success'
                    : problem.difficulty === 'MEDIUM'
                    ? 'brown'
                    : 'error'
                }
                size="xs"
              >
                {problem.difficulty}
              </Badge>
            </div>
            <p className="text-[11px] text-text-muted hidden sm:block">
              Max Score: <strong className="text-brown-900">{problem.marks} Marks</strong> • Time Limit: {problem.timeLimitMs}ms
            </p>
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="flex lg:hidden items-center bg-surface-dim p-1 rounded-xl border border-border text-xs">
          <button
            onClick={() => setMobileTab('problem')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
              mobileTab === 'problem' ? 'bg-white text-brown-950 shadow-2xs' : 'text-text-muted'
            }`}
          >
            Problem
          </button>
          <button
            onClick={() => setMobileTab('code')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
              mobileTab === 'code' ? 'bg-white text-brown-950 shadow-2xs' : 'text-text-muted'
            }`}
          >
            Code
          </button>
          <button
            onClick={() => setMobileTab('output')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
              mobileTab === 'output' ? 'bg-white text-brown-950 shadow-2xs' : 'text-text-muted'
            }`}
          >
            Console
          </button>
        </div>

        {/* Primary Header Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRunCode}
            isLoading={isRunning}
            icon={<Play className="w-3.5 h-3.5" />}
            className="text-xs font-bold"
          >
            <span className="hidden sm:inline">Run Code</span>
            <span className="sm:hidden">Run</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleSubmitCode}
            isLoading={isSubmitting}
            icon={<Send className="w-3.5 h-3.5" />}
            className="text-xs font-bold shadow-xs hover:shadow-sm"
          >
            <span className="hidden sm:inline">Submit Solution</span>
            <span className="sm:hidden">Submit</span>
          </Button>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE BODY (Split on Desktop, Tabbed on Mobile) */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-surface-canvas">
        {/* LEFT PANEL: Problem Description, Constraints, Submissions (42% width on desktop) */}
        <div
          className={`lg:w-5/12 border-r border-border bg-white flex flex-col overflow-hidden ${
            mobileTab === 'problem' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Left Panel Tabs */}
          <div className="flex items-center border-b border-border px-3 bg-surface-canvas/50 text-xs">
            <button
              onClick={() => setLeftTab('problem')}
              className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 font-bold transition-all ${
                leftTab === 'problem'
                  ? 'border-olive-600 text-olive-800'
                  : 'border-transparent text-text-muted hover:text-text'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Description
            </button>

            <button
              onClick={() => setLeftTab('submissions')}
              className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 font-bold transition-all ${
                leftTab === 'submissions'
                  ? 'border-olive-600 text-olive-800'
                  : 'border-transparent text-text-muted hover:text-text'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Submissions ({submissionHistory.length})
            </button>

            <button
              onClick={() => setLeftTab('constraints')}
              className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 font-bold transition-all ${
                leftTab === 'constraints'
                  ? 'border-olive-600 text-olive-800'
                  : 'border-transparent text-text-muted hover:text-text'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              Constraints
            </button>
          </div>

          {/* Left Panel Content Body */}
          <div className="flex-1 p-5 overflow-y-auto space-y-6 text-sm">
            {leftTab === 'problem' && (
              <div className="space-y-6 animate-fade-in">
                {/* Problem Statement */}
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                    Problem Statement
                  </h2>
                  <div className="prose prose-sm max-w-none text-brown-950 font-normal leading-relaxed whitespace-pre-line">
                    {problem.problemStatement}
                  </div>
                </div>

                {/* Input & Output Format */}
                {problem.inputFormat && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Input Format
                    </h3>
                    <div className="p-3 bg-surface-dim rounded-xl border border-border/80 font-mono text-xs text-brown-900 whitespace-pre-line">
                      {problem.inputFormat}
                    </div>
                  </div>
                )}

                {problem.outputFormat && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Output Format
                    </h3>
                    <div className="p-3 bg-surface-dim rounded-xl border border-border/80 font-mono text-xs text-brown-900 whitespace-pre-line">
                      {problem.outputFormat}
                    </div>
                  </div>
                )}

                {/* Examples */}
                {problem.examples && problem.examples.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Examples
                    </h3>
                    {problem.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="bg-surface-canvas rounded-2xl border border-border p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-brown-950">
                          <span>Example {idx + 1}</span>
                          <button
                            onClick={() => handleCopyInput(ex.input, idx)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-olive-700 hover:text-olive-800 bg-white px-2 py-1 rounded-md border border-border shadow-2xs cursor-pointer"
                          >
                            {copiedInputIndex === idx ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copy Input
                              </>
                            )}
                          </button>
                        </div>

                        <div>
                          <p className="text-[11px] font-bold text-text-muted uppercase">Input:</p>
                          <pre className="mt-1 p-2.5 bg-white rounded-lg border border-border/80 font-mono text-xs text-brown-900 overflow-x-auto">
                            {ex.input}
                          </pre>
                        </div>

                        <div>
                          <p className="text-[11px] font-bold text-text-muted uppercase">Output:</p>
                          <pre className="mt-1 p-2.5 bg-white rounded-lg border border-border/80 font-mono text-xs text-brown-900 overflow-x-auto">
                            {ex.output}
                          </pre>
                        </div>

                        {ex.explanation && (
                          <div className="text-xs text-text-secondary pt-1 border-t border-border-subtle">
                            <strong>Explanation:</strong> {ex.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {leftTab === 'submissions' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Your Submissions History
                  </h3>
                  <button
                    onClick={fetchSubmissions}
                    className="text-xs text-olive-700 font-semibold hover:underline"
                  >
                    Refresh
                  </button>
                </div>

                {submissionHistory.length === 0 ? (
                  <div className="text-center py-12 space-y-2">
                    <History className="w-8 h-8 text-text-muted mx-auto opacity-50" />
                    <p className="text-xs sm:text-sm font-semibold text-brown-900">No Submissions Yet</p>
                    <p className="text-xs text-text-secondary">
                      Submit your code to see evaluation history and test scorecard.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {submissionHistory.map((sub) => (
                      <div
                        key={sub.id}
                        onClick={() => {
                          setCode(sub.code);
                          setLanguage(sub.language);
                          showToast('Loaded previous code into editor', 'info');
                        }}
                        className="p-3.5 bg-surface-canvas hover:bg-surface-dim rounded-xl border border-border cursor-pointer transition-colors space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                              sub.status === 'ACCEPTED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : sub.status === 'PARTIALLY_CORRECT'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {sub.status.replace(/_/g, ' ')}
                          </span>
                          <span className="text-xs font-extrabold text-brown-950">
                            {sub.score} / {problem.marks} Marks
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-text-muted font-mono">
                          <span>{sub.language.toUpperCase()}</span>
                          <span>{sub.executionTimeMs}ms</span>
                          <span>{new Date(sub.submittedAt).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {leftTab === 'constraints' && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Execution Constraints
                </h3>
                <div className="p-4 bg-surface-dim rounded-2xl border border-border space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-secondary">Time Limit:</span>
                    <span className="font-mono font-bold text-brown-950">{problem.timeLimitMs} ms</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-secondary">Memory Limit:</span>
                    <span className="font-mono font-bold text-brown-950">{problem.memoryLimitMb} MB</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-text-secondary">Maximum Marks:</span>
                    <span className="font-mono font-bold text-olive-700">{problem.marks} Marks</span>
                  </div>
                </div>

                {problem.constraints && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-1">
                      Problem Constraints
                    </h4>
                    <pre className="p-3 bg-surface-dim rounded-xl border border-border font-mono text-xs text-brown-900 whitespace-pre-line">
                      {problem.constraints}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Monaco Code Editor & Bottom Console (58% width on desktop) */}
        <div
          className={`lg:w-7/12 flex flex-col overflow-hidden bg-neutral-900 ${
            mobileTab === 'code' || mobileTab === 'output' || mobileTab === 'tests'
              ? 'flex'
              : 'hidden lg:flex'
          }`}
        >
          {/* Code Editor Toolbar */}
          <div className="bg-neutral-950 text-neutral-200 border-b border-neutral-800 px-4 py-2 flex items-center justify-between gap-3 flex-shrink-0 text-xs">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 font-bold text-neutral-300">
                <Code2 className="w-3.5 h-3.5 text-olive-400" />
                Language:
              </span>
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="bg-neutral-800 border border-neutral-700 text-white rounded-lg px-2.5 py-1 text-xs font-semibold focus:outline-none focus:border-olive-500 cursor-pointer"
              >
                {problem.supportedLanguages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang === 'python'
                      ? 'Python 3'
                      : lang === 'javascript'
                      ? 'JavaScript (Node.js)'
                      : lang === 'cpp'
                      ? 'C++ (g++)'
                      : lang === 'java'
                      ? 'Java'
                      : lang === 'c'
                      ? 'C'
                      : lang.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="bg-neutral-800 border border-neutral-700 text-neutral-300 rounded-lg px-2 py-1 text-[11px] cursor-pointer"
              >
                <option value={12}>12px</option>
                <option value={14}>14px</option>
                <option value={16}>16px</option>
                <option value={18}>18px</option>
              </select>

              <button
                onClick={handleResetCode}
                className="flex items-center gap-1 text-neutral-400 hover:text-white px-2 py-1 rounded hover:bg-neutral-800 transition-colors"
                title="Reset to starter code"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>
          </div>

          {/* Monaco Editor Container */}
          <div className="flex-1 min-h-[260px] relative bg-neutral-900">
            <Editor
              height="100%"
              language={language === 'js' ? 'javascript' : language === 'py' ? 'python' : language}
              value={code}
              onChange={(val) => setCode(val || '')}
              theme="vs-dark"
              options={{
                fontSize: fontSize,
                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                lineNumbers: 'on',
                automaticLayout: true,
                tabSize: 4,
                wordWrap: 'on',
                bracketPairColorization: { enabled: true },
                padding: { top: 12, bottom: 12 },
              }}
            />
          </div>

          {/* 3. BOTTOM TESTCASE / OUTPUT CONSOLE */}
          <div className="h-56 sm:h-64 border-t border-neutral-800 bg-neutral-950 flex flex-col flex-shrink-0 text-white">
            {/* Console Tabs */}
            <div className="flex items-center border-b border-neutral-800 px-3 bg-neutral-900 text-xs">
              <button
                onClick={() => setBottomTab('samples')}
                className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold transition-all ${
                  bottomTab === 'samples'
                    ? 'border-olive-500 text-olive-400'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Sample Tests ({problem.sampleTestCases.length})
              </button>

              <button
                onClick={() => setBottomTab('custom')}
                className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold transition-all ${
                  bottomTab === 'custom'
                    ? 'border-olive-500 text-olive-400'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                Custom Input
              </button>

              <button
                onClick={() => setBottomTab('output')}
                className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold transition-all ${
                  bottomTab === 'output'
                    ? 'border-olive-500 text-olive-400'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                Execution Output
              </button>

              <button
                onClick={() => setBottomTab('results')}
                className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold transition-all ${
                  bottomTab === 'results'
                    ? 'border-olive-500 text-olive-400'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Submission Results
              </button>
            </div>

            {/* Console Content */}
            <div className="flex-1 p-4 overflow-y-auto font-mono text-xs">
              {/* TAB 1: SAMPLE TESTS */}
              {bottomTab === 'samples' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    {problem.sampleTestCases.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedSampleIndex(idx)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          selectedSampleIndex === idx
                            ? 'bg-neutral-800 text-white border border-neutral-700 shadow-2xs'
                            : 'bg-neutral-900 text-neutral-400 hover:text-white'
                        }`}
                      >
                        Sample Case #{idx + 1}
                      </button>
                    ))}
                  </div>

                  {problem.sampleTestCases[selectedSampleIndex] && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1">
                        <span className="text-[11px] uppercase font-bold text-neutral-400">Input:</span>
                        <pre className="p-2.5 bg-neutral-900 rounded-lg border border-neutral-800 text-neutral-200 overflow-x-auto">
                          {problem.sampleTestCases[selectedSampleIndex].input}
                        </pre>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[11px] uppercase font-bold text-neutral-400">Expected Output:</span>
                        <pre className="p-2.5 bg-neutral-900 rounded-lg border border-neutral-800 text-neutral-200 overflow-x-auto">
                          {problem.sampleTestCases[selectedSampleIndex].expectedOutput}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: CUSTOM INPUT */}
              {bottomTab === 'custom' && (
                <div className="space-y-2 h-full flex flex-col">
                  <div className="flex items-center justify-between text-neutral-400 text-xs">
                    <span>Enter custom input to pipe into standard input (stdin):</span>
                    <span className="text-[10px]">Click "Run Code" to test</span>
                  </div>
                  <textarea
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Enter input here..."
                    className="flex-1 w-full bg-neutral-900 border border-neutral-800 rounded-lg p-2.5 text-xs text-neutral-100 font-mono focus:outline-none focus:border-olive-500"
                    rows={4}
                  />
                </div>
              )}

              {/* TAB 3: EXECUTION OUTPUT */}
              {bottomTab === 'output' && (
                <div>
                  {isRunning ? (
                    <div className="flex items-center gap-3 text-neutral-300 py-6 justify-center">
                      <div className="w-5 h-5 border-2 border-olive-400 border-t-transparent rounded-full animate-spin" />
                      <span>Executing solution in isolated sandbox...</span>
                    </div>
                  ) : runResult ? (
                    <div className="space-y-3 animate-fade-in">
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                              runResult.allPassed
                                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                : runResult.compilerError
                                ? 'bg-rose-950 text-rose-400 border border-rose-800'
                                : 'bg-amber-950 text-amber-400 border border-amber-800'
                            }`}
                          >
                            {runResult.compilerError
                              ? 'Compilation Error'
                              : runResult.allPassed
                              ? 'Sample Tests Passed'
                              : 'Test Cases Failed'}
                          </span>
                        </div>
                        <span className="text-neutral-400 text-[11px] flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {runResult.executionTimeMs} ms
                        </span>
                      </div>

                      {runResult.compilerError && (
                        <div className="p-3 bg-rose-950/60 border border-rose-800/80 rounded-lg text-rose-200 text-xs whitespace-pre-wrap">
                          {runResult.compilerError}
                        </div>
                      )}

                      {runResult.mode === 'CUSTOM_INPUT' ? (
                        <div className="space-y-2">
                          <div>
                            <span className="text-[11px] uppercase font-bold text-neutral-400">Stdout:</span>
                            <pre className="p-2.5 bg-neutral-900 rounded-lg border border-neutral-800 text-neutral-100 overflow-x-auto">
                              {runResult.stdout || '(Empty output)'}
                            </pre>
                          </div>
                          {runResult.stderr && (
                            <div>
                              <span className="text-[11px] uppercase font-bold text-rose-400">Stderr:</span>
                              <pre className="p-2.5 bg-rose-950/40 rounded-lg border border-rose-900 text-rose-300 overflow-x-auto">
                                {runResult.stderr}
                              </pre>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {runResult.testResults?.map((tr, idx) => (
                            <div
                              key={idx}
                              className={`p-2.5 rounded-lg border flex items-center justify-between text-xs ${
                                tr.passed
                                  ? 'bg-emerald-950/30 border-emerald-800 text-emerald-300'
                                  : 'bg-rose-950/30 border-rose-800 text-rose-300'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                {tr.passed ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-rose-400" />
                                )}
                                <span>Sample Case #{tr.testIndex}</span>
                              </div>
                              <div className="text-right">
                                <span>{tr.status}</span>
                                <span className="text-neutral-400 text-[10px] ml-2">({tr.executionTimeMs}ms)</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-neutral-500 py-8 text-center">
                      Click <strong className="text-neutral-300">Run Code</strong> to execute your solution against sample test cases.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: SUBMISSION RESULTS */}
              {bottomTab === 'results' && (
                <div>
                  {isSubmitting ? (
                    <div className="flex items-center gap-3 text-neutral-300 py-6 justify-center">
                      <div className="w-5 h-5 border-2 border-olive-400 border-t-transparent rounded-full animate-spin" />
                      <span>Evaluating hidden test cases on judge engine...</span>
                    </div>
                  ) : submissionResult ? (
                    <div className="space-y-4 animate-fade-in">
                      <div className="p-4 bg-neutral-900 rounded-xl border border-neutral-800 flex items-center justify-between">
                        <div>
                          <span
                            className={`px-2.5 py-1 rounded-md text-xs font-black uppercase tracking-wide ${
                              submissionResult.status === 'ACCEPTED'
                                ? 'bg-emerald-500 text-white'
                                : submissionResult.status === 'PARTIALLY_CORRECT'
                                ? 'bg-amber-500 text-white'
                                : 'bg-rose-600 text-white'
                            }`}
                          >
                            {submissionResult.status.replace(/_/g, ' ')}
                          </span>
                          <p className="text-neutral-400 text-xs mt-1.5">
                            Passed {submissionResult.passedTests} of {submissionResult.totalTests} test cases
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-2xl font-black text-olive-400">
                            {submissionResult.percentage}%
                          </p>
                          <p className="text-xs text-neutral-400">
                            {submissionResult.score} / {submissionResult.totalMarks} Marks
                          </p>
                        </div>
                      </div>

                      {/* Test cases summary list */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {submissionResult.testResults.map((tr, idx) => (
                          <div
                            key={idx}
                            className={`p-2 rounded-lg border text-center text-[11px] font-bold ${
                              tr.passed
                                ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                                : 'bg-rose-950/40 border-rose-800 text-rose-300'
                            }`}
                          >
                            <span>Test #{tr.testIndex}</span>
                            <span className="block text-[10px] mt-0.5">
                              {tr.passed ? '✓ Passed' : '✕ Failed'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-neutral-500 py-8 text-center">
                      Click <strong className="text-neutral-300">Submit Solution</strong> to grade against all hidden test cases.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
