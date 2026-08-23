import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { Shield } from 'lucide-react';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAuditLogs = async () => {
      try {
        const res = await adminApi.auditLogs({ limit: 50 });
        setLogs(res.data.auditLogs || []);
      } catch {
        // Silently handle
      } finally {
        setIsLoading(false);
      }
    };
    fetchAuditLogs();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 bg-surface-dim rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/80">
        <div>
          <Badge variant="brown" size="sm" className="mb-1.5">Compliance & Security</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
            Security & System Audit Trail
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            Immutable log of administrative operations, student scans, and authentication events.
          </p>
        </div>

        <Badge variant="outline" size="sm">
          {logs.length} Audit Entries
        </Badge>
      </div>

      {logs.length === 0 ? (
        <Card padding="xl" className="text-center border-border/80">
          <div className="w-16 h-16 bg-surface-dim text-text-muted rounded-3xl flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 opacity-60" />
          </div>
          <h3 className="text-lg font-bold text-brown-900">No Security Audit Logs Recorded</h3>
          <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-sm mx-auto">
            Security events and administrative actions will appear here automatically.
          </p>
        </Card>
      ) : (
        <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-surface-canvas border-b border-border/80 text-text-muted font-bold uppercase text-[11px] tracking-wider">
                  <th className="py-3.5 px-4">Event Action</th>
                  <th className="py-3.5 px-4">Actor</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Resource Target</th>
                  <th className="py-3.5 px-4">Result</th>
                  <th className="py-3.5 px-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {logs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-surface-dim/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-brown-950">
                      {log.action}
                    </td>
                    <td className="py-3.5 px-4 text-text-secondary">
                      {log.actor?.email || 'System / Auto'}
                    </td>
                    <td className="py-3.5 px-4 hidden md:table-cell text-text-muted font-mono text-xs">
                      {log.resource || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={log.result === 'SUCCESS' ? 'success' : 'error'} size="xs">
                        {log.result}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right text-text-muted font-mono text-xs">
                      {new Date(log.createdAt).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
