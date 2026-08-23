import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { codingApi } from '../../services/api';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { showToast } from '../../components/ui/Toast';
import {
  Code, Search, CheckCircle2, ArrowRight, Clock,
  Award, Terminal, Layers
} from 'lucide-react';
import type { CodingProblemSummary } from '../../types';

export default function CodingPage() {
  const navigate = useNavigate();
  const [problems, setProblems] = useState<CodingProblemSummary[]>([]);
  const [stats, setStats] = useState({ total: 0, solved: 0, inProgress: 0, accuracy: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [selectedLanguage, setSelectedLanguage] = useState('ALL');

  useEffect(() => {
    const fetchChallenges = async () => {
      try {
        const res = await codingApi.listProblems({
          difficulty: selectedDifficulty !== 'ALL' ? selectedDifficulty : undefined,
          search: searchQuery.trim() || undefined,
        });
        setProblems(res.data.problems || []);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
      } catch {
        showToast('Failed to load coding challenges', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    fetchChallenges();
  }, [selectedDifficulty, searchQuery]);

  // Filter problems by language client-side
  const filteredProblems = problems.filter((p) => {
    if (selectedLanguage === 'ALL') return true;
    return p.supportedLanguages.includes(selectedLanguage.toLowerCase());
  });

  if (isLoading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div className="h-20 bg-surface-dim rounded-2xl animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-surface-dim rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-surface-dim rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 1. HEADER & INTRO */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-olive-50 text-olive-800 border border-olive-200 rounded-md text-[10px] font-bold uppercase tracking-wider">
              Online Judge
            </span>
            <span className="text-xs text-text-muted">Kamala Institute of Technology & Science</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
            Coding Arena & Online Judge
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Practice real programming problems, submit solutions, and get automated testcase evaluations.
          </p>
        </div>

        {/* Quick Language Support Tags */}
        <div className="flex items-center gap-1.5 text-xs text-text-muted">
          <span className="px-2.5 py-1 bg-white rounded-lg border border-border font-mono font-bold text-brown-950 shadow-2xs">Python 3</span>
          <span className="px-2.5 py-1 bg-white rounded-lg border border-border font-mono font-bold text-brown-950 shadow-2xs">Node.js</span>
          <span className="px-2.5 py-1 bg-white rounded-lg border border-border font-mono font-bold text-brown-950 shadow-2xs">C++</span>
          <span className="px-2.5 py-1 bg-white rounded-lg border border-border font-mono font-bold text-brown-950 shadow-2xs">Java</span>
        </div>
      </div>

      {/* 2. PROGRESS SUMMARY STATISTICS (4 EQUAL CARDS) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white rounded-2xl border border-border p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">Solved</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-brown-950 mt-2">
            {stats.solved} <span className="text-xs font-normal text-text-muted">problems</span>
          </p>
          <p className="text-[11px] text-text-muted mt-1">Full score earned</p>
        </div>

        <div className="bg-white rounded-2xl border border-border p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">In Progress</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-brown-950 mt-2">
            {stats.inProgress} <span className="text-xs font-normal text-text-muted">attempted</span>
          </p>
          <p className="text-[11px] text-text-muted mt-1">Partial score</p>
        </div>

        <div className="bg-white rounded-2xl border border-border p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">Available</span>
            <div className="w-8 h-8 rounded-xl bg-brown-50 text-brown-800 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-brown-950 mt-2">
            {stats.total} <span className="text-xs font-normal text-text-muted">challenges</span>
          </p>
          <p className="text-[11px] text-text-muted mt-1">Ready to practice</p>
        </div>

        <div className="bg-white rounded-2xl border border-border p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">Accuracy</span>
            <div className="w-8 h-8 rounded-xl bg-olive-50 text-olive-700 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-olive-700 mt-2">
            {stats.accuracy}%
          </p>
          <p className="text-[11px] text-text-muted mt-1">Success rate</p>
        </div>
      </div>

      {/* 3. SEARCH & FILTER BAR */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-border shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search challenges by problem title, keyword, or topic..."
              className="w-full pl-10 pr-4 py-2.5 bg-surface-canvas rounded-xl border border-border text-xs sm:text-sm text-brown-950 placeholder:text-text-muted focus:outline-none focus:border-olive-500 transition-colors"
            />
          </div>

          {/* Difficulty Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {['ALL', 'EASY', 'MEDIUM', 'HARD'].map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedDifficulty === diff
                    ? 'bg-brown-950 text-white shadow-2xs'
                    : 'bg-surface-canvas text-text-secondary hover:bg-surface-dim hover:text-brown-950'
                }`}
              >
                {diff === 'ALL' ? 'All Difficulties' : diff}
              </button>
            ))}
          </div>
        </div>

        {/* Language Filter Chips */}
        <div className="flex items-center gap-2 pt-2 border-t border-border-subtle overflow-x-auto text-xs">
          <span className="text-text-muted font-semibold flex items-center gap-1">
            <Terminal className="w-3.5 h-3.5" /> Language:
          </span>
          {['ALL', 'Python', 'JavaScript', 'C++', 'Java'].map((lang) => (
            <button
              key={lang}
              onClick={() => setSelectedLanguage(lang)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedLanguage === lang
                  ? 'bg-olive-600 text-white'
                  : 'bg-surface-canvas text-text-secondary hover:bg-surface-dim'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* 4. CHALLENGES GRID (3 Columns Desktop, 2 Tablet, 1 Mobile) */}
      {filteredProblems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-border p-12 text-center space-y-3">
          <div className="w-14 h-14 bg-surface-dim rounded-2xl flex items-center justify-center mx-auto text-text-muted">
            <Code className="w-7 h-7 opacity-60" />
          </div>
          <h3 className="text-lg font-bold text-brown-950">No Matching Challenges Found</h3>
          <p className="text-xs sm:text-sm text-text-secondary max-w-sm mx-auto">
            Try adjusting your search query, difficulty filter, or language selection.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProblems.map((prob) => (
            <div
              key={prob.id}
              className="bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-2xs hover:border-olive-400 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-brown-50 text-brown-900 flex items-center justify-center font-bold">
                      <Code className="w-4 h-4" />
                    </div>
                    <Badge
                      variant={
                        prob.difficulty === 'EASY'
                          ? 'success'
                          : prob.difficulty === 'MEDIUM'
                          ? 'brown'
                          : 'error'
                      }
                      size="xs"
                    >
                      {prob.difficulty}
                    </Badge>
                  </div>

                  {prob.isSolved ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-[10px] font-bold">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Solved
                    </span>
                  ) : prob.isAttempted ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-[10px] font-bold">
                      <Clock className="w-3 h-3 text-amber-600" /> Attempted
                    </span>
                  ) : null}
                </div>

                <div>
                  <h3 className="text-base font-bold text-brown-950 leading-snug">
                    {prob.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-text-muted mt-1.5">
                    <span>{prob.marks} Marks</span>
                    <span>•</span>
                    <span>{prob.totalTestCases} Test Cases</span>
                    <span>•</span>
                    <span>{prob.timeLimitMs}ms Limit</span>
                  </div>
                </div>

                {/* Supported language pills */}
                <div className="flex flex-wrap items-center gap-1 pt-1">
                  {prob.supportedLanguages.map((l) => (
                    <span
                      key={l}
                      className="px-2 py-0.5 bg-surface-dim rounded text-[10px] font-mono text-text-secondary"
                    >
                      {l}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-border-subtle">
                <Button
                  variant={prob.isSolved ? 'outline' : 'primary'}
                  size="md"
                  onClick={() => navigate(`/student/coding/${prob.id}`)}
                  iconRight={<ArrowRight className="w-4 h-4" />}
                  className="w-full font-bold shadow-xs hover:shadow-sm"
                >
                  {prob.isSolved ? 'Review & Improve →' : 'Solve Challenge →'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
