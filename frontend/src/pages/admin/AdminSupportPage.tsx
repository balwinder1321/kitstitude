import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { HelpCircle } from 'lucide-react';

const statusColors: Record<string, 'warning' | 'info' | 'success' | 'default'> = {
  OPEN: 'warning',
  IN_PROGRESS: 'info',
  RESOLVED: 'success',
  CLOSED: 'default',
};

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const res = await adminApi.supportTickets();
        setTickets(res.data.tickets || []);
      } catch {
        // Silently handle
      } finally {
        setIsLoading(false);
      }
    };
    fetchTickets();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-surface-dim rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/80">
        <div>
          <Badge variant="brown" size="sm" className="mb-1.5">Grievance Desk</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
            Student Support & Inquiries
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            Manage student support requests, attendance corrections, and test queries.
          </p>
        </div>

        <Badge variant="outline" size="sm">
          {tickets.length} Active Tickets
        </Badge>
      </div>

      {tickets.length === 0 ? (
        <Card padding="xl" className="text-center border-border/80">
          <div className="w-16 h-16 bg-surface-dim text-text-muted rounded-3xl flex items-center justify-center mx-auto mb-4">
            <HelpCircle className="w-8 h-8 opacity-60" />
          </div>
          <h3 className="text-lg font-bold text-brown-900">No Support Tickets Pending</h3>
          <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-sm mx-auto">
            All submitted grievances and inquiries are currently resolved.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {tickets.map((t: any) => (
            <Card key={t.id} hover padding="md" className="border-border/80 shadow-xs">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant={statusColors[t.status] || 'default'} size="xs">{t.status}</Badge>
                    <Badge variant="outline" size="xs">{t.category}</Badge>
                    <span className="text-xs font-mono font-bold text-text-muted">#{t.ticketNumber}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-brown-950 truncate">{t.subject}</h3>
                  <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">{t.description}</p>
                  <p className="text-[11px] text-text-muted pt-1">
                    Raised by: <strong className="text-brown-900">{t.user?.profile?.fullName || t.user?.rollNumber || t.user?.email}</strong> • {new Date(t.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
