import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import Card, { CardTitle, CardDescription } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { showToast } from '../../components/ui/Toast';
import { BookOpen, Plus, Clock, Target, CheckCircle, Send, HelpCircle } from 'lucide-react';

interface AdminAssessment {
  id: string;
  title: string;
  description?: string;
  type: string;
  status: 'DRAFT' | 'PUBLISHED';
  durationMinutes: number;
  totalMarks: number;
  passingScore: number;
  category?: string;
  questionCount: number;
  attemptCount: number;
  createdAt: string;
}

export default function AdminAssessmentsPage() {
  const [assessments, setAssessments] = useState<AdminAssessment[]>([]);
  const [filterType, setFilterType] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [publishingId, setPublishingId] = useState<string | null>(null);

  // Form State
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'APTITUDE',
    category: 'QUANTITATIVE',
    durationMinutes: 30,
    totalMarks: 10,
    passingScore: 40,
    negativeMarking: 0,
    questions: [
      {
        questionText: '',
        category: 'QUANTITATIVE',
        difficulty: 'MEDIUM' as 'EASY' | 'MEDIUM' | 'HARD',
        options: [
          { id: 'A', text: '' },
          { id: 'B', text: '' },
          { id: 'C', text: '' },
          { id: 'D', text: '' },
        ],
        correctAnswer: 'A',
        explanation: '',
        marks: 1,
      },
    ],
  });

  const fetchAssessments = async (type = filterType) => {
    setIsLoading(true);
    try {
      const res = await adminApi.assessments(type !== 'ALL' ? { type } : {});
      setAssessments(res.data.assessments);
    } catch {
      showToast('Failed to load assessments', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAssessments(filterType);
  }, [filterType]);

  const handlePublish = async (id: string) => {
    setPublishingId(id);
    try {
      await adminApi.publishAssessment(id);
      showToast('Assessment published successfully!', 'success');
      fetchAssessments();
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to publish assessment', 'error');
    } finally {
      setPublishingId(null);
    }
  };

  const handleAddQuestion = () => {
    setForm((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          questionText: '',
          category: prev.category,
          difficulty: 'MEDIUM',
          options: [
            { id: 'A', text: '' },
            { id: 'B', text: '' },
            { id: 'C', text: '' },
            { id: 'D', text: '' },
          ],
          correctAnswer: 'A',
          explanation: '',
          marks: 1,
        },
      ],
    }));
  };

  const handleRemoveQuestion = (index: number) => {
    if (form.questions.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }));
  };

  const handleQuestionChange = (index: number, field: string, value: any) => {
    setForm((prev) => {
      const questions = [...prev.questions];
      questions[index] = { ...questions[index], [field]: value };
      return { ...prev, questions };
    });
  };

  const handleOptionChange = (qIndex: number, optId: string, text: string) => {
    setForm((prev) => {
      const questions = [...prev.questions];
      const options = questions[qIndex].options.map((opt) =>
        opt.id === optId ? { ...opt, text } : opt
      );
      questions[qIndex] = { ...questions[qIndex], options };
      return { ...prev, questions };
    });
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate questions
      for (let i = 0; i < form.questions.length; i++) {
        const q = form.questions[i];
        if (!q.questionText.trim()) {
          throw new Error(`Question ${i + 1} text is required.`);
        }
        for (const opt of q.options) {
          if (!opt.text.trim()) {
            throw new Error(`Question ${i + 1} option ${opt.id} text is required.`);
          }
        }
      }

      await adminApi.createAssessment(form);
      showToast('Assessment created successfully as DRAFT!', 'success');
      setShowCreateModal(false);
      // Reset form
      setForm({
        title: '',
        description: '',
        type: 'APTITUDE',
        category: 'QUANTITATIVE',
        durationMinutes: 30,
        totalMarks: 10,
        passingScore: 40,
        negativeMarking: 0,
        questions: [
          {
            questionText: '',
            category: 'QUANTITATIVE',
            difficulty: 'MEDIUM',
            options: [
              { id: 'A', text: '' },
              { id: 'B', text: '' },
              { id: 'C', text: '' },
              { id: 'D', text: '' },
            ],
            correctAnswer: 'A',
            explanation: '',
            marks: 1,
          },
        ],
      });
      fetchAssessments();
    } catch (err: any) {
      showToast(err.message || err.response?.data?.error || 'Failed to create assessment', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brown-800">Assessment Management</h1>
          <p className="text-text-secondary mt-1">
            Create, manage, and publish aptitude, coding, and technical assessments.
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} icon={<Plus className="w-4 h-4" />}>
          Create Assessment
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-border pb-2 overflow-x-auto">
        {['ALL', 'APTITUDE', 'CODING', 'TECHNICAL', 'MOCK_PLACEMENT'].map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              filterType === type
                ? 'bg-olive-600 text-white'
                : 'text-text-secondary hover:bg-surface-dim hover:text-text'
            }`}
          >
            {type.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-3 border-brown-200 border-t-brown-700 rounded-full animate-spin" />
        </div>
      ) : assessments.length === 0 ? (
        <Card className="text-center py-16">
          <BookOpen className="w-12 h-12 text-text-muted mx-auto mb-4 opacity-40" />
          <h3 className="text-lg font-semibold text-brown-800">No Assessments Found</h3>
          <p className="text-sm text-text-secondary mt-2">
            Click "Create Assessment" above to add your first test.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assessments.map((a) => (
            <Card key={a.id} className="flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Badge variant={a.type === 'CODING' ? 'info' : 'default'}>{a.type}</Badge>
                  {a.category && <Badge variant="outline">{a.category}</Badge>}
                </div>
                <Badge variant={a.status === 'PUBLISHED' ? 'success' : 'warning'}>
                  {a.status}
                </Badge>
              </div>

              <CardTitle>{a.title}</CardTitle>
              {a.description && <CardDescription>{a.description}</CardDescription>}

              <div className="flex items-center gap-4 mt-4 text-xs sm:text-sm text-text-muted">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {a.durationMinutes}m
                </span>
                <span className="flex items-center gap-1">
                  <Target className="w-3.5 h-3.5" /> {a.totalMarks} marks
                </span>
                <span className="flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5" /> {a.questionCount} Qs
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> {a.attemptCount} attempts
                </span>
              </div>

              <div className="mt-auto pt-4 flex items-center justify-between border-t border-border mt-4">
                <span className="text-xs text-text-muted">Pass: {a.passingScore}%</span>
                {a.status === 'DRAFT' && (
                  <Button
                    size="sm"
                    variant="primary"
                    isLoading={publishingId === a.id}
                    onClick={() => handlePublish(a.id)}
                    icon={<Send className="w-3.5 h-3.5" />}
                  >
                    Publish
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Assessment Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Assessment"
        size="lg"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-5 max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Assessment Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Quantitative Aptitude - Level 1"
              required
            />
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-border text-sm bg-white focus:border-olive-500 focus:ring-2 focus:ring-olive-200 transition-colors"
              >
                <option value="APTITUDE">Aptitude</option>
                <option value="CODING">Coding</option>
                <option value="TECHNICAL">Technical</option>
                <option value="MOCK_PLACEMENT">Mock Placement</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-border text-sm bg-white focus:border-olive-500 focus:ring-2 focus:ring-olive-200 transition-colors"
              >
                <option value="QUANTITATIVE">Quantitative</option>
                <option value="LOGICAL">Logical Reasoning</option>
                <option value="VERBAL">Verbal Ability</option>
                <option value="DATA_INTERPRETATION">Data Interpretation</option>
                <option value="CORE_CS">Core Computer Science</option>
              </select>
            </div>

            <Input
              label="Duration (Minutes)"
              type="number"
              min={5}
              max={300}
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: parseInt(e.target.value) || 30 })}
              required
            />

            <Input
              label="Passing Score (%)"
              type="number"
              min={0}
              max={100}
              value={form.passingScore}
              onChange={(e) => setForm({ ...form, passingScore: parseInt(e.target.value) || 40 })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">
              Description (Optional)
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Instructions and details for students..."
              rows={2}
              className="w-full px-4 py-2 rounded-lg border border-border text-sm bg-white focus:border-olive-500 focus:ring-2 focus:ring-olive-200 transition-colors resize-none"
            />
          </div>

          {/* Question Builder */}
          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-brown-800">
                Questions ({form.questions.length})
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddQuestion}
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Add Question
              </Button>
            </div>

            <div className="space-y-4">
              {form.questions.map((q, qIndex) => (
                <div
                  key={qIndex}
                  className="p-4 rounded-xl border border-border bg-surface-dim/60 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-olive-800">
                      Question {qIndex + 1}
                    </span>
                    {form.questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(qIndex)}
                        className="text-xs text-red-600 hover:text-red-800 font-medium"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <Input
                    label="Question Text"
                    value={q.questionText}
                    onChange={(e) =>
                      handleQuestionChange(qIndex, 'questionText', e.target.value)
                    }
                    placeholder="Enter question text..."
                    required
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => (
                      <div key={opt.id} className="flex items-center gap-2">
                        <span className="w-6 text-sm font-bold text-text-muted text-center">
                          {opt.id}
                        </span>
                        <input
                          type="text"
                          value={opt.text}
                          onChange={(e) => handleOptionChange(qIndex, opt.id, e.target.value)}
                          placeholder={`Option ${opt.id}`}
                          required
                          className="flex-1 px-3 py-1.5 rounded-lg border border-border text-sm bg-white focus:border-olive-500 focus:ring-1 focus:ring-olive-200"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block text-xs font-medium text-text-secondary mb-1">
                        Correct Answer
                      </label>
                      <select
                        value={q.correctAnswer}
                        onChange={(e) =>
                          handleQuestionChange(qIndex, 'correctAnswer', e.target.value)
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-border text-sm bg-white"
                      >
                        <option value="A">Option A</option>
                        <option value="B">Option B</option>
                        <option value="C">Option C</option>
                        <option value="D">Option D</option>
                      </select>
                    </div>

                    <Input
                      label="Explanation (Optional)"
                      value={q.explanation || ''}
                      onChange={(e) =>
                        handleQuestionChange(qIndex, 'explanation', e.target.value)
                      }
                      placeholder="Why this answer is correct"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Save as Draft
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
