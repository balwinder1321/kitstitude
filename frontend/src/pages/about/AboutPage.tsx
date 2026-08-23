import { Link } from 'react-router-dom';
import BrandLogo from '../../components/ui/BrandLogo';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import {
  BookOpen, ScanLine, Code, BarChart3, ShieldCheck, Users
} from 'lucide-react';
import kitsCampusMain from '../../assets/kits-campus-main.jpg';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col selection:bg-olive-200">
      {/* Top Header */}
      <header className="sticky top-0 z-50 glass-header border-b border-border shadow-xs">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <BrandLogo size="md" to="/" />

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="outline" size="sm">Student Login</Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">Register</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section with Campus Backdrop */}
      <section className="relative py-16 sm:py-24 bg-gradient-to-r from-brown-950 via-brown-900 to-olive-950 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20 mix-blend-overlay">
          <img
            src={kitsCampusMain}
            alt="KITS Campus"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <Badge variant="default" size="sm" className="bg-olive-700 text-olive-100 border-olive-600">
            Institutional Legacy & Vision
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            About <span className="text-olive-400">KITStitude</span>
          </h1>
          <p className="text-base sm:text-xl text-brown-100/90 max-w-2xl mx-auto font-medium leading-relaxed">
            "Building consistent learners. Creating industry-ready engineers."
          </p>
          <p className="text-xs sm:text-sm text-brown-200/80 max-w-xl mx-auto">
            Official digital learning, attendance monitoring, and placement acceleration platform for Kamala Institute of Technology and Science.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16 flex-1 w-full">
        {/* 2-Column: Campus History & Mission */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <Badge variant="brown" size="sm">Our Mission & Purpose</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
              Bridging the Gap Between Academics and Global Industry
            </h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              Established in 1997 under the visionary leadership of <strong>Kamala Education Society</strong>, Kamala Institute of Technology & Science (KITS) at Singapur, Huzurabad was founded to impart high-caliber technical education with deep rural and industrial relevance.
            </p>
            <p className="text-sm text-text-secondary leading-relaxed">
              <strong>KITStitude</strong> is the digital cornerstone of our educational philosophy. It provides daily practice in quantitative aptitude, algorithmic reasoning, and computer science fundamentals, coupled with verified smart attendance tracking and placement analytics.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-white rounded-2xl border border-border">
                <p className="text-2xl font-extrabold text-olive-700">1997</p>
                <p className="text-xs text-text-secondary font-medium mt-1">Year of Establishment</p>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-border">
                <p className="text-2xl font-extrabold text-brown-800">KTKM</p>
                <p className="text-xs text-text-secondary font-medium mt-1">EAPCET / ECET Code</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-brown-900 group">
              <img
                src={kitsCampusMain}
                alt="Kamala Institute of Technology & Science Campus"
                className="w-full h-80 sm:h-96 object-cover group-hover:scale-103 transition-transform duration-700"
              />
            </div>
          </div>
        </div>

        {/* 6 Pillars of KITStitude */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <Badge variant="default" size="sm">Platform Capabilities</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
              What KITStitude Delivers
            </h2>
            <p className="text-sm text-text-secondary">
              A robust software architecture built from the ground up for KITS engineering students and administrators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: ScanLine,
                title: 'Smart Barcode Attendance',
                desc: 'Secure ID-scanning technology preventing proxy attendance with audit logs and daily timestamps.',
              },
              {
                icon: BookOpen,
                title: 'Daily Aptitude Modules',
                desc: 'Curated question banks spanning Quantitative, Logical Reasoning, Verbal, and CS Fundamentals.',
              },
              {
                icon: Code,
                title: 'Integrated Coding Arena',
                desc: 'Multi-language compiler support with hidden test cases, memory constraints, and time limits.',
              },
              {
                icon: BarChart3,
                title: 'Comprehensive Analytics',
                desc: 'Progress tracking by topic, attendance consistency streaks, and placement readiness radar.',
              },
              {
                icon: ShieldCheck,
                title: 'Verified Student Profiles',
                desc: 'Centralized repository of verified credentials, GitHub/LinkedIn links, and resumes for placement drives.',
              },
              {
                icon: Users,
                title: 'Faculty & Admin Console',
                desc: 'Live attendance monitoring, assessment creator, student performance auditing, and support ticketing.',
              },
            ].map((item, idx) => (
              <Card key={idx} hover padding="md" className="border-border/80 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-olive-50 text-olive-700 border border-olive-100 flex items-center justify-center mb-4">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-brown-900">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-text-secondary mt-2 leading-relaxed">{item.desc}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Institutional Governance & Campus Showcase */}
        <div className="rounded-3xl bg-gradient-to-br from-olive-50 via-white to-brown-50 border border-olive-200/80 p-8 sm:p-12 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-olive-800">
                Kamala Institute of Technology & Science
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brown-950">
                UGC Autonomous Status for 10 Years
              </h2>
              <p className="text-sm text-text-secondary leading-relaxed">
                Conferred UGC Autonomous status from Academic Year 2023-24 for 10 years, KITS has the academic agility to continuously update its syllabus to match evolving software, electronics, and core engineering paradigms.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="px-3 py-1 bg-white rounded-lg text-xs font-semibold text-brown-900 border border-border">CSE • 300 Seats</span>
                <span className="px-3 py-1 bg-white rounded-lg text-xs font-semibold text-brown-900 border border-border">AI & ML • 180 Seats</span>
                <span className="px-3 py-1 bg-white rounded-lg text-xs font-semibold text-brown-900 border border-border">ECE • 120 Seats</span>
                <span className="px-3 py-1 bg-white rounded-lg text-xs font-semibold text-brown-900 border border-border">EEE • 60 Seats</span>
                <span className="px-3 py-1 bg-white rounded-lg text-xs font-semibold text-brown-900 border border-border">MECH & CIVIL</span>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-3">
              <Link to="/register">
                <Button variant="primary" size="lg" className="w-full font-bold">
                  Activate Student Account
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="md" className="w-full">
                  Student Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-brown-950 text-brown-200 py-10 border-t border-brown-900">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">KITStitude</span>
            <span>—</span>
            <span>Kamala Institute of Technology and Science, Singapur, Huzurabad</span>
          </div>
          <p className="text-olive-400 font-semibold">Prepare. Practice. Perform. • © {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
}
