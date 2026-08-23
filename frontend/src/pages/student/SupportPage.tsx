import { useState, useEffect } from 'react';
import { supportApi } from '../../services/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import { showToast } from '../../components/ui/Toast';
import { LifeBuoy, Plus } from 'lucide-react';
import type { SupportTicket } from '../../types';

const categories = ['LOGIN', 'ATTENDANCE', 'SCANNER', 'ASSESSMENT', 'PROFILE', 'TECHNICAL'] as const;
const statusColors: Record<string, 'default' | 'warning' | 'success' | 'info'> = {
  OPEN: 'warning',
  IN_PROGRESS: 'info',
  RESOLVED: 'success',
  CLOSED: 'default',
};

export default function SupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ category: 'ATTENDANCE' as string, subject: '', description: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchTickets = async () => {
    try {
      const res = await supportApi.listTickets();
      setTickets(res.data.tickets || []);
    } catch {
      // Silently handle
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await supportApi.createTicket(form);
      showToast('Support ticket submitted to administration!', 'success');
      setShowCreate(false);
      setForm({ category: 'ATTENDANCE', subject: '', description: '' });
      fetchTickets();
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to create support ticket', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/80">
        <div>
          <Badge variant="brown" size="sm" className="mb-1.5">Student Helpdesk & Grievances</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
            Support & Inquiry Tickets
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            Submit attendance corrections, test evaluation queries, or general technical issues.
          </p>
        </div>

        <Button
          onClick={() => setShowCreate(true)}
          icon={<Plus className="w-4 h-4" />}
          className="font-bold shadow-sm"
        >
          Raise Support Ticket
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-surface-dim rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <Card padding="xl" className="text-center border-border/80">
          <div className="w-16 h-16 bg-olive-50 text-olive-700 rounded-3xl flex items-center justify-center mx-auto mb-4">
            <LifeBuoy className="w-8 h-8 opacity-70" />
          </div>
          <h3 className="text-lg font-bold text-brown-900">No Support Tickets Raised</h3>
          <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-md mx-auto">
            Have a question regarding your barcode scanner, assessment score, or attendance record? Click the button above to contact the college coordinator.
          </p>
          <div className="mt-4">
            <Button variant="outline" size="sm" onClick={() => setShowCreate(true)}>
              Create First Ticket
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tickets.map((ticket) => (
            <Card key={ticket.id} hover padding="md" className="border-border/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge variant={statusColors[ticket.status] || 'default'} size="xs">
                    {ticket.status}
                  </Badge>
                  <span className="text-[11px] font-mono font-semibold text-text-muted">
                    #{ticket.ticketNumber}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-bold text-brown-950 line-clamp-1">
                  {ticket.subject}
                </h3>
                <p className="text-xs text-text-secondary mt-1 line-clamp-2 leading-relaxed">
                  {ticket.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between text-xs text-text-muted">
                <Badge variant="outline" size="xs">{ticket.category}</Badge>
                <span>{new Date(ticket.createdAt).toLocaleDateString('en-IN')}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Ticket Modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Raise Support Grievance Ticket"
        subtitle="Your request will be routed directly to the KITS administration"
        size="md"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-brown-900 mb-1.5">Issue Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-border text-sm bg-white focus:border-olive-600 focus:ring-3 focus:ring-olive-100 transition-all cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </div>

          <Input
            label="Subject Line"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Brief summary of the issue (e.g., ID Scanner attendance failed on 22 Aug)"
            required
          />

          <div>
            <label className="block text-xs font-semibold text-brown-900 mb-1.5">Detailed Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Provide complete context, error messages, and specifics..."
              rows={4}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-border text-sm bg-white focus:border-olive-600 focus:ring-3 focus:ring-olive-100 transition-all resize-none"
            />
          </div>

          <div className="pt-3 border-t border-border flex items-center justify-end gap-3">
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
            <Button type="submit" size="md" isLoading={isSubmitting} className="font-bold shadow-xs">
              Submit Ticket
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
