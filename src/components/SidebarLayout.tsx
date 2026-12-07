import {
  Award,
  BookOpen,
  ClipboardCheck,
  FileBarChart2,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { NavPage, PelajarProfileState } from '../types/pelajar';

interface SidebarLayoutProps {
  profile: PelajarProfileState;
  activePage: NavPage;
  cloudStatus: string;
  onNavigate: (page: NavPage) => void;
  onOpenTutorial: () => void;
  onSwitchRole: () => void;
  onSignOut: () => void;
  children: ReactNode;
}

interface NavItem {
  id: NavPage;
  label: string;
  icon: typeof LayoutDashboard;
}

const STUDENT_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'materials', label: 'Learning Materials', icon: BookOpen },
  { id: 'practice', label: 'Practice & Exams', icon: ClipboardCheck },
  { id: 'classroom', label: 'Online Classroom', icon: MessageSquare },
  { id: 'adapto', label: 'Adapto AI', icon: Sparkles },
  { id: 'report', label: 'Digital Report', icon: Award },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const TEACHER_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'teacher_classes', label: 'Class Management', icon: Users },
  { id: 'teacher_modules', label: 'Teaching Modules', icon: FolderKanban },
  { id: 'teacher_reports', label: 'Student Reports', icon: FileBarChart2 },
  { id: 'materials', label: 'Learning Materials', icon: BookOpen },
  { id: 'practice', label: 'Practice & Exams', icon: ClipboardCheck },
  { id: 'classroom', label: 'Online Classroom', icon: MessageSquare },
  { id: 'adapto', label: 'Adapto AI', icon: Sparkles },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const PAGE_TITLES: Record<NavPage, string> = {
  dashboard: 'Dashboard Sekolah',
  materials: 'Learning Materials',
  practice: 'Practice & Exams',
  classroom: 'Online Classroom',
  adapto: 'Adapto AI',
  report: 'Digital Report',
  settings: 'Settings',
  teacher_classes: 'Class Management',
  teacher_modules: 'Teaching Modules',
  teacher_reports: 'Student Reports',
};

export function SidebarLayout({
  profile,
  activePage,
  cloudStatus,
  onNavigate,
  onOpenTutorial,
  onSwitchRole,
  onSignOut,
  children,
}: SidebarLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = profile.role === 'teacher' ? TEACHER_NAV : STUDENT_NAV;

  const handleNavClick = (page: NavPage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shrink-0">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-lg font-extrabold tracking-tight text-slate-900 leading-none">
                PELAJAR AI
              </div>
              <div className="mt-1 text-[11px] font-medium text-slate-500 truncate">
                {profile.role === 'teacher' ? 'Portal Guru Sekolah' : 'Portal Siswa Sekolah'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup Menu"
            className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile & Role Switcher */}
      <div className="border-t border-slate-100 p-4 space-y-3">
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900 truncate">{profile.fullName}</span>
            <span className="font-mono-tabular text-[11px] font-semibold text-blue-600 shrink-0">
              Lv. {profile.level}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500 truncate">{profile.schoolName}</p>
          <p className="mt-1 text-[11px] text-slate-500 truncate">{cloudStatus}</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSwitchRole}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            Mode {profile.role === 'student' ? 'Guru' : 'Siswa'}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka Navigasi"
              className="lg:hidden rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>PELAJAR AI</span>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-slate-800 truncate">
                  {PAGE_TITLES[activePage]}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenTutorial}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5 text-blue-600" />
              <span>Panduan Kiki & Daniel</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
