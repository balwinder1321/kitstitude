import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { profileApi } from '../../services/api';
import Card, { CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import { showToast } from '../../components/ui/Toast';
import {
  Save, Upload, User, Globe, Link2, FileText, Camera,
  Plus, X, Phone
} from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    githubUrl: '',
    linkedinUrl: '',
    description: '',
    skills: [] as string[],
  });
  const [skillInput, setSkillInput] = useState('');

  // Helper to format proper photo/file URL
  const getPhotoUrl = (path?: string | null) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    if (path.startsWith('/uploads')) return path;
    const filename = path.split(/[/\\]/).pop();
    return `/uploads/${filename}`;
  };

  useEffect(() => {
    setImageError(false);
  }, [user?.profile?.photoPath]);

  useEffect(() => {
    if (user?.profile) {
      setForm({
        fullName: user.profile.fullName || '',
        phone: user.profile.phone || '',
        githubUrl: user.profile.githubUrl || '',
        linkedinUrl: user.profile.linkedinUrl || '',
        description: user.profile.description || '',
        skills: user.profile.skills || [],
      });
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await profileApi.update(form);
      await refreshUser();
      showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to update profile', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await profileApi.uploadPhoto(file);
      setImageError(false);
      await refreshUser();
      showToast('Profile photo updated successfully!', 'success');
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to upload photo', 'error');
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await profileApi.uploadResume(file);
      await refreshUser();
      showToast('Resume uploaded successfully!', 'success');
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to upload resume', 'error');
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !form.skills.includes(skillInput.trim())) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, skillInput.trim()] }));
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  };

  const completion = user?.profile?.profileCompletion || 0;
  const branch = user?.profile?.branch || 'B.Tech';
  const year = user?.profile?.year || 1;
  const section = user?.profile?.section || 'A';

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border/80">
        <div>
          <Badge variant="default" size="sm" className="mb-1.5">Official Student Record</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
            Student Profile & Portfolio
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            Keep your verified academic profile, skill portfolio, and placement resume up to date.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-text-muted">Completion:</span>
          <span className="text-sm font-extrabold text-olive-700">{completion}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Digital Student ID Card & Documents */}
        <div className="lg:col-span-5 space-y-6">
          {/* Official Digital Student ID Card Preview */}
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-brown-900 via-brown-800 to-olive-900 text-white p-6 shadow-xl border-2 border-brown-700/60">
            <div className="flex items-center justify-between pb-4 border-b border-brown-700/80">
              <div>
                <p className="text-[10px] uppercase font-bold tracking-widest text-olive-300">Kamala Institute of Tech & Science</p>
                <p className="text-xs font-bold text-white">Student Identification Card</p>
              </div>
              <span className="px-2 py-0.5 bg-olive-700/80 rounded text-[9px] font-extrabold uppercase">KTKM</span>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-2xl bg-white/10 border-2 border-white/20 overflow-hidden flex-shrink-0 flex items-center justify-center group">
                {user?.profile?.photoPath && !imageError ? (
                  <img
                    src={getPhotoUrl(user.profile.photoPath) || ''}
                    alt="Student Photograph"
                    className="w-full h-full object-cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <User className="w-10 h-10 text-olive-300" />
                )}
                <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity cursor-pointer">
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  <Camera className="w-5 h-5 text-white" />
                  <span className="text-[9px] font-bold text-white mt-0.5">Change</span>
                </label>
              </div>

              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-extrabold text-white truncate">
                  {form.fullName || 'Student Name'}
                </h3>
                <p className="text-xs font-mono font-semibold text-olive-300 mt-0.5">
                  Roll: {user?.rollNumber || '23CSE001'}
                </p>
                <p className="text-xs text-brown-200 mt-0.5">
                  {branch} • Year {year} • Sec {section}
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-brown-700/80 grid grid-cols-2 gap-2 text-xs text-brown-200">
              <div>
                <p className="text-[10px] text-brown-400 uppercase">College Email</p>
                <p className="font-medium text-white truncate text-[11px]">{user?.email}</p>
              </div>
              <div>
                <p className="text-[10px] text-brown-400 uppercase">Contact Phone</p>
                <p className="font-medium text-white truncate text-[11px]">{form.phone || 'Not Set'}</p>
              </div>
            </div>
          </div>

          {/* Photo & Resume Upload Cards */}
          <Card padding="md" className="border-border/80 space-y-4">
            <CardTitle size="sm">Verified Credentials & Files</CardTitle>

            {/* Passport Photo Action */}
            <div className="p-4 bg-surface-dim/70 rounded-2xl border border-border flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 bg-olive-100 text-olive-800 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {user?.profile?.photoPath && !imageError ? (
                    <img
                      src={getPhotoUrl(user.profile.photoPath) || ''}
                      alt="Thumbnail"
                      className="w-full h-full object-cover"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <Camera className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-brown-900">Student Photo</p>
                  <p className="text-[11px] text-text-muted">
                    {user?.profile?.photoPath ? 'Photo uploaded ✓' : 'JPEG / PNG, max 5MB'}
                  </p>
                </div>
              </div>
              <label className="cursor-pointer flex-shrink-0">
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-olive-700 border border-olive-300 rounded-xl text-xs font-semibold hover:bg-olive-50 transition-colors shadow-2xs">
                  <Upload className="w-3.5 h-3.5" /> {user?.profile?.photoPath ? 'Replace Photo' : 'Upload Photo'}
                </span>
              </label>
            </div>

            {/* Resume Upload Action */}
            <div className="p-4 bg-surface-dim/70 rounded-2xl border border-border flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 bg-brown-100 text-brown-800 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-brown-900">Placement Resume</p>
                  <p className="text-[11px] text-text-muted">
                    {user?.profile?.resumePath ? (
                      <a
                        href={getPhotoUrl(user.profile.resumePath) || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-olive-700 font-bold hover:underline"
                      >
                        View attached PDF ↗
                      </a>
                    ) : (
                      'PDF format only, max 5MB'
                    )}
                  </p>
                </div>
              </div>
              <label className="cursor-pointer flex-shrink-0">
                <input type="file" accept="application/pdf" onChange={handleResumeUpload} className="hidden" />
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-brown-800 border border-brown-300 rounded-xl text-xs font-semibold hover:bg-brown-50 transition-colors shadow-2xs">
                  <Upload className="w-3.5 h-3.5" /> {user?.profile?.resumePath ? 'Replace PDF' : 'Upload PDF'}
                </span>
              </label>
            </div>
          </Card>
        </div>

        {/* Right Column: Profile Edit Form */}
        <div className="lg:col-span-7">
          <Card padding="lg" className="border-border/80">
            <div className="pb-4 border-b border-border/80 mb-6">
              <CardTitle size="md">Edit Profile Information</CardTitle>
              <p className="text-xs text-text-secondary mt-0.5">
                Information entered here is verified during campus placement recruitment drives.
              </p>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name (as per SSC / ID)"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Rahul Kumar"
                  icon={<User className="w-4 h-4" />}
                />
                <Input
                  label="Mobile Contact Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  icon={<Phone className="w-4 h-4" />}
                />
              </div>

              {/* Readonly Academic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-brown-900 mb-1.5">Roll Number (Registry)</label>
                  <input
                    value={user?.rollNumber || ''}
                    disabled
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-dim text-text-muted text-sm cursor-not-allowed font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brown-900 mb-1.5">Official College Email</label>
                  <input
                    value={user?.email || ''}
                    disabled
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-dim text-text-muted text-sm cursor-not-allowed font-mono"
                  />
                </div>
              </div>

              {/* Professional Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="GitHub Profile URL"
                  value={form.githubUrl}
                  onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                  placeholder="https://github.com/username"
                  icon={<Globe className="w-4 h-4" />}
                />
                <Input
                  label="LinkedIn Profile URL"
                  value={form.linkedinUrl}
                  onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                  placeholder="https://linkedin.com/in/username"
                  icon={<Link2 className="w-4 h-4" />}
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-brown-900 mb-1.5">Professional Summary & Bio</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Briefly describe your core technical interests, projects, and career aspirations..."
                  rows={3}
                  maxLength={500}
                  className="w-full px-4 py-2.5 rounded-xl border border-border text-sm bg-white focus:border-olive-600 focus:ring-3 focus:ring-olive-100 transition-all resize-none"
                />
                <p className="text-[11px] text-text-muted mt-1 text-right">{form.description.length}/500 characters</p>
              </div>

              {/* Technical Skills Adder */}
              <div>
                <label className="block text-xs font-semibold text-brown-900 mb-1.5">Key Technical Skills & Frameworks</label>
                <div className="flex gap-2 mb-3">
                  <input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    placeholder="Add a technical skill (e.g., Data Structures, React, Python)..."
                    className="flex-1 px-4 py-2 rounded-xl border border-border text-sm focus:border-olive-600 focus:ring-3 focus:ring-olive-100 transition-all"
                  />
                  <Button type="button" variant="outline" size="sm" onClick={addSkill} icon={<Plus className="w-4 h-4" />}>
                    Add
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2 min-h-[36px] p-3 bg-surface-dim/60 rounded-2xl border border-border/60">
                  {form.skills.length === 0 ? (
                    <span className="text-xs text-text-muted italic">No skills added yet. Type a skill above and press Add.</span>
                  ) : (
                    form.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-brown-900 border border-olive-200/80 rounded-full text-xs font-semibold shadow-2xs"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          className="w-4 h-4 rounded-full bg-surface-dim hover:bg-red-100 hover:text-red-700 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-border-subtle flex justify-end">
                <Button
                  type="submit"
                  size="lg"
                  isLoading={isLoading}
                  icon={<Save className="w-4 h-4" />}
                  className="font-bold shadow-md"
                >
                  Save Profile Changes
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
