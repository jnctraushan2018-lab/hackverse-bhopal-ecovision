import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, BarChart3, Map, Medal, Trophy } from 'lucide-react';
import { useEcoRewards } from '../context/EcoRewardsContext';
import {
  INDIA_STATE_ECO_DATA,
  SAMPLE_CITY_LEADERBOARD,
  SAMPLE_COLLEGE_LEADERBOARD,
  SAMPLE_DISTRICT_LEADERBOARD,
  SAMPLE_INDIVIDUAL_LEADERBOARD,
  SAMPLE_STATE_LEADERBOARD,
} from '../data/ecoData';
import { IndiaEcoMap } from './IndiaEcoMap';
import type { LeaderboardEntry } from '../types';

type BoardTab = 'individual' | 'college' | 'district' | 'city' | 'state' | 'map' | 'champions';

const BAR_COLORS = ['#15803d', '#0284c7', '#0d9488', '#16a34a', '#0ea5e9', '#64748b'];

function shortLabel(name: string): string {
  const clean = name.replace(/\s*\(You\)/i, '').replace(/\s*District$/i, '');
  if (clean.length <= 14) return clean;
  return `${clean.slice(0, 12)}…`;
}

export const EcoLeaderboardView: React.FC = () => {
  const { state, lifetimeEarned, passedQuizCount, avgQuizScorePct } = useEcoRewards();
  const [tab, setTab] = useState<BoardTab>('individual');
  const [districtStateFilter, setDistrictStateFilter] = useState<string>('All');
  const [chartMetric, setChartMetric] = useState<'coins' | 'activities'>('coins');

  const verifiedActivitiesCount = state.activitySubmissions.filter(
    (s) => s.status === 'Verified (Demo)'
  ).length;

  const individualBoard = useMemo<LeaderboardEntry[]>(() => {
    const me: LeaderboardEntry = {
      id: 'current-user',
      name: `${state.profile.name} (You)`,
      subtitle: state.profile.college,
      region: `${state.profile.city}, ${state.profile.state.slice(0, 2).toUpperCase()}`,
      coins: lifetimeEarned,
      activitiesCompleted: verifiedActivitiesCount,
      quizzesPassed: passedQuizCount,
      avgScorePct: avgQuizScorePct,
      isCurrentUser: true,
    };
    return [...SAMPLE_INDIVIDUAL_LEADERBOARD, me].sort((a, b) => b.coins - a.coins);
  }, [state.profile, lifetimeEarned, verifiedActivitiesCount, passedQuizCount, avgQuizScorePct]);

  const myRank = individualBoard.findIndex((e) => e.isCurrentUser) + 1;

  const districtStates = useMemo(() => {
    const unique = Array.from(new Set(SAMPLE_DISTRICT_LEADERBOARD.map((d) => d.region)));
    return ['All', ...unique];
  }, []);

  const activeRows = useMemo<LeaderboardEntry[]>(() => {
    if (tab === 'individual') return individualBoard;
    if (tab === 'college') {
      return SAMPLE_COLLEGE_LEADERBOARD.map((row) =>
        row.name.toLowerCase() === state.profile.college.toLowerCase()
          ? {
              ...row,
              coins: row.coins + lifetimeEarned,
              activitiesCompleted: row.activitiesCompleted + verifiedActivitiesCount,
              isCurrentUser: true,
            }
          : row
      ).sort((a, b) => b.coins - a.coins);
    }
    if (tab === 'district') {
      const userCityLower = state.profile.city.toLowerCase();
      const mapped = SAMPLE_DISTRICT_LEADERBOARD.map((row) =>
        row.name.toLowerCase().includes(userCityLower) && userCityLower.length > 2
          ? {
              ...row,
              coins: row.coins + lifetimeEarned,
              activitiesCompleted: row.activitiesCompleted + verifiedActivitiesCount,
              isCurrentUser: true,
            }
          : row
      );
      const filtered =
        districtStateFilter === 'All'
          ? mapped
          : mapped.filter((row) => row.region === districtStateFilter);
      return filtered.sort((a, b) => b.coins - a.coins);
    }
    if (tab === 'city') {
      return SAMPLE_CITY_LEADERBOARD.map((row) =>
        row.name.toLowerCase() === state.profile.city.toLowerCase()
          ? {
              ...row,
              coins: row.coins + lifetimeEarned,
              activitiesCompleted: row.activitiesCompleted + verifiedActivitiesCount,
              isCurrentUser: true,
            }
          : row
      ).sort((a, b) => b.coins - a.coins);
    }
    if (tab === 'state') {
      return SAMPLE_STATE_LEADERBOARD.map((row) =>
        row.name.toLowerCase() === state.profile.state.toLowerCase()
          ? {
              ...row,
              coins: row.coins + lifetimeEarned,
              activitiesCompleted: row.activitiesCompleted + verifiedActivitiesCount,
              isCurrentUser: true,
            }
          : row
      ).sort((a, b) => b.coins - a.coins);
    }
    return individualBoard.slice(0, 6);
  }, [
    tab,
    individualBoard,
    state.profile,
    lifetimeEarned,
    verifiedActivitiesCount,
    districtStateFilter,
  ]);

  const topThree = activeRows.slice(0, 3);
  const maxCoinsInView = Math.max(...activeRows.map((r) => r.coins), 1);

  const chartData = useMemo(
    () =>
      activeRows.slice(0, 6).map((row) => ({
        name: shortLabel(row.name),
        fullName: row.name,
        coins: row.coins,
        activities: row.activitiesCompleted,
        avgScore: row.avgScorePct,
        isCurrentUser: Boolean(row.isCurrentUser),
      })),
    [activeRows]
  );

  const nationalTotals = useMemo(() => {
    const coins =
      INDIA_STATE_ECO_DATA.reduce((sum, s) => sum + s.coins, 0) + lifetimeEarned;
    const campuses = INDIA_STATE_ECO_DATA.reduce((sum, s) => sum + s.campuses, 0);
    const districts = INDIA_STATE_ECO_DATA.reduce((sum, s) => sum + s.districts.length, 0);
    const quizzes = INDIA_STATE_ECO_DATA.reduce((sum, s) => sum + s.quizzesPassed, 0);
    return { coins, campuses, districts, quizzes };
  }, [lifetimeEarned]);

  // Stepped podium order: #2 (left), #1 (center), #3 (right)
  const podiumSlots =
    topThree.length >= 3
      ? [
          { entry: topThree[1], rank: 2, height: 'h-24', accent: 'from-[#e0f2fe] to-[#bae6fd]', border: 'border-[#7dd3fc]', text: 'text-[#0369a1]', badge: 'Silver · #2' },
          { entry: topThree[0], rank: 1, height: 'h-32', accent: 'from-[#dcfce7] via-[#e6f4ea] to-[#fef9c3]', border: 'border-[#15803d]/50', text: 'text-[#14532d]', badge: 'Gold · #1' },
          { entry: topThree[2], rank: 3, height: 'h-20', accent: 'from-amber-50 to-orange-100/80', border: 'border-amber-300/80', text: 'text-amber-800', badge: 'Bronze · #3' },
        ]
      : topThree.map((entry, i) => ({
          entry,
          rank: i + 1,
          height: i === 0 ? 'h-28' : 'h-22',
          accent: i === 0 ? 'from-[#dcfce7] to-[#e6f4ea]' : 'from-[#e0f2fe] to-[#f0f9ff]',
          border: i === 0 ? 'border-[#15803d]/40' : 'border-[#bae6fd]',
          text: i === 0 ? 'text-[#14532d]' : 'text-[#0369a1]',
          badge: `#${i + 1}`,
        }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#465e51]">
            EcoRewards · Visual Rankings, Districts &amp; India Learning Map
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
            Eco Leaderboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
          <span className="px-3 py-1.5 rounded-xl bg-[#e6f4ea] border border-[#15803d]/25 text-[#14532d] font-semibold">
            Your Rank: #{myRank}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-[#f0f9ff] border border-[#bae6fd] text-[#0369a1] font-semibold">
            {lifetimeEarned.toLocaleString()} lifetime demo coins
          </span>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#edf4ef] rounded-xl border border-[#dbe6de] overflow-x-auto w-fit max-w-full">
        {(
          [
            { id: 'individual', label: 'Individual' },
            { id: 'college', label: 'College' },
            { id: 'district', label: 'District' },
            { id: 'city', label: 'City' },
            { id: 'state', label: 'State' },
            { id: 'map', label: 'India Map', icon: Map },
            { id: 'champions', label: 'Monthly Champions' },
          ] as Array<{
            id: BoardTab;
            label: string;
            icon?: React.ComponentType<{ className?: string }>;
          }>
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                tab === t.id
                  ? t.id === 'map'
                    ? 'bg-[#0284c7] text-white shadow-sm'
                    : 'bg-white text-[#0f2419] shadow-sm'
                  : 'text-[#465e51] hover:text-[#0f2419]'
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5" />}
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive India Map View */}
      {tab === 'map' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white border border-[#dbe6de] rounded-xl p-4">
              <p className="text-xs text-[#465e51]">National Demo Coins</p>
              <p className="text-2xl font-mono font-bold tabular-nums text-[#15803d] mt-1">
                {nationalTotals.coins.toLocaleString()}
              </p>
            </div>
            <div className="bg-[#f0f9ff] border border-[#bae6fd] rounded-xl p-4">
              <p className="text-xs text-[#0369a1]">Mapped States &amp; UTs</p>
              <p className="text-2xl font-mono font-bold tabular-nums text-[#0c4a6e] mt-1">
                {INDIA_STATE_ECO_DATA.length}
              </p>
            </div>
            <div className="bg-white border border-[#dbe6de] rounded-xl p-4">
              <p className="text-xs text-[#465e51]">Featured Districts</p>
              <p className="text-2xl font-mono font-bold tabular-nums text-[#0f2419] mt-1">
                {nationalTotals.districts}
              </p>
            </div>
            <div className="bg-[#f0f9ff] border border-[#bae6fd] rounded-xl p-4">
              <p className="text-xs text-[#0369a1]">Active Campuses</p>
              <p className="text-2xl font-mono font-bold tabular-nums text-[#0c4a6e] mt-1">
                {nationalTotals.campuses}
              </p>
            </div>
          </div>

          <IndiaEcoMap />
        </div>
      ) : (
        <>
          {/* State Filter Chips on District Tab */}
          {tab === 'district' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-[#465e51] mr-1">Filter by state:</span>
              {districtStates.map((st) => (
                <button
                  key={st}
                  onClick={() => setDistrictStateFilter(st)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors ${
                    districtStateFilter === st
                      ? 'bg-[#0284c7] text-white border-[#0284c7]'
                      : 'bg-white text-[#465e51] border-[#dbe6de] hover:text-[#0f2419]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}

          {/* Visual Podium + Comparison Bar Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Stepped Champions Podium */}
            <div className="lg:col-span-6 bg-white border border-[#dbe6de] rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[#0f2419]">
                    {tab === 'champions' ? 'December 2026 Champions Podium' : 'Top 3 Leaders Podium'}
                  </h2>
                  <p className="text-xs text-[#465e51]">
                    Sample community data synced with your live progress
                  </p>
                </div>
                <Trophy className="w-5 h-5 text-[#15803d]" />
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 items-end pt-4">
                {podiumSlots.map((slot) => (
                  <div key={slot.entry.id} className="flex flex-col items-center text-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 border ${
                        slot.rank === 1
                          ? 'bg-amber-100 border-amber-400 text-amber-800'
                          : slot.rank === 2
                            ? 'bg-[#e0f2fe] border-[#7dd3fc] text-[#0369a1]'
                            : 'bg-orange-50 border-orange-300 text-orange-800'
                      }`}
                    >
                      {slot.rank === 1 ? (
                        <Trophy className="w-5 h-5" />
                      ) : slot.rank === 2 ? (
                        <Medal className="w-5 h-5" />
                      ) : (
                        <Award className="w-5 h-5" />
                      )}
                    </div>
                    <p className="text-xs font-semibold text-[#0f2419] line-clamp-1 px-1">
                      {shortLabel(slot.entry.name)}
                    </p>
                    <p className="text-[10px] text-[#465e51] line-clamp-1 mb-1.5">
                      {slot.entry.region}
                    </p>
                    <div
                      className={`w-full ${slot.height} rounded-t-xl border-x border-t ${slot.border} bg-gradient-to-b ${slot.accent} p-2 flex flex-col items-center justify-center gap-0.5`}
                    >
                      <span className={`text-[10px] font-semibold ${slot.text}`}>
                        {slot.badge}
                      </span>
                      <span className="font-mono text-xs sm:text-sm font-bold tabular-nums text-[#0f2419]">
                        {slot.entry.coins.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-[#465e51]">coins</span>
                    </div>
                  </div>
                ))}
              </div>

              {tab === 'state' || tab === 'district' ? (
                <button
                  onClick={() => setTab('map')}
                  className="w-full py-2 text-xs font-semibold text-[#0369a1] bg-[#f0f9ff] hover:bg-[#e0f2fe] border border-[#bae6fd] rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <Map className="w-3.5 h-3.5" />
                  <span>Explore all states &amp; districts on the India Map →</span>
                </button>
              ) : null}
            </div>

            {/* Recharts Visual Comparison Bar Chart */}
            <div className="lg:col-span-6 bg-white border border-[#dbe6de] rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#0284c7]" />
                  <div>
                    <h2 className="text-base font-semibold text-[#0f2419]">
                      Visual Score Comparison
                    </h2>
                    <p className="text-xs text-[#465e51]">Top {chartData.length} in current view</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 p-0.5 bg-[#f0f9ff] border border-[#bae6fd] rounded-lg text-[11px]">
                  <button
                    onClick={() => setChartMetric('coins')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      chartMetric === 'coins'
                        ? 'bg-[#0284c7] text-white'
                        : 'text-[#0369a1] hover:bg-[#e0f2fe]'
                    }`}
                  >
                    Eco Coins
                  </button>
                  <button
                    onClick={() => setChartMetric('activities')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      chartMetric === 'activities'
                        ? 'bg-[#15803d] text-white'
                        : 'text-[#14532d] hover:bg-[#e6f4ea]'
                    }`}
                  >
                    Activities
                  </button>
                </div>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ede7" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: '#465e51' }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                      height={42}
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#465e51' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#bae6fd',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                      formatter={(value) => [
                        Number(value ?? 0).toLocaleString(),
                        chartMetric === 'coins' ? 'Demo Eco Coins' : 'Completed Activities',
                      ]}
                      labelFormatter={(_label, payload) =>
                        payload?.[0]?.payload?.fullName ?? _label
                      }
                    />
                    <Bar
                      dataKey={chartMetric}
                      radius={[8, 8, 0, 0]}
                      maxBarSize={44}
                    >
                      {chartData.map((entry, idx) => (
                        <Cell
                          key={entry.fullName}
                          fill={
                            entry.isCurrentUser
                              ? '#15803d'
                              : BAR_COLORS[idx % BAR_COLORS.length]
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Main Ranking Table with Inline Progress Bars */}
          <div className="bg-white border border-[#dbe6de] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f6faf7] border-b border-[#dbe6de] text-[#465e51]">
                  <tr>
                    <th className="py-3 px-4 font-medium w-16">Rank</th>
                    <th className="py-3 px-4 font-medium">
                      {tab === 'college'
                        ? 'Institution'
                        : tab === 'district'
                          ? 'District'
                          : tab === 'city'
                            ? 'City'
                            : tab === 'state'
                              ? 'State'
                              : 'Participant'}
                    </th>
                    <th className="py-3 px-4 font-medium">Region</th>
                    <th className="py-3 px-4 font-medium hidden md:table-cell w-40">Progress</th>
                    <th className="py-3 px-4 font-medium text-right">Activities</th>
                    <th className="py-3 px-4 font-medium text-right">Quizzes</th>
                    <th className="py-3 px-4 font-medium text-right">Avg Score</th>
                    <th className="py-3 px-4 font-medium text-right">Eco Coins</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf4ef]">
                  {activeRows.map((row, idx) => {
                    const barPct = Math.max(8, Math.round((row.coins / maxCoinsInView) * 100));
                    return (
                      <tr
                        key={row.id}
                        className={
                          row.isCurrentUser
                            ? 'bg-[#e6f4ea]/75 font-medium'
                            : 'hover:bg-[#f0f9ff]/60'
                        }
                      >
                        <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-[#0f2419]">
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-[11px] ${
                              idx === 0
                                ? 'bg-amber-100 text-amber-800'
                                : idx === 1
                                  ? 'bg-[#e0f2fe] text-[#0369a1]'
                                  : idx === 2
                                    ? 'bg-orange-50 text-orange-800'
                                    : 'text-[#465e51]'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-[#0f2419] font-semibold">
                            {row.name}
                            {row.isSample && !row.isCurrentUser && (
                              <span className="ml-2 text-[10px] font-normal text-[#465e51]">
                                Sample
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-[#465e51] font-normal mt-0.5">
                            {row.subtitle}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-[#465e51]">{row.region}</td>
                        <td className="py-3.5 px-4 hidden md:table-cell">
                          <div className="h-2 rounded-full bg-[#edf4ef] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#15803d] to-[#0284c7]"
                              style={{ width: `${barPct}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0f2419]">
                          {row.activitiesCompleted.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0f2419]">
                          {row.quizzesPassed.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#465e51]">
                          {row.avgScorePct}%
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#15803d]">
                          {row.coins.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
