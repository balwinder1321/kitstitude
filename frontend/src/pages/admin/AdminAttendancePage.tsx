import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { ScanLine, Calendar } from 'lucide-react';

export default function AdminAttendancePage() {
  const [records, setRecords] = useState<any[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAttendance = async (d: string) => {
    setIsLoading(true);
    try {
      const res = await adminApi.attendance({ date: d, limit: 100 });
      setRecords(res.data.attendance || []);
      setTotal(res.data.pagination?.total || 0);
    } catch {
      // Silently handle
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance(date);
  }, [date]);

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/80">
        <div>
          <Badge variant="brown" size="sm" className="mb-1.5">Campus Attendance Logs</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
            Daily Attendance Monitoring
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            Inspect verified barcode scan timestamps and daily turnout across all branches.
          </p>
        </div>

        {/* Date Filter */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl border border-border shadow-2xs">
            <Calendar className="w-4 h-4 text-olive-700" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="text-xs sm:text-sm font-semibold text-brown-900 bg-transparent focus:outline-hidden cursor-pointer"
            />
          </div>
          <Badge variant="default" size="md">
            {total} Present
          </Badge>
        </div>
      </div>

      {/* Attendance Log Table */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 bg-surface-dim rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <Card padding="xl" className="text-center border-border/80">
          <div className="w-16 h-16 bg-surface-dim text-text-muted rounded-3xl flex items-center justify-center mx-auto mb-4">
            <ScanLine className="w-8 h-8 opacity-60" />
          </div>
          <h3 className="text-lg font-bold text-brown-900">No Attendance Records for {date}</h3>
          <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-sm mx-auto">
            No barcode scans were recorded on this date or it was a non-instructional weekend/holiday.
          </p>
        </Card>
      ) : (
        <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-surface-canvas border-b border-border/80 text-text-muted font-bold uppercase text-[11px] tracking-wider">
                  <th className="py-3.5 px-4">Student Name</th>
                  <th className="py-3.5 px-4">Roll Number</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Branch</th>
                  <th className="py-3.5 px-4">Scan Timestamp</th>
                  <th className="py-3.5 px-4 text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {records.map((r: any) => {
                  const initial = (r.user?.profile?.fullName?.[0] || r.user?.rollNumber?.[0] || 'S').toUpperCase();
                  return (
                    <tr key={r.id} className="hover:bg-surface-dim/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-olive-100 text-olive-800 font-bold text-xs flex items-center justify-center flex-shrink-0">
                            {initial}
                          </div>
                          <span className="font-bold text-brown-950">{r.user?.profile?.fullName || 'Student'}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-olive-800">
                        {r.user?.rollNumber || r.scannedIdentifier}
                      </td>
                      <td className="py-3.5 px-4 hidden md:table-cell text-text-secondary font-medium">
                        {r.user?.profile?.branch || 'B.Tech'}
                      </td>
                      <td className="py-3.5 px-4 text-text-muted font-mono text-xs">
                        {new Date(r.scannedAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Badge variant="success" size="xs">
                          {r.status || 'PRESENT'}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
