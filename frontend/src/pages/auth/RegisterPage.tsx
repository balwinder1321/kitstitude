import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import BrandLogo from '../../components/ui/BrandLogo';
import Badge from '../../components/ui/Badge';
import { UserPlus, CheckCircle2, Clock, XCircle, RefreshCw } from 'lucide-react';
import kitsCampusMain from '../../assets/kits-campus-main.jpg';

export default function RegisterPage() {
  const [rollNumber, setRollNumber] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Submitted Request Details
  const [submittedData, setSubmittedData] = useState<{
    id?: string;
    rollNumber: string;
    email: string;
    fullName?: string | null;
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'NOT_FOUND';
    requestedAt?: string;
    rejectionReason?: string | null;
  } | null>(null);

  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await authApi.requestActivation({
        rollNumber: rollNumber.trim().toUpperCase(),
        email: email.trim().toLowerCase(),
      });

      const request = res.data.request || {
        rollNumber: rollNumber.trim().toUpperCase(),
        email: email.trim().toLowerCase(),
        status: 'PENDING',
        requestedAt: new Date().toISOString(),
      };

      setSubmittedData(request);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
        'Registration failed. Please verify your roll number and college email.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckStatus = async () => {
    if (!submittedData?.rollNumber) return;
    setIsCheckingStatus(true);
    setError('');

    try {
      const res = await authApi.checkActivationStatus({
        rollNumber: submittedData.rollNumber,
        email: submittedData.email,
      });

      if (res.data.request) {
        setSubmittedData(res.data.request);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Unable to fetch current status.');
    } finally {
      setIsCheckingStatus(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F5] flex flex-col lg:flex-row w-full selection:bg-olive-100 selection:text-olive-900">
      {/* Left Visual Split (Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-[#172018] text-white overflow-hidden flex-col justify-between p-8 sm:p-12 xl:p-16 min-h-screen">
        <img
          src={kitsCampusMain}
          alt="Kamala Institute of Technology and Science Campus"
          className="absolute inset-0 w-full h-full object-cover filter brightness-[0.42] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#172018] via-[#1E3015]/60 to-transparent" />

        <div className="relative z-10">
          <div className="inline-flex p-3 px-5 bg-black/40 backdrop-blur-md rounded-2xl border border-white/15 shadow-xl">
            <BrandLogo size="lg" variant="dark" to="/" />
          </div>
        </div>

        <div className="relative z-10 max-w-xl space-y-4 my-auto py-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#3D5A2B] text-white rounded-full text-xs font-bold tracking-wide border border-white/20 shadow-sm">
            Student Onboarding
          </span>
          <h2 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Activate Your Official <span className="text-[#8AB870]">KITS Profile</span>
          </h2>
          <p className="text-sm sm:text-base text-[#DFE8D9] leading-relaxed font-normal">
            Pre-registered B.Tech students can activate their placement and attendance portal access using their college roll number and assigned @kits.ac.in institutional email.
          </p>

          {/* 4-Step Process Visual on Left */}
          <div className="pt-4 space-y-3.5 text-xs sm:text-sm text-[#DFE8D9]">
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-[#3D5A2B] text-white flex items-center justify-center font-bold text-xs shadow-xs">1</span>
              <span className="font-semibold text-white">Enter verified College Roll Number & Email</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-xs">2</span>
              <span>Administrative verification and approval</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-xs">3</span>
              <span>Receive secure activation link on official inbox</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-xs">4</span>
              <span>Set account password & access student dashboard</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs sm:text-sm text-[#DFE8D9]/90">
          <p className="font-bold text-white">Kamala Institute of Technology and Science</p>
          <p className="text-xs text-[#DFE8D9]/70">UGC Autonomous • Singapur, Huzurabad • EAPCET Code: KTKM</p>
        </div>
      </div>

      {/* Right Form Split */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 lg:p-16 bg-[#F7F8F5] min-h-screen">
        <div className="w-full max-w-lg space-y-6">
          <div className="lg:hidden text-center pb-2">
            <BrandLogo size="lg" to="/" />
          </div>

          {submittedData ? (
            /* SUBMITTED / STATUS PROGRESSION VIEW */
            <div className="bg-white p-6 sm:p-10 rounded-3xl border border-[#E5E9E4] shadow-sm space-y-6 animate-fade-in">
              {/* Header Status Icon */}
              <div className="text-center space-y-2">
                {submittedData.status === 'PENDING' ? (
                  <div className="w-16 h-16 bg-amber-50 text-amber-800 rounded-3xl flex items-center justify-center mx-auto border border-amber-200 shadow-2xs">
                    <Clock className="w-8 h-8 text-amber-600 animate-pulse" />
                  </div>
                ) : submittedData.status === 'APPROVED' ? (
                  <div className="w-16 h-16 bg-[#EEF3EA] text-[#2E4420] rounded-3xl flex items-center justify-center mx-auto border border-[#DFE8D9] shadow-2xs">
                    <CheckCircle2 className="w-8 h-8 text-[#3D5A2B]" />
                  </div>
                ) : (
                  <div className="w-16 h-16 bg-rose-50 text-rose-800 rounded-3xl flex items-center justify-center mx-auto border border-rose-200 shadow-2xs">
                    <XCircle className="w-8 h-8 text-rose-600" />
                  </div>
                )}

                <div className="pt-1">
                  <Badge
                    variant={
                      submittedData.status === 'PENDING'
                        ? 'warning'
                        : submittedData.status === 'APPROVED'
                        ? 'success'
                        : 'error'
                    }
                    size="sm"
                  >
                    {submittedData.status === 'PENDING'
                      ? '🟡 Awaiting Admin Approval'
                      : submittedData.status === 'APPROVED'
                      ? '✓ Account Approved'
                      : '✕ Request Rejected'}
                  </Badge>
                </div>

                <h2 className="text-2xl font-extrabold text-[#172018] tracking-tight">
                  {submittedData.status === 'PENDING'
                    ? 'Activation Request Submitted'
                    : submittedData.status === 'APPROVED'
                    ? 'Account Approved & Ready'
                    : 'Activation Not Approved'}
                </h2>
                <p className="text-xs sm:text-sm text-[#69716A] max-w-sm mx-auto leading-relaxed">
                  {submittedData.status === 'PENDING'
                    ? 'Your verification request has been securely submitted to the KITSitude administration team.'
                    : submittedData.status === 'APPROVED'
                    ? 'Your request has been approved! We sent a secure activation link to your official college email.'
                    : 'Your activation request could not be approved with the provided information.'}
                </p>
              </div>

              {/* 4-Step Status Progression Tracker */}
              <div className="bg-[#F7F8F5] p-4 sm:p-5 rounded-2xl border border-[#E5E9E4] space-y-3">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#69716A] pb-1 border-b border-[#E5E9E4]">
                  Activation Workflow Tracker
                </div>

                <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                  {/* Step 1 */}
                  <div className="space-y-1.5">
                    <div className="w-7 h-7 mx-auto rounded-full bg-[#3D5A2B] text-white flex items-center justify-center font-bold text-xs">
                      ✓
                    </div>
                    <span className="font-bold text-[#172018] block text-[10px]">Submitted</span>
                  </div>

                  {/* Step 2 */}
                  <div className="space-y-1.5">
                    <div className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center font-bold text-xs ${
                      submittedData.status === 'PENDING'
                        ? 'bg-amber-500 text-white animate-pulse'
                        : submittedData.status === 'APPROVED'
                        ? 'bg-[#3D5A2B] text-white'
                        : 'bg-rose-500 text-white'
                    }`}>
                      {submittedData.status === 'APPROVED' ? '✓' : '2'}
                    </div>
                    <span className={`block text-[10px] ${
                      submittedData.status === 'PENDING' ? 'font-bold text-amber-900' : 'text-[#69716A]'
                    }`}>
                      Admin Review
                    </span>
                  </div>

                  {/* Step 3 */}
                  <div className="space-y-1.5">
                    <div className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center font-bold text-xs ${
                      submittedData.status === 'APPROVED'
                        ? 'bg-[#3D5A2B] text-white'
                        : 'bg-[#E5E9E4] text-[#69716A]'
                    }`}>
                      3
                    </div>
                    <span className="block text-[10px] text-[#69716A]">Activated</span>
                  </div>

                  {/* Step 4 */}
                  <div className="space-y-1.5">
                    <div className="w-7 h-7 mx-auto rounded-full bg-[#E5E9E4] text-[#69716A] flex items-center justify-center font-bold text-xs">
                      4
                    </div>
                    <span className="block text-[10px] text-[#69716A]">Portal Access</span>
                  </div>
                </div>
              </div>

              {/* Student Summary Info */}
              <div className="bg-white p-4 rounded-2xl border border-[#E5E9E4] space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-[#F0F2EE]">
                  <span className="text-[#69716A]">Student Roll Number:</span>
                  <strong className="font-mono text-[#172018]">{submittedData.rollNumber}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-[#F0F2EE]">
                  <span className="text-[#69716A]">Official College Email:</span>
                  <strong className="text-[#172018]">{submittedData.email}</strong>
                </div>
                {submittedData.fullName && (
                  <div className="flex justify-between py-1 border-b border-[#F0F2EE]">
                    <span className="text-[#69716A]">Student Name:</span>
                    <strong className="text-[#172018]">{submittedData.fullName}</strong>
                  </div>
                )}
                <div className="flex justify-between py-1">
                  <span className="text-[#69716A]">Current Status:</span>
                  <span className={`font-bold ${
                    submittedData.status === 'PENDING'
                      ? 'text-amber-900'
                      : submittedData.status === 'APPROVED'
                      ? 'text-[#2E4420]'
                      : 'text-rose-700'
                  }`}>
                    {submittedData.status}
                  </span>
                </div>
              </div>

              {submittedData.status === 'REJECTED' && submittedData.rejectionReason && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-medium">
                  <strong>Reason: </strong> {submittedData.rejectionReason}
                </div>
              )}

              {/* Actions */}
              <div className="space-y-3 pt-2">
                {submittedData.status === 'PENDING' && (
                  <Button
                    variant="outline"
                    size="md"
                    isLoading={isCheckingStatus}
                    onClick={handleCheckStatus}
                    icon={<RefreshCw className={`w-4 h-4 ${isCheckingStatus ? 'animate-spin' : ''}`} />}
                    className="w-full font-bold text-xs border-[#E5E9E4] text-[#172018] hover:bg-[#F5F6F3]"
                  >
                    Check Live Approval Status
                  </Button>
                )}

                {submittedData.status === 'REJECTED' && (
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                      setSubmittedData(null);
                      setError('');
                    }}
                    className="w-full font-bold bg-[#3D5A2B] hover:bg-[#2E4420] text-white"
                  >
                    Submit New Request →
                  </Button>
                )}

                <Link to="/login" className="block">
                  <Button variant={submittedData.status === 'APPROVED' ? 'primary' : 'outline'} size="md" className="w-full font-bold">
                    Sign In to Student Portal →
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            /* REGISTRATION / ACTIVATION REQUEST FORM */
            <div className="bg-white p-6 sm:p-10 rounded-3xl border border-[#E5E9E4] shadow-sm space-y-6">
              <div>
                <Badge variant="default" size="xs" className="mb-2">New Student Onboarding</Badge>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172018] tracking-tight">
                  Activate Student Portal
                </h1>
                <p className="text-xs sm:text-sm text-[#69716A] mt-1">
                  Verify your official institutional credentials to request portal activation.
                </p>
              </div>

              {/* Step indicator pills */}
              <div className="grid grid-cols-4 gap-1.5 py-2 border-y border-[#E5E9E4] text-[10px] font-bold text-center">
                <span className="text-[#2E4420] bg-[#EEF3EA] py-1 rounded">1. Verify</span>
                <span className="text-[#69716A] py-1">2. Approval</span>
                <span className="text-[#69716A] py-1">3. Password</span>
                <span className="text-[#69716A] py-1">4. Start</span>
              </div>

              {error && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs sm:text-sm text-rose-800 font-medium animate-fade-in">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="College Roll Number"
                  type="text"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. 23CSE001"
                  required
                  hint="As printed on your official student ID card"
                />

                <Input
                  label="Official College Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value.toLowerCase())}
                  placeholder="e.g. 23cse001@kits.ac.in"
                  required
                  hint="Must belong to the @kits.ac.in domain"
                />

                <div className="pt-2">
                  <Button
                    type="submit"
                    size="lg"
                    isLoading={isLoading}
                    icon={<UserPlus className="w-4 h-4" />}
                    className="w-full font-bold shadow-xs hover:shadow-sm bg-[#3D5A2B] hover:bg-[#2E4420] text-white"
                  >
                    {isLoading ? 'Verifying details...' : 'Verify & Request Activation'}
                  </Button>
                </div>
              </form>

              <div className="pt-4 border-t border-[#E5E9E4] flex items-center justify-between text-xs">
                <span className="text-[#69716A]">
                  Already activated your account?{' '}
                  <Link to="/login" className="text-[#3D5A2B] font-bold hover:underline">
                    Sign In →
                  </Link>
                </span>
              </div>
            </div>
          )}

          <p className="text-center text-xs text-[#69716A]">
            © {new Date().getFullYear()} Kamala Institute of Technology and Science. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
