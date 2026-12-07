import { onAuthStateChanged, type User } from 'firebase/auth';
import { CheckCircle2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AdaptoAiView } from './components/AdaptoAiView';
import { AuthScreen } from './components/AuthScreen';
import { DigitalReportView } from './components/DigitalReportView';
import { FloatingCornerCompanion } from './components/FloatingCornerCompanion';
import { LearningMaterialsView } from './components/LearningMaterialsView';
import { OnlineClassroomView } from './components/OnlineClassroomView';
import { PracticeExamsView } from './components/PracticeExamsView';
import { SchoolTutorialModal } from './components/SchoolTutorialModal';
import { SettingsView } from './components/SettingsView';
import { SidebarLayout } from './components/SidebarLayout';
import { SmkMajorsOverlay, type SmkFastActionType } from './components/SmkMajorsOverlay';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import {
  ACHIEVEMENT_BADGES,
  createInitialPelajarState,
  FIVE_HOURS_MS,
  LEARNING_MATERIALS,
  SAMPLE_SCHOOL_CLASSES,
  SAMPLE_STUDENT_ROSTER,
} from './data/pelajarData';
import {
  auth,
  loadPelajarCloudSave,
  loginWithEmail,
  registerWithEmail,
  savePelajarToCloud,
  signInWithGoogle,
  signOutPelajar,
} from './lib/pelajarFirebase';
import { pelajarVoice } from './lib/voice';
import type {
  EducationTrack,
  ExamResultRecord,
  LearningMaterial,
  NavPage,
  PelajarProfileState,
  SchoolClassGroup,
  SmkMajor,
  StudentRosterEntry,
  StudyProgram,
  TargetCategory,
  TargetTask,
  UserRole,
} from './types/pelajar';

const STORAGE_STATE_KEY = 'pelajar_ai_zero_state_v2';
const STORAGE_SESSION_KEY = 'pelajar_ai_zero_session_v2';
const STORAGE_ACCOUNTS_KEY = 'pelajar_ai_local_accounts_v1';

interface LocalAccountRecord {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  dreamGoal: string;
  educationTrack?: EducationTrack;
  province?: string;
  regency?: string;
}

function evaluateBadges(next: PelajarProfileState): PelajarProfileState {
  const badges = new Set(next.unlockedBadgeIds);
  const rewards = new Set(next.virtualRewards);

  const anyTaskCompleted = next.programs.some((p) =>
    p.tasks.some((t) => t.completedCount > 0 || t.status === 'completed')
  );
  if (anyTaskCompleted) badges.add('badge_first_target');
  if (next.streak >= 3) badges.add('badge_streak_3');
  if (next.examResults.some((r) => r.score >= 80)) badges.add('badge_exam_80');
  if (next.completedMaterialIds.length >= 2) badges.add('badge_explorer');
  if (next.level >= 3) badges.add('badge_level_3');

  for (const b of ACHIEVEMENT_BADGES) {
    if (badges.has(b.id)) {
      rewards.add(b.rewardTitle);
    }
  }

  return {
    ...next,
    unlockedBadgeIds: Array.from(badges),
    virtualRewards: Array.from(rewards),
  };
}

function loadStoredState(): PelajarProfileState | null {
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PelajarProfileState>;
    if (!parsed || !Array.isArray(parsed.programs) || !parsed.role) return null;
    return parsed as PelajarProfileState;
  } catch {
    return null;
  }
}

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_SESSION_KEY) === 'active';
    } catch {
      return false;
    }
  });

  const [profile, setProfile] = useState<PelajarProfileState>(() => {
    return loadStoredState() || createInitialPelajarState();
  });

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [cloudStatus, setCloudStatus] = useState('Penyimpanan Lokal Aktif');

  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [practiceInitialTab, setPracticeInitialTab] = useState<
    'bank' | 'language_game' | 'virtual_lab' | 'kuis_time'
  >('bank');
  const [showTutorial, setShowTutorial] = useState(false);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [smkOverlayOpen, setSmkOverlayOpen] = useState(false);
  const [smkPendingAction, setSmkPendingAction] = useState<SmkFastActionType | null>(null);
  const [activeFastAction, setActiveFastAction] = useState<SmkFastActionType | null>(null);

  // Teacher Workspace Shared State
  const [classes, setClasses] = useState<SchoolClassGroup[]>(SAMPLE_SCHOOL_CLASSES);
  const [rosterNotes, setRosterNotes] = useState<Record<string, string>>({});
  const [customMaterials, setCustomMaterials] = useState<LearningMaterial[]>([]);

  const saveTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 3800);
  };

  // Keep voice mute synchronized
  useEffect(() => {
    pelajarVoice.setMuted(!profile.voiceEnabled);
  }, [profile.voiceEnabled]);

  // Monitor Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (user && user.emailVerified) {
        setCloudStatus('Cloud Save Firestore Aktif');
        try {
          const remote = await loadPelajarCloudSave(user.uid);
          if (remote) {
            setProfile(remote);
          }
        } catch {
          setCloudStatus('Penyimpanan Lokal Aktif');
        }
      } else if (user) {
        setCloudStatus('Akun Email · Penyimpanan Lokal');
      } else {
        setCloudStatus('Penyimpanan Lokal Aktif');
      }
    });
    return () => unsub();
  }, []);

  // Persist to localStorage + debounced Firestore when verified
  useEffect(() => {
    if (!isAuthenticated) return;
    try {
      localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(profile));
      localStorage.setItem(STORAGE_SESSION_KEY, 'active');
    } catch {
      // ignore storage quota errors
    }

    if (authUser && authUser.emailVerified) {
      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        savePelajarToCloud(authUser.uid, profile).catch(() => {
          setCloudStatus('Lokal (Sinkronisasi Tertunda)');
        });
      }, 900);
    }
    return () => {
      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    };
  }, [profile, isAuthenticated, authUser]);

  // TARGET+ 5-Hour Automatic Expiration Watcher
  useEffect(() => {
    if (!isAuthenticated) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      let expiredTitles: string[] = [];

      setProfile((prev) => {
        let changed = false;
        const nextPrograms = prev.programs.map((prog) => ({
          ...prog,
          tasks: prog.tasks.map((task) => {
            if (task.status === 'active' && task.deadlineAt && now >= task.deadlineAt) {
              changed = true;
              expiredTitles.push(task.title);
              return {
                ...task,
                status: 'expired' as const,
                progressPct: 0,
                startedAt: null,
                deadlineAt: null,
                expiredCount: task.expiredCount + 1,
              };
            }
            return task;
          }),
        }));
        if (!changed) return prev;
        return { ...prev, programs: nextPrograms };
      });

      if (expiredTitles.length > 0) {
        showToast(
          `Waktu 5 jam habis untuk "${expiredTitles[0]}". Progres kembali ke 0% — silakan ulangi!`
        );
      }
    }, 5000);

    return () => window.clearInterval(id);
  }, [isAuthenticated]);

  const allMaterials = useMemo(
    () => [...customMaterials, ...LEARNING_MATERIALS],
    [customMaterials]
  );

  const liveRoster = useMemo<StudentRosterEntry[]>(() => {
    const avgScore =
      profile.examResults.length > 0
        ? Math.round(
            profile.examResults.reduce((s, r) => s + r.score, 0) / profile.examResults.length
          )
        : 0;
    const completedTasks = profile.programs.reduce(
      (sum, p) => sum + p.tasks.reduce((ts, t) => ts + t.completedCount, 0),
      0
    );
    const expiredTasks = profile.programs.reduce(
      (sum, p) => sum + p.tasks.reduce((ts, t) => ts + t.expiredCount, 0),
      0
    );

    const selfEntry: StudentRosterEntry = {
      id: profile.uid,
      name: `${profile.fullName} (Siswa Aktif)`,
      className: profile.className,
      dreamGoal: profile.dreamGoal,
      level: profile.level,
      xp: profile.xp,
      averageScore: avgScore,
      completedTasks,
      expiredTasks,
      streak: profile.streak,
      teacherNote: rosterNotes[profile.uid] || 'Aktif mengerjakan program belajar TARGET+ 5 jam.',
    };

    const baseRoster = SAMPLE_STUDENT_ROSTER.map((st) => ({
      ...st,
      teacherNote: rosterNotes[st.id] ?? st.teacherNote,
    }));

    return profile.role === 'student' ? [selfEntry, ...baseRoster] : baseRoster;
  }, [profile, rosterNotes]);

  const completeLoginSession = (nextState: PelajarProfileState) => {
    setProfile(nextState);
    setIsAuthenticated(true);
    setActivePage('dashboard');
    setAuthError(null);
    if (!nextState.tutorialCompleted) {
      setShowTutorial(true);
    }
  };

  const getLocalAccounts = (): LocalAccountRecord[] => {
    try {
      const raw = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
      return raw ? (JSON.parse(raw) as LocalAccountRecord[]) : [];
    } catch {
      return [];
    }
  };

  const saveLocalAccount = (acc: LocalAccountRecord) => {
    const list = getLocalAccounts().filter((a) => a.email.toLowerCase() !== acc.email.toLowerCase());
    list.push(acc);
    localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(list));
  };

  // Auth Handlers
  const handleEmailLogin = async ({
    email,
    password,
    role,
  }: {
    email: string;
    password: string;
    role: UserRole;
  }) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      try {
        const user = await loginWithEmail(email, password);
        const existing = loadStoredState();
        const next =
          existing && existing.email === email
            ? { ...existing, uid: user.uid, role }
            : createInitialPelajarState(
                user.uid,
                user.displayName || email.split('@')[0],
                email,
                role
              );
        completeLoginSession(next);
        return;
      } catch {
        // Fallback to local account directory when Email/Password provider isn't enabled in Firebase console
        const accounts = getLocalAccounts();
        const match = accounts.find(
          (a) => a.email.toLowerCase() === email.toLowerCase() && a.password === password
        );
        if (match) {
          const existing = loadStoredState();
          const next =
            existing && existing.email.toLowerCase() === email.toLowerCase()
              ? { ...existing, role }
              : createInitialPelajarState(
                  `local_${Date.now()}`,
                  match.fullName,
                  match.email,
                  role,
                  match.dreamGoal,
                  {
                    educationTrack: match.educationTrack || 'SMK',
                    province: match.province || '',
                    regency: match.regency || '',
                  }
                );
          completeLoginSession(next);
          return;
        }
        // Allow default sample credentials smoothly
        if (
          (email === 'bima@pelajar.sch.id' || email === 'ratna.guru@pelajar.sch.id') &&
          password === 'pelajar2026'
        ) {
          const defaultName =
            role === 'teacher' ? 'Ibu Ratna Kusuma, M.Pd.' : 'Bima Pratama';
          const next = createInitialPelajarState(`local_${role}`, defaultName, email, role);
          completeLoginSession(next);
          return;
        }
        setAuthError('Email belum terdaftar di perangkat ini. Silakan pilih tab Daftar Baru atau Coba Demo.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailRegister = async ({
    fullName,
    email,
    password,
    role,
    dreamGoal,
    educationTrack,
    province,
    regency,
  }: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    dreamGoal: string;
    educationTrack: EducationTrack;
    province: string;
    regency: string;
  }) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      let uid = `local_${Date.now()}`;
      try {
        const user = await registerWithEmail(email, password);
        uid = user.uid;
      } catch {
        // Persist in local accounts seamlessly so registration works even if Firebase email provider is off
      }
      saveLocalAccount({
        email,
        password,
        fullName,
        role,
        dreamGoal,
        educationTrack,
        province,
        regency,
      });
      const freshState = createInitialPelajarState(uid, fullName, email, role, dreamGoal, {
        educationTrack,
        province,
        regency,
      });
      completeLoginSession(freshState);
      showToast(`Akun ${fullName} (${regency}, ${province}) berhasil didaftarkan!`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async (role: UserRole) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const user = await signInWithGoogle();
      let remote: PelajarProfileState | null = null;
      try {
        remote = await loadPelajarCloudSave(user.uid);
      } catch {
        remote = null;
      }
      const next = remote
        ? { ...remote, role }
        : createInitialPelajarState(
            user.uid,
            user.displayName || 'Pelajar Nusantara',
            user.email || 'pelajar@gmail.com',
            role
          );
      completeLoginSession(next);
      showToast('Berhasil masuk dengan Google Cloud Save!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login Google dibatalkan.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleQuickDemo = (role: UserRole) => {
    const existing = loadStoredState();
    if (existing && existing.role === role) {
      completeLoginSession(existing);
      return;
    }
    const name = role === 'teacher' ? 'Ibu Ratna Kusuma, M.Pd.' : 'Bima Pratama';
    const email = role === 'teacher' ? 'ratna.guru@pelajar.sch.id' : 'bima@pelajar.sch.id';
    const fresh = createInitialPelajarState(`demo_${role}`, name, email, role);
    completeLoginSession(fresh);
  };

  const handleSignOut = async () => {
    pelajarVoice.stop();
    try {
      await signOutPelajar();
    } catch {
      // ignore if local session
    }
    localStorage.removeItem(STORAGE_SESSION_KEY);
    setIsAuthenticated(false);
    setShowTutorial(false);
  };

  // TARGET+ 5-Hour Program & Task Handlers
  const awardXpAndUpdateSeries = (
    prev: PelajarProfileState,
    earnedXp: number,
    minutesDelta = 25,
    incrementStreak = false
  ): PelajarProfileState => {
    const nextXp = prev.xp + earnedXp;
    const nextLevel = Math.floor(nextXp / 100);
    const nextSeries = prev.weeklyXpSeries.map((item, idx) =>
      idx === prev.weeklyXpSeries.length - 1
        ? { ...item, xp: item.xp + earnedXp, minutes: item.minutes + minutesDelta }
        : item
    );
    return evaluateBadges({
      ...prev,
      xp: nextXp,
      level: nextLevel,
      streak: incrementStreak ? prev.streak + 1 : prev.streak,
      completedMinutesThisWeek: prev.completedMinutesThisWeek + minutesDelta,
      weeklyXpSeries: nextSeries,
    });
  };

  const handleCreateProgram = (program: StudyProgram) => {
    setProfile((prev) => ({
      ...prev,
      programs: [program, ...prev.programs],
    }));
    showToast(`Program "${program.title}" berhasil dibuat!`);
  };

  const handleAddTask = (programId: string, task: TargetTask) => {
    setProfile((prev) => ({
      ...prev,
      programs: prev.programs.map((p) =>
        p.id === programId ? { ...p, tasks: [...p.tasks, task] } : p
      ),
    }));
    showToast(`Tugas "${task.title}" ditambahkan (Timer 5 Jam siap).`);
  };

  const handleStartTaskTimer = (programId: string, taskId: string) => {
    const now = Date.now();
    setProfile((prev) => ({
      ...prev,
      programs: prev.programs.map((p) =>
        p.id === programId
          ? {
              ...p,
              tasks: p.tasks.map((t) =>
                t.id === taskId
                  ? {
                      ...t,
                      status: 'active',
                      progressPct: 35,
                      startedAt: now,
                      deadlineAt: now + FIVE_HOURS_MS,
                    }
                  : t
              ),
            }
          : p
      ),
    }));
    showToast('Timer 5 Jam dimulai! Selesaikan sebelum batas waktu habis.');
  };

  const handleCompleteTask = (programId: string, taskId: string) => {
    let rewardXp = 0;
    let taskTitle = '';
    setProfile((prev) => {
      const nextPrograms = prev.programs.map((p) =>
        p.id === programId
          ? {
              ...p,
              tasks: p.tasks.map((t) => {
                if (t.id !== taskId) return t;
                rewardXp = t.xpReward;
                taskTitle = t.title;
                return {
                  ...t,
                  status: 'completed' as const,
                  progressPct: 100,
                  startedAt: null,
                  deadlineAt: null,
                  completedCount: t.completedCount + 1,
                };
              }),
            }
          : p
      );
      return awardXpAndUpdateSeries(
        { ...prev, programs: nextPrograms },
        rewardXp || 30,
        30,
        true
      );
    });
    if (taskTitle) {
      showToast(`Hebat! "${taskTitle}" selesai tepat waktu (+${rewardXp} XP).`);
    }
  };

  const handleSimulateExpireTask = (programId: string, taskId: string) => {
    setProfile((prev) => ({
      ...prev,
      programs: prev.programs.map((p) =>
        p.id === programId
          ? {
              ...p,
              tasks: p.tasks.map((t) =>
                t.id === taskId
                  ? {
                      ...t,
                      status: 'expired',
                      progressPct: 0,
                      startedAt: null,
                      deadlineAt: null,
                      expiredCount: t.expiredCount + 1,
                    }
                  : t
              ),
            }
          : p
      ),
    }));
    showToast('Batas 5 jam habis! Progres tugas otomatis reset ke 0% dan dapat diulang.');
  };

  const handleRetryTask = (programId: string, taskId: string) => {
    const now = Date.now();
    setProfile((prev) => ({
      ...prev,
      programs: prev.programs.map((p) =>
        p.id === programId
          ? {
              ...p,
              tasks: p.tasks.map((t) =>
                t.id === taskId
                  ? {
                      ...t,
                      status: 'active',
                      progressPct: 15,
                      startedAt: now,
                      deadlineAt: now + FIVE_HOURS_MS,
                    }
                  : t
              ),
            }
          : p
      ),
    }));
    showToast('Tugas diulang dengan Timer 5 Jam baru!');
  };

  const handleToggleProgramActive = (programId: string) => {
    setProfile((prev) => ({
      ...prev,
      programs: prev.programs.map((p) =>
        p.id === programId ? { ...p, active: !p.active } : p
      ),
    }));
  };

  const handleDeleteProgram = (programId: string) => {
    setProfile((prev) => ({
      ...prev,
      programs: prev.programs.filter((p) => p.id !== programId),
    }));
  };

  // Connected Interactions Across Screens
  const handleOpenMaterial = (materialId: string) => {
    setSelectedMaterialId(materialId);
    setActivePage('materials');
  };

  const handleCompleteMaterial = (mat: LearningMaterial) => {
    const alreadyDone = profile.completedMaterialIds.includes(mat.id);
    if (alreadyDone) return;
    setProfile((prev) => {
      const next = {
        ...prev,
        completedMaterialIds: [...prev.completedMaterialIds, mat.id],
      };
      return awardXpAndUpdateSeries(next, mat.xpReward, 20, false);
    });
    showToast(`Materi "${mat.title}" selesai (+${mat.xpReward} XP)!`);
  };

  const handleCompleteCurriculumChapter = (
    chapterId: string,
    chapterTitle: string,
    xpReward: number
  ) => {
    const alreadyDone = profile.completedMaterialIds.includes(chapterId);
    if (alreadyDone) return;
    setProfile((prev) => {
      const next = {
        ...prev,
        completedMaterialIds: [...prev.completedMaterialIds, chapterId],
      };
      return awardXpAndUpdateSeries(next, xpReward, 20, false);
    });
    showToast(`Bab selesai: "${chapterTitle}" (+${xpReward} XP)!`);
  };

  const handleCompleteLanguageRound = (trackTitle: string, xpEarned: number) => {
    setProfile((prev) => awardXpAndUpdateSeries(prev, xpEarned, 15, true));
    showToast(`Game Bahasa "${trackTitle}" selesai (+${xpEarned} XP)!`);
  };

  const handleOpenLanguageGame = () => {
    setPracticeInitialTab('language_game');
    setActivePage('practice');
  };

  const handleOpenKuisTime = () => {
    setPracticeInitialTab('kuis_time');
    setActivePage('practice');
  };

  const handleFinishExamAttempt = (record: ExamResultRecord) => {
    setProfile((prev) => {
      const next = {
        ...prev,
        examResults: [record, ...prev.examResults],
      };
      return awardXpAndUpdateSeries(next, record.xpEarned, 25, record.score >= 80);
    });
    showToast(`Skor ${record.score}/100 tersimpan di Rapor Digital (+${record.xpEarned} XP)!`);
  };

  const handleAddSuggestedTask = (title: string, subject: string) => {
    setProfile((prev) => {
      if (prev.programs.length === 0) return prev;
      const firstId = prev.programs[0].id;
      const newTask: TargetTask = {
        id: `task_ai_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        title,
        subject,
        category: 'cita_cita',
        xpReward: 45,
        progressPct: 0,
        status: 'idle',
        startedAt: null,
        deadlineAt: null,
        completedCount: 0,
        expiredCount: 0,
      };
      return {
        ...prev,
        programs: prev.programs.map((p) =>
          p.id === firstId ? { ...p, tasks: [newTask, ...p.tasks] } : p
        ),
      };
    });
    showToast('Rekomendasi Adapto AI ditambahkan ke TARGET+ 5 Jam!');
  };

  const handleAssignTeacherTask = (
    title: string,
    subject: string,
    category: TargetCategory,
    xp: number
  ) => {
    setProfile((prev) => {
      if (prev.programs.length === 0) return prev;
      const firstId = prev.programs[0].id;
      const assigned: TargetTask = {
        id: `task_guru_${Date.now()}`,
        title,
        subject,
        category,
        xpReward: xp,
        progressPct: 0,
        status: 'idle',
        startedAt: null,
        deadlineAt: null,
        completedCount: 0,
        expiredCount: 0,
        assignedByTeacher: true,
      };
      return {
        ...prev,
        programs: prev.programs.map((p) =>
          p.id === firstId ? { ...p, tasks: [assigned, ...p.tasks] } : p
        ),
      };
    });
    showToast(`Tugas guru "${title}" diterbitkan dengan Timer 5 Jam!`);
  };

  const handleSwitchRole = () => {
    setProfile((prev) => ({
      ...prev,
      role: prev.role === 'student' ? 'teacher' : 'student',
    }));
    setActivePage('dashboard');
    showToast(
      `Beralih ke Dashboard ${profile.role === 'student' ? 'Guru' : 'Siswa'}.`
    );
  };

  const handleResetProgress = () => {
    const fresh = createInitialPelajarState(
      profile.uid,
      profile.fullName,
      profile.email,
      profile.role,
      profile.dreamGoal,
      {
        educationTrack: profile.educationTrack,
        province: profile.province,
        regency: profile.regency,
        smkMajorId: profile.smkMajorId,
        smkMajorName: profile.smkMajorName,
        smkBidang: profile.smkBidang,
      }
    );
    setProfile(fresh);
    setShowTutorial(true);
    setActivePage('dashboard');
    showToast('Progres belajar direset ke awal! Kiki & Daniel siap memandu lagi.');
  };

  const handleOpenMajorsOverlay = (pendingAction?: SmkFastActionType | null) => {
    setSmkPendingAction(pendingAction ?? null);
    setSmkOverlayOpen(true);
  };

  const handleSelectSmkMajor = (major: SmkMajor, actionToRun?: SmkFastActionType | null) => {
    setProfile((prev) => ({
      ...prev,
      educationTrack: 'SMK',
      smkMajorId: major.id,
      smkMajorName: major.name,
      smkBidang: major.bidangLabel,
    }));
    setSmkOverlayOpen(false);
    setSmkPendingAction(null);
    if (actionToRun && actionToRun !== 'peta') {
      setActiveFastAction(actionToRun);
      setActivePage('dashboard');
    }
    showToast(`Kompetensi keahlian dipilih: ${major.name} (${major.code}).`);
  };

  const handleCompletePracticeGame = (major: SmkMajor, xpEarned: number) => {
    setProfile((prev) => awardXpAndUpdateSeries(prev, xpEarned, 20, true));
    showToast(`Misi praktik ${major.name} selesai (+${xpEarned} XP)!`);
  };

  if (!isAuthenticated) {
    return (
      <AuthScreen
        authLoading={authLoading}
        errorMessage={authError}
        onLogin={handleEmailLogin}
        onRegister={handleEmailRegister}
        onGoogleLogin={handleGoogleLogin}
        onQuickDemo={handleQuickDemo}
      />
    );
  }

  return (
    <>
      <SidebarLayout
        profile={profile}
        activePage={activePage}
        cloudStatus={cloudStatus}
        onNavigate={(page) => {
          if (page === 'practice') setPracticeInitialTab('bank');
          setActivePage(page);
        }}
        onOpenTutorial={() => setShowTutorial(true)}
        onSwitchRole={handleSwitchRole}
        onSignOut={handleSignOut}
      >
        {activePage === 'dashboard' && profile.role === 'student' ? (
          <StudentDashboard
            profile={profile}
            activeFastAction={activeFastAction}
            onSetFastAction={setActiveFastAction}
            onOpenMajorsOverlay={handleOpenMajorsOverlay}
            onNavigate={(page) => {
              if (page === 'practice') setPracticeInitialTab('bank');
              setActivePage(page);
            }}
            onOpenLanguageGame={handleOpenLanguageGame}
            onOpenKuisTime={handleOpenKuisTime}
            onOpenMaterial={handleOpenMaterial}
            onToggleVoice={() =>
              setProfile((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))
            }
            onCreateProgram={handleCreateProgram}
            onAddTask={handleAddTask}
            onStartTaskTimer={handleStartTaskTimer}
            onCompleteTask={handleCompleteTask}
            onSimulateExpireTask={handleSimulateExpireTask}
            onRetryTask={handleRetryTask}
            onToggleProgramActive={handleToggleProgramActive}
            onDeleteProgram={handleDeleteProgram}
            onAddPracticeTaskToTarget={(title, subject, category, xp) => {
              handleAssignTeacherTask(title, subject, category, xp);
            }}
            onFinishExamAttempt={handleFinishExamAttempt}
            onCompletePracticeGame={handleCompletePracticeGame}
          />
        ) : null}

        {(activePage === 'dashboard' && profile.role === 'teacher') ||
        activePage === 'teacher_classes' ||
        activePage === 'teacher_modules' ||
        activePage === 'teacher_reports' ? (
          <TeacherDashboard
            section={
              activePage === 'teacher_classes' ||
              activePage === 'teacher_modules' ||
              activePage === 'teacher_reports'
                ? activePage
                : 'dashboard'
            }
            profile={profile}
            classes={classes}
            roster={liveRoster}
            customMaterials={customMaterials}
            onCreateClass={(cls) => {
              setClasses((prev) => [cls, ...prev]);
              showToast(`Kelas "${cls.name}" berhasil dibuat!`);
            }}
            onAddModule={(mat) => {
              setCustomMaterials((prev) => [mat, ...prev]);
              showToast(`Modul "${mat.title}" diterbitkan ke Learning Materials!`);
            }}
            onAssignTargetTaskToStudent={handleAssignTeacherTask}
            onUpdateStudentNote={(studentId, note) => {
              setRosterNotes((prev) => ({ ...prev, [studentId]: note }));
              showToast('Catatan pembimbing berhasil diperbarui.');
            }}
            onNavigate={(page) => setActivePage(page)}
          />
        ) : null}

        {activePage === 'materials' ? (
          <LearningMaterialsView
            profile={profile}
            materials={allMaterials}
            completedMaterialIds={profile.completedMaterialIds}
            initialSelectedMaterialId={selectedMaterialId}
            onCompleteMaterial={handleCompleteMaterial}
            onCompleteChapter={handleCompleteCurriculumChapter}
            onAddTargetTask={handleAssignTeacherTask}
            onSaveCustomMaterial={(mat) => {
              setCustomMaterials((prev) => [mat, ...prev]);
              showToast(`Ringkasan "${mat.title}" disimpan ke Learning Materials!`);
            }}
            onAwardStudyXp={(xpEarned, label) => {
              setProfile((prev) => awardXpAndUpdateSeries(prev, xpEarned, 15, true));
              showToast(`Latihan "${label}" selesai (+${xpEarned} XP)!`);
            }}
            onOpenMajorsOverlay={() => handleOpenMajorsOverlay(null)}
            onOpenLanguageGame={handleOpenLanguageGame}
          />
        ) : null}

        {activePage === 'practice' ? (
          <PracticeExamsView
            examResults={profile.examResults}
            voiceEnabled={profile.voiceEnabled}
            initialTab={practiceInitialTab}
            defaultTopicHint={profile.smkMajorName || undefined}
            onFinishAttempt={handleFinishExamAttempt}
            onCompleteLanguageRound={handleCompleteLanguageRound}
            onAwardLabXp={(xpEarned, label) => {
              setProfile((prev) => awardXpAndUpdateSeries(prev, xpEarned, 20, true));
              showToast(`Eksperimen ${label} selesai (+${xpEarned} XP)!`);
            }}
            onAddTargetTask={handleAssignTeacherTask}
          />
        ) : null}

        {activePage === 'classroom' ? <OnlineClassroomView profile={profile} /> : null}

        {activePage === 'adapto' ? (
          <AdaptoAiView
            profile={profile}
            onAddSuggestedTask={handleAddSuggestedTask}
            onOpenMaterial={handleOpenMaterial}
            onFinishAdaptiveDrill={handleFinishExamAttempt}
            onNavigate={(page) => setActivePage(page)}
          />
        ) : null}

        {activePage === 'report' ? <DigitalReportView profile={profile} /> : null}

        {activePage === 'settings' ? (
          <SettingsView
            profile={profile}
            cloudConnected={Boolean(authUser && authUser.emailVerified)}
            onSaveProfile={(patch) =>
              setProfile((prev) => ({
                ...prev,
                ...patch,
              }))
            }
            onOpenMajorsOverlay={() => handleOpenMajorsOverlay(null)}
            onOpenTutorial={() => setShowTutorial(true)}
            onResetProgress={handleResetProgress}
            onSwitchRole={handleSwitchRole}
            onSignOut={handleSignOut}
          />
        ) : null}
      </SidebarLayout>

      <SmkMajorsOverlay
        open={smkOverlayOpen}
        selectedMajorId={profile.smkMajorId}
        studentProvince={profile.province}
        studentRegency={profile.regency}
        pendingAction={smkPendingAction}
        onClose={() => {
          setSmkOverlayOpen(false);
          setSmkPendingAction(null);
        }}
        onSelectMajor={handleSelectSmkMajor}
      />

      {showTutorial ? (
        <SchoolTutorialModal
          studentName={profile.fullName}
          dreamGoal={profile.dreamGoal}
          voiceEnabled={profile.voiceEnabled}
          onToggleVoice={() =>
            setProfile((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))
          }
          onComplete={() => {
            setShowTutorial(false);
            setProfile((prev) => ({ ...prev, tutorialCompleted: true }));
          }}
        />
      ) : null}

      <FloatingCornerCompanion
        userId={profile.uid}
        studentName={profile.fullName}
        dreamGoal={profile.dreamGoal}
        educationTrack={profile.educationTrack}
        smkMajorName={profile.smkMajorName}
        province={profile.province}
        regency={profile.regency}
        xp={profile.xp}
        level={profile.level}
        activePage={activePage}
        voiceEnabled={profile.voiceEnabled}
        suppressed={showTutorial || smkOverlayOpen}
        onToggleVoice={() =>
          setProfile((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }))
        }
        onFinishExamAttempt={handleFinishExamAttempt}
        onOpenKuisTime={handleOpenKuisTime}
      />

      {toast ? (
        <div className="fixed top-16 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-blue-200 bg-white px-4 py-3 text-xs font-semibold text-slate-900 shadow-lg max-w-sm char2d-panel-enter">
          <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </>
  );
}

export default App;
