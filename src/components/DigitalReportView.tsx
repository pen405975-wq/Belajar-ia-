import { Award, CheckCircle2, Lock, Medal, TrendingUp, Trophy } from 'lucide-react';
import { useState } from 'react';
import { ACHIEVEMENT_BADGES, SAMPLE_STUDENT_ROSTER } from '../data/pelajarData';
import type { PelajarProfileState } from '../types/pelajar';

interface DigitalReportViewProps {
  profile: PelajarProfileState;
}

function getPredicate(score: number): string {
  if (score >= 90) return 'A (Sangat Baik)';
  if (score >= 80) return 'B (Baik)';
  if (score >= 70) return 'C (Cukup)';
  return 'D (Perlu Pendampingan)';
}

export function DigitalReportView({ profile }: DigitalReportViewProps) {
  const [chartPeriod, setChartPeriod] = useState<'weekly' | 'monthly'>('weekly');

  const avgScore =
    profile.examResults.length > 0
      ? Math.round(
          profile.examResults.reduce((s, r) => s + r.score, 0) / profile.examResults.length
        )
      : 0;

  const totalCompletedTargets = profile.programs.reduce(
    (sum, prog) => sum + prog.tasks.reduce((tSum, t) => tSum + t.completedCount, 0),
    0
  );

  const weeklyMaxXp = Math.max(100, ...profile.weeklyXpSeries.map((d) => d.xp));
  const monthlyMaxXp = Math.max(100, ...profile.monthlyXpSeries.map((d) => d.xp));

  const leaderboard = [
    ...SAMPLE_STUDENT_ROSTER.map((s) => ({
      id: s.id,
      name: s.name,
      className: s.className,
      level: s.level,
      xp: s.xp,
      averageScore: s.averageScore,
      isSelf: false,
    })),
    {
      id: profile.uid,
      name: `${profile.fullName} (Kamu)`,
      className: profile.className,
      level: profile.level,
      xp: profile.xp,
      averageScore: avgScore,
      isSelf: true,
    },
  ].sort((a, b) => b.xp - a.xp);

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            Rapor Digital Sekolah · {profile.schoolName}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Digital Report — Nilai, Grafik Progres & Lencana Prestasi
          </h1>
          <p className="text-xs text-slate-500">
            Rekapitulasi nilai kuis/ujian, statistik belajar mingguan & bulanan, serta penghargaan
            TARGET+
          </p>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3">
          <div>
            <div className="text-[11px] text-slate-500">Rata-Rata Rapor</div>
            <div className="font-mono-tabular text-2xl font-bold text-slate-900">{avgScore}</div>
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div>
            <div className="text-[11px] text-slate-500">Level & XP</div>
            <div className="font-mono-tabular text-lg font-bold text-blue-600">
              Lv.{profile.level} ({profile.xp} XP)
            </div>
          </div>
        </div>
      </div>

      {/* Weekly & Monthly Learning Progress Chart + Virtual Rewards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Grafik Progres Belajar
                </h2>
                <p className="text-xs text-slate-500">
                  Perolehan XP dan durasi fokus sekolah
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setChartPeriod('weekly')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  chartPeriod === 'weekly'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Statistik Mingguan
              </button>
              <button
                type="button"
                onClick={() => setChartPeriod('monthly')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  chartPeriod === 'monthly'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Statistik Bulanan
              </button>
            </div>
          </div>

          {chartPeriod === 'weekly' ? (
            <div className="space-y-4">
              <div className="h-52 flex items-end justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 pt-6 pb-4">
                {profile.weeklyXpSeries.map((day) => {
                  const pct = Math.max(6, Math.round((day.xp / weeklyMaxXp) * 100));
                  return (
                    <div key={day.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="font-mono-tabular text-[11px] font-semibold text-blue-700">
                        {day.xp}
                      </span>
                      <div className="w-full max-w-10 flex-1 flex items-end">
                        <div
                          className="w-full rounded-t-lg bg-blue-600 transition-all"
                          style={{ height: `${pct}%` }}
                          title={`${day.label}: ${day.xp} XP · ${day.minutes} menit`}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-600">{day.label}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center justify-between text-xs text-slate-500">
                <span>Total target belajar mingguan selesai: {profile.completedMinutesThisWeek} menit</span>
                <span className="font-mono-tabular">
                  {totalCompletedTargets} tugas TARGET+ tuntas
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="h-52 flex items-end justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 px-6 pt-6 pb-4">
                {profile.monthlyXpSeries.map((wk) => {
                  const pct = Math.max(8, Math.round((wk.xp / monthlyMaxXp) * 100));
                  return (
                    <div key={wk.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="font-mono-tabular text-[11px] font-semibold text-blue-700">
                        {wk.xp} XP · Nilai {wk.score}
                      </span>
                      <div className="w-full max-w-16 flex-1 flex items-end">
                        <div
                          className="w-full rounded-t-lg bg-blue-600 transition-all"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-600">{wk.label}</span>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500">
                Tren bulanan menunjukkan kenaikan nilai ujian seiring konsistensi penyelesaian Timer 5
                Jam.
              </p>
            </div>
          )}
        </div>

        {/* Achievement Badges & Virtual School Rewards */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-blue-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Lencana & Reward Virtual
              </h2>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-blue-600">
              {profile.unlockedBadgeIds.length} / {ACHIEVEMENT_BADGES.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {ACHIEVEMENT_BADGES.map((badge) => {
              const unlocked = profile.unlockedBadgeIds.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-3.5 flex items-start gap-3 ${
                    unlocked
                      ? 'border-blue-200 bg-blue-50/60'
                      : 'border-slate-200 bg-slate-50/70 opacity-75'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl shrink-0 ${
                      unlocked ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {unlocked ? <Medal className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{badge.title}</span>
                      {unlocked ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-600">{badge.description}</p>
                    <div className="mt-1 text-[11px] font-semibold text-blue-700">
                      Reward: {badge.rewardTitle} ({badge.requirement})
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Student Grades Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Transkrip Nilai Kuis & Ujian Sekolah
          </h2>
          <p className="text-xs text-slate-500">
            Nilai otomatis tercatat setiap kali menyelesaikan Practice & Exams
          </p>
        </div>

        <div className="overflow-x-auto">
          {profile.examResults.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center text-xs text-slate-500">
              Belum ada nilai kuis atau ujian (0). Buka menu <strong className="text-slate-800">Practice &amp; Exams</strong> untuk mengerjakan kuis pertamamu.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 pr-4">Evaluasi</th>
                  <th className="py-3 pr-4">Mata Pelajaran</th>
                  <th className="py-3 pr-4 text-right">Nilai</th>
                  <th className="py-3 pr-4">Predikat</th>
                  <th className="py-3 pr-4 text-right">XP</th>
                  <th className="py-3">Catatan Evaluasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {profile.examResults.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 font-bold text-slate-900">
                      <div>{res.title}</div>
                      <div className="text-[11px] font-normal text-slate-400">{res.dateLabel}</div>
                    </td>
                    <td className="py-3.5 pr-4 text-slate-700">{res.subject}</td>
                    <td className="py-3.5 pr-4 text-right font-mono-tabular text-sm font-bold text-blue-600">
                      {res.score}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-slate-800">
                      {getPredicate(res.score)}
                    </td>
                    <td className="py-3.5 pr-4 text-right font-mono-tabular text-emerald-700 font-semibold">
                      +{res.xpEarned} XP
                    </td>
                    <td className="py-3.5 text-slate-600 max-w-md">{res.feedback}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Optional School Leaderboard */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-500" />
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Papan Peringkat Kelas (TARGET+ Sekolah)
            </h2>
            <p className="text-xs text-slate-500">
              Urutan pelajar paling konsisten menyelesaikan tugas belajar 5 jam
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {leaderboard.map((row, idx) => (
            <div
              key={row.id}
              className={`rounded-xl border p-4 space-y-1 ${
                row.isSelf ? 'border-blue-600 bg-blue-50/70' : 'border-slate-200 bg-slate-50/60'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono-tabular font-bold text-blue-600">#{idx + 1}</span>
                <span className="font-mono-tabular text-slate-500">Lv.{row.level}</span>
              </div>
              <div className="text-sm font-bold text-slate-900 truncate">{row.name}</div>
              <div className="text-[11px] text-slate-500 truncate">{row.className}</div>
              <div className="pt-1 font-mono-tabular text-xs font-semibold text-slate-800">
                {row.xp} XP · Nilai {row.averageScore}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
