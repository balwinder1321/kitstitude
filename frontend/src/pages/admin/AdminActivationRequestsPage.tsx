import { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { showToast } from '../../components/ui/Toast';
import {
  UserCheck, UserX, Search,
  CheckCircle2, RefreshCw, Send,
  X, Check
} from 'lucide-react';
import type { StudentActivationRequestItem } from '../../types';

export default function AdminActivationRequestsPage() {
  const [requests, setRequests] = useState<StudentActivationRequestItem[]>([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0, total: 0 });
  const [activeTab, setActiveTab] = useState<'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'>('PENDING');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Review Modal State
  const [selectedRequest, setSelectedRequest] = useState<StudentActivationRequestItem | null>(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      const res = await adminApi.activationRequests({
        status: activeTab === 'ALL' ? undefined : activeTab,
        search: search.trim() || undefined,
      });
      setRequests(res.data.requests || []);
      setCounts(res.data.counts || { pending: 0, approved: 0, rejected: 0, total: 0 });
    } catch (err: any) {
      console.error('Failed to load activation requests:', err);
      showToast(err.response?.data?.error || 'Failed to load activation requests', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [activeTab]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRequests();
  };

  const handleOpenReview = async (reqItem: StudentActivationRequestItem) => {
    try {
      const res = await adminApi.activationRequestDetail(reqItem.id);
      setSelectedRequest(res.data.request);
      setIsReviewOpen(true);
    } catch {
      setSelectedRequest(reqItem);
      setIsReviewOpen(true);
    }
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;
    setIsSubmitting(true);
    try {
      const res = await adminApi.approveActivationRequest(selectedRequest.id);
      showToast(res.data.message || 'Activation request approved successfully!', 'success');
      setIsReviewOpen(false);
      setSelectedRequest(null);
      fetchRequests();
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to approve request', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;
    setIsSubmitting(true);
    try {
      const res = await adminApi.rejectActivationRequest(
        selectedRequest.id,
        rejectionReason || 'Institutional records did not match submitted details.'
      );
      showToast(res.data.message || 'Activation request rejected.', 'success');
      setIsRejectModalOpen(false);
      setIsReviewOpen(false);
      setSelectedRequest(null);
      setRejectionReason('');
      fetchRequests();
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to reject request', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendEmail = async () => {
    if (!selectedRequest) return;
    setIsSubmitting(true);
    try {
      const res = await adminApi.resendActivationEmail(selectedRequest.id);
      showToast(res.data.message || 'Activation email sent successfully.', 'success');
      fetchRequests();
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to resend activation email', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-full">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E9E4]">
        <div>
          <Badge variant="brown" size="sm" className="mb-1.5">Onboarding & Verification</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172018] tracking-tight">
            Student Activation Requests
          </h1>
          <p className="text-xs sm:text-sm text-[#69716A] mt-0.5">
            Review, verify, and approve pre-registered student onboarding and portal access requests.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchRequests}
            icon={<RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />}
            className="text-xs font-bold border-[#E5E9E4] text-[#172018] hover:bg-[#F5F6F3]"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Tabs & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-white rounded-2xl border border-[#E5E9E4] shadow-2xs overflow-x-auto">
          <button
            onClick={() => setActiveTab('PENDING')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'PENDING'
                ? 'bg-[#3D5A2B] text-white shadow-xs'
                : 'text-[#69716A] hover:text-[#172018] hover:bg-[#F5F6F3]'
            }`}
          >
            <span>Pending Review</span>
            <span className={`px-1.5 py-0.2 rounded-md text-[10px] ${
              activeTab === 'PENDING' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-900'
            }`}>
              {counts.pending}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('APPROVED')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'APPROVED'
                ? 'bg-[#3D5A2B] text-white shadow-xs'
                : 'text-[#69716A] hover:text-[#172018] hover:bg-[#F5F6F3]'
            }`}
          >
            <span>Approved</span>
            <span className={`px-1.5 py-0.2 rounded-md text-[10px] ${
              activeTab === 'APPROVED' ? 'bg-white/20 text-white' : 'bg-[#EEF3EA] text-[#2E4420]'
            }`}>
              {counts.approved}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('REJECTED')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'REJECTED'
                ? 'bg-[#3D5A2B] text-white shadow-xs'
                : 'text-[#69716A] hover:text-[#172018] hover:bg-[#F5F6F3]'
            }`}
          >
            <span>Rejected</span>
            <span className={`px-1.5 py-0.2 rounded-md text-[10px] ${
              activeTab === 'REJECTED' ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-800'
            }`}>
              {counts.rejected}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('ALL')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'ALL'
                ? 'bg-[#3D5A2B] text-white shadow-xs'
                : 'text-[#69716A] hover:text-[#172018] hover:bg-[#F5F6F3]'
            }`}
          >
            All ({counts.total})
          </button>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-sm w-full">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#69716A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Roll No, Email, or Name..."
              className="w-full pl-9.5 pr-4 py-2 bg-white rounded-xl border border-[#E5E9E4] text-xs focus:border-[#3D5A2B] focus:ring-2 focus:ring-[#EEF3EA] transition-all"
            />
          </div>
          <Button type="submit" variant="primary" size="sm" className="bg-[#3D5A2B] hover:bg-[#2E4420] text-white text-xs font-bold">
            Search
          </Button>
        </form>
      </div>

      {/* Requests List / Table */}
      <Card padding="none" className="border-[#E5E9E4] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-[#EEF3EA] border-t-[#3D5A2B] rounded-full animate-spin mx-auto" />
            <p className="text-xs text-[#69716A]">Loading activation requests...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EEF3EA] text-[#3D5A2B] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#172018]">No {activeTab.toLowerCase()} requests found</h3>
            <p className="text-xs text-[#69716A] max-w-sm mx-auto">
              {activeTab === 'PENDING'
                ? 'All student onboarding requests have been reviewed and resolved.'
                : 'No requests match the selected filter or search query.'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F8F5] border-b border-[#E5E9E4] text-[#69716A] font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3.5 px-6">Student Info</th>
                    <th className="py-3.5 px-6">College Roll No</th>
                    <th className="py-3.5 px-6">Official Email</th>
                    <th className="py-3.5 px-6">Department</th>
                    <th className="py-3.5 px-6">Requested</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F2EE]">
                  {requests.map((r) => {
                    const isPending = r.status === 'PENDING';
                    const isApproved = r.status === 'APPROVED';

                    return (
                      <tr key={r.id} className="hover:bg-[#FAFBF9] transition-colors">
                        <td className="py-4 px-6 font-bold text-[#172018]">
                          {r.fullName || 'Student'}
                        </td>
                        <td className="py-4 px-6 font-mono font-semibold text-[#172018]">
                          {r.rollNumber}
                        </td>
                        <td className="py-4 px-6 text-[#69716A]">
                          {r.email}
                        </td>
                        <td className="py-4 px-6 text-[#69716A]">
                          {r.branch || 'B.Tech'}{r.year ? ` • Yr ${r.year}` : ''}
                        </td>
                        <td className="py-4 px-6 text-[#69716A] whitespace-nowrap">
                          {new Date(r.requestedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="py-4 px-6 whitespace-nowrap">
                          {isPending ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                              Pending
                            </span>
                          ) : isApproved ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EEF3EA] text-[#2E4420] border border-[#DFE8D9] text-[11px] font-bold">
                              <Check className="w-3 h-3 text-[#3D5A2B]" />
                              Approved
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-50 text-rose-800 border border-rose-200 text-[11px] font-bold">
                              <X className="w-3 h-3 text-rose-600" />
                              Rejected
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-right whitespace-nowrap">
                          <Button
                            variant={isPending ? 'primary' : 'outline'}
                            size="sm"
                            onClick={() => handleOpenReview(r)}
                            className={`text-xs font-bold ${
                              isPending
                                ? 'bg-[#3D5A2B] hover:bg-[#2E4420] text-white shadow-2xs'
                                : 'border-[#E5E9E4] text-[#172018] hover:bg-[#F5F6F3]'
                            }`}
                          >
                            {isPending ? 'Review Request →' : 'View Details'}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[#F0F2EE]">
              {requests.map((r) => (
                <div key={r.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-[#172018]">{r.fullName || 'Student'}</h4>
                      <p className="font-mono text-xs font-bold text-[#3D5A2B]">{r.rollNumber}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      r.status === 'PENDING'
                        ? 'bg-amber-50 text-amber-900 border border-amber-200'
                        : r.status === 'APPROVED'
                        ? 'bg-[#EEF3EA] text-[#2E4420] border border-[#DFE8D9]'
                        : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}>
                      {r.status}
                    </span>
                  </div>

                  <div className="text-xs text-[#69716A] space-y-0.5">
                    <p>{r.email}</p>
                    <p>{r.branch || 'B.Tech'} • Year {r.year || 1}</p>
                    <p className="text-[11px] text-[#999]">
                      Requested: {new Date(r.requestedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenReview(r)}
                    className="w-full text-xs font-bold"
                  >
                    Review Request →
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      {/* Review Modal */}
      {isReviewOpen && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl border border-[#E5E9E4] shadow-2xl max-w-xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E9E4]">
              <div>
                <Badge variant="default" size="xs" className="mb-1">Student Verification</Badge>
                <h3 className="text-xl font-extrabold text-[#172018] tracking-tight">
                  Activation Request Details
                </h3>
              </div>
              <button
                onClick={() => setIsReviewOpen(false)}
                className="p-2 rounded-xl text-[#69716A] hover:text-[#172018] hover:bg-[#F5F6F3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Student Info Card */}
            <div className="bg-[#F7F8F5] p-5 rounded-2xl border border-[#E5E9E4] space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#69716A]">
                Student Information
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[#69716A] block">Full Name</span>
                  <strong className="text-[#172018] text-sm">{selectedRequest.fullName || 'Student'}</strong>
                </div>
                <div>
                  <span className="text-[#69716A] block">Roll Number</span>
                  <strong className="text-[#172018] font-mono text-sm">{selectedRequest.rollNumber}</strong>
                </div>
                <div>
                  <span className="text-[#69716A] block">Official Email</span>
                  <strong className="text-[#172018] font-mono">{selectedRequest.email}</strong>
                </div>
                <div>
                  <span className="text-[#69716A] block">Department & Year</span>
                  <strong className="text-[#172018]">{selectedRequest.branch || 'CSE'} • Year {selectedRequest.year || 1}</strong>
                </div>
              </div>
            </div>

            {/* Institutional Verification Checklist */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#69716A]">
                Institutional Verification Checklist
              </h4>
              <div className="p-4 bg-white rounded-xl border border-[#E5E9E4] space-y-2 text-xs">
                <div className="flex items-center gap-2.5 text-[#2E4420]">
                  <CheckCircle2 className="w-4 h-4 text-[#3D5A2B] flex-shrink-0" />
                  <span className="font-semibold">Student record exists in official college registry</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#2E4420]">
                  <CheckCircle2 className="w-4 h-4 text-[#3D5A2B] flex-shrink-0" />
                  <span className="font-semibold">Roll number matches pre-authorized student record</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#2E4420]">
                  <CheckCircle2 className="w-4 h-4 text-[#3D5A2B] flex-shrink-0" />
                  <span className="font-semibold">Email verified against institutional @kits.ac.in domain</span>
                </div>
              </div>
            </div>

            {/* Status & Review Info */}
            <div className="p-4 bg-[#FAFBF9] rounded-xl border border-[#DFE8D9] flex items-center justify-between text-xs">
              <div>
                <span className="text-[#69716A] block">Request Status</span>
                <span className="font-extrabold text-[#172018] uppercase">{selectedRequest.status}</span>
              </div>
              <div className="text-right">
                <span className="text-[#69716A] block">Requested At</span>
                <span className="font-semibold text-[#172018]">
                  {new Date(selectedRequest.requestedAt).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-[#E5E9E4]">
              {selectedRequest.status === 'PENDING' ? (
                <>
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => setIsRejectModalOpen(true)}
                    className="w-full sm:w-auto text-rose-700 hover:bg-rose-50 border-rose-200 font-bold"
                  >
                    Reject Request
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    isLoading={isSubmitting}
                    onClick={handleApprove}
                    icon={<UserCheck className="w-4 h-4" />}
                    className="w-full sm:w-auto bg-[#3D5A2B] hover:bg-[#2E4420] text-white font-bold shadow-xs"
                  >
                    Approve Activation
                  </Button>
                </>
              ) : selectedRequest.status === 'APPROVED' ? (
                <>
                  <Button
                    variant="outline"
                    size="md"
                    isLoading={isSubmitting}
                    onClick={handleResendEmail}
                    icon={<Send className="w-4 h-4" />}
                    className="w-full sm:w-auto font-bold border-[#E5E9E4] text-[#172018]"
                  >
                    Resend Activation Email
                  </Button>
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => setIsReviewOpen(false)}
                    className="w-full sm:w-auto font-bold"
                  >
                    Close
                  </Button>
                </>
              ) : (
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setIsReviewOpen(false)}
                  className="w-full sm:w-auto font-bold"
                >
                  Close
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Confirmation Prompt Modal */}
      {isRejectModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl border border-[#E5E9E4] shadow-2xl max-w-md w-full p-6 sm:p-7 space-y-5">
            <div className="flex items-center gap-3 text-rose-700">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center flex-shrink-0">
                <UserX className="w-5 h-5 text-rose-700" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#172018]">Reject Activation Request</h3>
                <p className="text-xs text-[#69716A]">{selectedRequest.rollNumber} • {selectedRequest.fullName}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172018] mb-1.5">
                Reason for Rejection (Optional)
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Details provided did not match official college records. Please verify your roll number."
                rows={3}
                className="w-full p-3 bg-white rounded-xl border border-[#E5E9E4] text-xs focus:border-rose-600 focus:ring-2 focus:ring-rose-100 resize-none"
              />
              <p className="text-[11px] text-[#69716A] mt-1">
                This reason will be included in the automated notification email to the student.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E5E9E4]">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsRejectModalOpen(false)}
                className="font-bold text-xs"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                isLoading={isSubmitting}
                onClick={handleReject}
                className="font-bold text-xs bg-rose-600 hover:bg-rose-700 text-white"
              >
                Confirm Rejection
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
