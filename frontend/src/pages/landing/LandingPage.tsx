import { Link } from 'react-router-dom';
import BrandLogo from '../../components/ui/BrandLogo';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import {
  ScanLine, BookOpen, Code, BarChart3, ShieldCheck, Zap,
  CheckCircle2, ArrowRight, Award, GraduationCap, Building2,
  Users, Sparkles, ChevronRight, Lock
} from 'lucide-react';
import kitsCampusMain from '../../assets/kits-campus-main.jpg';
import kitsCampusEvent from '../../assets/kits-campus-event.jpg';
import kitsStudents from '../../assets/kits-students.jpg';

const features = [
  {
    icon: ScanLine,
    title: 'Smart Attendance',
    subtitle: 'Campus Verification',
    description: 'Instant student presence tracking via camera scanning of college ID barcodes with geofenced and anti-cheating protocols.',
    badge: 'Daily Automated',
  },
  {
    icon: BookOpen,
    title: 'Aptitude Practice',
    subtitle: 'Placement Readiness',
    description: 'Daily quantitative, logical reasoning, verbal ability, and CS fundamental assessments designed for campus hiring rounds.',
    badge: 'MCQ & Speed',
  },
  {
    icon: Code,
    title: 'Coding Arena',
    subtitle: 'Algorithmic Mastery',
    description: 'Hands-on programming practice in C, C++, Java, and Python with automated test cases, constraints, and runtime limits.',
    badge: 'Multi-Language',
  },
  {
    icon: BarChart3,
    title: 'Performance Analytics',
    subtitle: 'Data-Driven Insights',
    description: 'Comprehensive scoring trends, topic-wise strengths and weaknesses, attendance consistency streaks, and placement readiness index.',
    badge: 'Visual Insights',
  },
  {
    icon: Zap,
    title: 'Industry Preparation',
    subtitle: 'Career Progression',
    description: 'Timed mock placements mimicking leading IT services, product companies, and national-level competitive technical tests.',
    badge: 'Mock Tests',
  },
  {
    icon: ShieldCheck,
    title: 'Student Profile & Resume',
    subtitle: 'Verified Credentials',
    description: 'Maintain your professional digital portfolio with skill tags, GitHub/LinkedIn profiles, academic branch history, and resume uploads.',
    badge: 'Placement Profile',
  },
];

const institutionalStats = [
  { value: '5000+', label: 'Successful Placements', icon: GraduationCap },
  { value: '500+', label: 'Hiring Companies', icon: Building2 },
  { value: '2500+', label: 'Internships Secured', icon: Users },
  { value: '28+ Yrs', label: 'Academic Excellence (Estd 1997)', icon: Award },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col selection:bg-olive-200">
      {/* Top Institutional Notification Bar */}
      <div className="bg-brown-950 text-brown-200 text-xs py-2 px-4 border-b border-brown-900">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="bg-olive-700 text-white font-bold px-2 py-0.5 rounded text-[10px] tracking-wide">
              EAPCET: KTKM
            </span>
            <span className="font-medium text-brown-100">
              Kamala Institute of Technology & Science — Singapur, Huzurabad
            </span>
          </div>
          <div className="flex items-center gap-4 text-brown-300 text-[11px]">
            <span>UGC Autonomous</span>
            <span>•</span>
            <span>Affiliated to JNTU Hyderabad</span>
            <span>•</span>
            <span>Approved by AICTE</span>
          </div>
        </div>
      </div>

      {/* Main Glass Header */}
      <header className="sticky top-0 z-50 glass-header border-b border-border shadow-xs">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <BrandLogo size="md" to="/" />

          <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-text-secondary">
            <Link to="/about" className="hover:text-olive-700 transition-colors">
              About KITS
            </Link>
            <a href="#features" className="hover:text-olive-700 transition-colors">
              Features
            </a>
            <a href="#institutional" className="hover:text-olive-700 transition-colors">
              Excellence
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/login">
              <Button variant="outline" size="sm">
                Student Login
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">
                Student Register
              </Button>
            </Link>
            <Link to="/admin/login" className="hidden lg:inline-flex">
              <Button variant="ghost" size="sm" icon={<Lock className="w-3.5 h-3.5" />}>
                Admin
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Grand Hero Section */}
      <section className="relative pt-8 pb-16 lg:py-20 overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-olive-100/90 text-olive-800 rounded-full text-xs font-bold border border-olive-200/80 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-olive-700" />
                <span>Kamala Institute of Technology & Science</span>
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-brown-950 tracking-tight leading-[1.12]">
                  Prepare. <span className="text-olive-600">Practice.</span> Perform.
                </h1>
                <p className="text-base sm:text-lg lg:text-xl text-text-secondary leading-relaxed font-normal pt-1">
                  The official student development portal for attendance verification, daily aptitude challenges, coding practice, and campus placement excellence.
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3.5">
                <Link to="/login" className="w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    iconRight={<ArrowRight className="w-4 h-4" />}
                    className="w-full shadow-md hover:shadow-lg font-bold"
                  >
                    Student Portal Login
                  </Button>
                </Link>
                <Link to="/register" className="w-full sm:w-auto">
                  <Button
                    variant="brown-outline"
                    size="lg"
                    className="w-full font-semibold"
                  >
                    Activate College Account
                  </Button>
                </Link>
              </div>

              {/* Key Bullet Highlights */}
              <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-border-subtle text-xs text-text-secondary font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-olive-600 flex-shrink-0" />
                  <span>College ID Barcode Attendance</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-olive-600 flex-shrink-0" />
                  <span>Daily Aptitude & Coding Tests</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-olive-600 flex-shrink-0" />
                  <span>Placement Analytics</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual with Authentic Campus Photo & Floating Badges */}
            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-brown-900 group">
                <img
                  src={kitsCampusMain}
                  alt="Kamala Institute of Technology and Science Campus Building"
                  className="w-full h-[360px] sm:h-[440px] object-cover filter brightness-[0.98] group-hover:scale-102 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brown-950/80 via-transparent to-black/20" />

                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="px-2.5 py-1 bg-olive-700/90 backdrop-blur-md rounded-md text-[11px] font-bold uppercase tracking-wider">
                    Singapur Campus • Huzurabad
                  </span>
                  <p className="text-base sm:text-lg font-bold text-white mt-1.5 drop-shadow-md">
                    Kamala Institute of Technology & Science
                  </p>
                  <p className="text-xs text-brown-200/90 font-medium">
                    Empowering technical talent since 1997
                  </p>
                </div>
              </div>

              {/* Floating Badge 1: Daily Practice */}
              <div className="absolute -top-4 -left-4 sm:top-6 sm:-left-6 bg-white/95 backdrop-blur-md p-3 sm:p-4 rounded-2xl shadow-xl border border-border flex items-center gap-3 animate-fade-in hidden sm:flex">
                <div className="p-2.5 bg-olive-100 text-olive-800 rounded-xl">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-brown-900">Daily Practice</p>
                  <p className="text-[11px] text-text-muted">Aptitude & Technical MCQs</p>
                </div>
              </div>

              {/* Floating Badge 2: Industry Ready */}
              <div className="absolute -bottom-4 -right-4 sm:bottom-6 sm:-right-6 bg-white/95 backdrop-blur-md p-3 sm:p-4 rounded-2xl shadow-xl border border-border flex items-center gap-3 animate-fade-in hidden sm:flex">
                <div className="p-2.5 bg-brown-100 text-brown-800 rounded-xl">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-brown-900">Industry Ready</p>
                  <p className="text-[11px] text-text-muted">Placements & Career Training</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Track Record Stats */}
      <section id="institutional" className="py-12 bg-white border-y border-border">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {institutionalStats.map((stat, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-surface-dim/70 border border-border/70">
                <div className="w-12 h-12 rounded-2xl bg-olive-100 text-olive-800 flex items-center justify-center flex-shrink-0">
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">{stat.value}</p>
                  <p className="text-xs text-text-secondary font-medium">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Premium Features Grid */}
      <section id="features" className="py-16 sm:py-24 bg-surface-canvas">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
            <Badge variant="default" size="sm">Comprehensive Capabilities</Badge>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-brown-950 tracking-tight">
              Engineered for Student Success
            </h2>
            <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
              KITStitude combines daily college operations, skill assessments, coding challenges, and career analytics into a single unified platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-border p-6 sm:p-7 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-1 hover:border-olive-300/80 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-olive-50 text-olive-700 border border-olive-100 flex items-center justify-center group-hover:bg-olive-600 group-hover:text-white transition-colors duration-300">
                      <feature.icon className="w-6 h-6" />
                    </div>
                    <Badge variant="outline" size="xs">{feature.badge}</Badge>
                  </div>

                  <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">{feature.subtitle}</p>
                  <h3 className="text-lg font-bold text-brown-900 mt-0.5 group-hover:text-olive-700 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-text-secondary mt-2.5 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-border-subtle flex items-center text-xs font-semibold text-olive-700 group-hover:translate-x-1 transition-transform">
                  <span>Explore Feature</span>
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Campus Culture & Gallery Section */}
      <section className="py-16 bg-surface-dim border-t border-border">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <Badge variant="brown" size="sm">Campus Atmosphere</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brown-950 tracking-tight">
                Vibrant Engineering Community at KITS
              </h2>
              <p className="text-sm text-text-secondary leading-relaxed">
                Spread across lush green acres in Singapur, Huzurabad, Kamala Institute of Technology and Science provides a world-class environment fostering innovation, technical discipline, and collaborative leadership.
              </p>

              <div className="space-y-2 pt-2">
                <div className="p-3 bg-white rounded-xl border border-border flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-olive-600 flex-shrink-0" />
                  <span className="text-xs font-medium text-text">AICTE IDEA Lab with cutting-edge equipment</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-border flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-olive-600 flex-shrink-0" />
                  <span className="text-xs font-medium text-text">Active Training & Placement Cell with 500+ recruiters</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-border flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-olive-600 flex-shrink-0" />
                  <span className="text-xs font-medium text-text">Autonomous curriculum updated with industry demands</span>
                </div>
              </div>

              <div className="pt-2">
                <Link to="/about">
                  <Button variant="outline" size="sm" iconRight={<ArrowRight className="w-4 h-4" />}>
                    Learn More About KITS
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden border border-border shadow-md h-56 bg-brown-900 group">
                <img
                  src={kitsCampusEvent}
                  alt="KITS Huzurabad Celebrations & Events"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="rounded-2xl overflow-hidden border border-border shadow-md h-56 bg-brown-900 group">
                <img
                  src={kitsStudents}
                  alt="KITS Students & Faculty Activities"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="py-14 sm:py-20 bg-gradient-to-r from-brown-950 via-brown-900 to-olive-950 text-white border-t border-brown-800">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 text-center space-y-6">
          <Badge variant="default" size="sm" className="bg-olive-700 text-olive-100 border-olive-600">
            Get Started Today
          </Badge>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Ready to Accelerate Your Career Preparation?
          </h2>
          <p className="text-sm sm:text-base text-brown-200/80 max-w-xl mx-auto leading-relaxed">
            Activate your KITS student account to start marking daily attendance and practicing curated placement assessments.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link to="/register" className="w-full sm:w-auto">
              <Button variant="white" size="lg" className="w-full font-bold">
                Student Account Activation
              </Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full text-white border-white/30 hover:bg-white/10">
                Log In to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Comprehensive Institutional Footer */}
      <footer className="bg-brown-950 text-brown-200 pt-16 pb-12 border-t border-brown-900">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-brown-800">
            {/* College & Brand Lockup */}
            <div className="lg:col-span-2 space-y-4">
              <BrandLogo size="lg" variant="dark" to="/" />
              <p className="text-xs sm:text-sm text-brown-300/80 max-w-sm leading-relaxed">
                Managed by Kamala Education Society. Imparting quality technical education and cultivating industry-ready professionals since 1997.
              </p>
              <div className="text-xs text-brown-400 space-y-1">
                <p>📍 Singapur, Huzurabad, Karimnagar Dist, Telangana — 505468</p>
                <p>📞 EAPCET/ECET College Code: <strong className="text-white">KTKM</strong></p>
              </div>
            </div>

            {/* Student Links */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-olive-400">Student Portal</h4>
              <ul className="space-y-2 text-xs text-brown-300">
                <li><Link to="/login" className="hover:text-white transition-colors">Student Login</Link></li>
                <li><Link to="/register" className="hover:text-white transition-colors">Student Activation</Link></li>
                <li><Link to="/student/attendance" className="hover:text-white transition-colors">Scan Attendance</Link></li>
                <li><Link to="/student/aptitude" className="hover:text-white transition-colors">Aptitude Tests</Link></li>
                <li><Link to="/student/coding" className="hover:text-white transition-colors">Coding Arena</Link></li>
              </ul>
            </div>

            {/* Academic Links */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-olive-400">Institution</h4>
              <ul className="space-y-2 text-xs text-brown-300">
                <li><Link to="/about" className="hover:text-white transition-colors">About KITS</Link></li>
                <li><a href="https://www.kitss.edu.in" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Official Website</a></li>
                <li><a href="https://www.kitss.edu.in/naac" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">NAAC Accreditation</a></li>
                <li><a href="https://www.kitss.edu.in/aicteidealab" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">AICTE IDEA Lab</a></li>
              </ul>
            </div>

            {/* Administration */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-olive-400">Administration</h4>
              <ul className="space-y-2 text-xs text-brown-300">
                <li><Link to="/admin/login" className="hover:text-white transition-colors">Admin Console</Link></li>
                <li><Link to="/student/support" className="hover:text-white transition-colors">Grievance & Support</Link></li>
                <li><a href="mailto:principal@kitss.edu.in" className="hover:text-white transition-colors">Contact Principal</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-brown-400">
            <p>© {new Date().getFullYear()} KITStitude — Kamala Institute of Technology and Science. All rights reserved.</p>
            <p className="text-olive-400 font-semibold">Prepare. Practice. Perform.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
