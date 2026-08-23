import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { Users, Search } from 'lucide-react';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchStudents = async (searchTerm = '') => {
    setIsLoading(true);
    try {
      const res = await adminApi.students({ search: searchTerm, limit: 50 });
      setStudents(res.data.students || []);
    } catch {
      // Silently handle
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStudents(search);
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/80">
        <div>
          <Badge variant="brown" size="sm" className="mb-1.5">Official Registry</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
            Student Information Directory
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            Search, inspect, and verify student registrations and profile statuses.
          </p>
        </div>

        <Badge variant="outline" size="sm">
          {students.length} Records Loaded
        </Badge>
      </div>

      {/* Search Filter Bar */}
      <Card padding="sm" className="border-border/80 shadow-xs">
        <form onSubmit={handleSearch} className="flex gap-2 sm:gap-3">
          <div className="flex-1">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student name, roll number (e.g. 23CSE001), or @kits.ac.in email..."
              icon={<Search className="w-4 h-4" />}
            />
          </div>
          <Button type="submit" size="md" className="font-bold">
            Search
          </Button>
        </form>
      </Card>

      {/* Student List Table & Mobile Cards */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-surface-dim rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : students.length === 0 ? (
        <Card padding="xl" className="text-center border-border/80">
          <div className="w-16 h-16 bg-surface-dim text-text-muted rounded-3xl flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 opacity-60" />
          </div>
          <h3 className="text-lg font-bold text-brown-900">No Student Records Found</h3>
          <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-sm mx-auto">
            Try adjusting your search query or roll number.
          </p>
        </Card>
      ) : (
        <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-surface-canvas border-b border-border/80 text-text-muted font-bold uppercase text-[11px] tracking-wider">
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Roll Number</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Branch & Year</th>
                  <th className="py-3.5 px-4 hidden lg:table-cell">Email</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {students.map((s) => {
                  const initial = (s.fullName?.[0] || s.rollNumber?.[0] || 'S').toUpperCase();
                  return (
                    <tr key={s.id} className="hover:bg-surface-dim/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-olive-100 text-olive-800 font-bold text-xs flex items-center justify-center flex-shrink-0">
                            {initial}
                          </div>
                          <div>
                            <p className="font-bold text-brown-950">{s.fullName || 'Student'}</p>
                            <p className="text-[11px] text-text-muted md:hidden">{s.branch || 'B.Tech'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-olive-800">
                        {s.rollNumber}
                      </td>
                      <td className="py-3.5 px-4 hidden md:table-cell text-text-secondary">
                        <span className="font-semibold text-brown-900">{s.branch || 'B.Tech'}</span>
                        {s.year ? ` • Year ${s.year}` : ''}
                      </td>
                      <td className="py-3.5 px-4 hidden lg:table-cell text-text-muted font-mono text-xs">
                        {s.email}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={s.isActive ? 'success' : 'error'} size="xs">
                          {s.isActive ? 'Active' : 'Unactivated'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Badge variant="outline" size="xs">
                          {s.profileCompletion || 0}%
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
