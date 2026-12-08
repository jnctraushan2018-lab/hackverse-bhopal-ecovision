import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  Coins,
  Droplets,
  Lightbulb,
  MapPin,
  Wind,
} from 'lucide-react';
import { INDIA_STATE_ECO_DATA, type IndiaStateEcoInfo } from '../data/ecoData';
import { useEcoRewards } from '../context/EcoRewardsContext';

interface StateShape {
  code: string;
  path: string;
  labelX: number;
  labelY: number;
  isMarker?: boolean;
}

const CONTEXT_SHAPES: Array<{ id: string; name: string; path: string }> = [
  {
    id: 'JK',
    name: 'Jammu, Kashmir & Ladakh',
    path: 'M152 46 L186 22 L226 30 L254 58 L244 96 L216 112 L182 104 L154 90 L144 68 Z',
  },
  {
    id: 'HP',
    name: 'Himachal Pradesh',
    path: 'M176 102 L214 110 L226 134 L204 146 L180 132 Z',
  },
  {
    id: 'HR',
    name: 'Haryana',
    path: 'M156 154 L186 146 L202 174 L194 198 L168 196 L154 176 Z',
  },
  {
    id: 'CG',
    name: 'Chhattisgarh',
    path: 'M278 286 L316 286 L326 322 L310 388 L280 402 L268 354 Z',
  },
  {
    id: 'JH',
    name: 'Jharkhand',
    path: 'M316 268 L374 268 L378 308 L342 324 L314 312 Z',
  },
  {
    id: 'AP',
    name: 'Andhra Pradesh',
    path: 'M210 462 L276 440 L318 402 L322 426 L278 486 L252 522 L216 516 L202 486 Z',
  },
  {
    id: 'SK',
    name: 'Sikkim',
    path: 'M400 202 L416 202 L416 226 L400 226 Z',
  },
  {
    id: 'NE',
    name: 'North-East Sister States',
    path: 'M454 186 L516 176 L544 202 L530 236 L508 266 L486 306 L468 292 L456 266 L432 254 L444 234 L498 228 L516 206 L472 204 Z',
  },
  {
    id: 'GA',
    name: 'Goa',
    path: 'M128 450 L140 448 L142 466 L130 464 Z',
  },
];

const INTERACTIVE_SHAPES: StateShape[] = [
  {
    code: 'PB',
    path: 'M140 120 L176 106 L186 146 L156 156 L136 144 Z',
    labelX: 160,
    labelY: 136,
  },
  {
    code: 'UK',
    path: 'M208 142 L236 126 L264 148 L244 174 L212 166 Z',
    labelX: 234,
    labelY: 154,
  },
  {
    code: 'RJ',
    path: 'M128 152 L166 178 L188 214 L182 264 L144 294 L112 284 L74 264 L54 226 L86 186 Z',
    labelX: 124,
    labelY: 228,
  },
  {
    code: 'UP',
    path: 'M198 166 L246 172 L308 196 L326 226 L316 264 L268 266 L232 252 L192 222 L200 192 Z',
    labelX: 256,
    labelY: 224,
  },
  {
    code: 'BR',
    path: 'M320 220 L386 220 L394 258 L374 270 L316 268 Z',
    labelX: 355,
    labelY: 248,
  },
  {
    code: 'AS',
    path: 'M424 226 L468 206 L516 206 L500 232 L462 246 L426 248 Z',
    labelX: 468,
    labelY: 228,
  },
  {
    code: 'WB',
    path: 'M392 226 L422 226 L418 274 L416 322 L386 334 L374 306 L376 268 L394 256 Z',
    labelX: 398,
    labelY: 288,
  },
  {
    code: 'GJ',
    path: 'M44 296 L88 276 L124 288 L128 342 L110 364 L96 346 L76 364 L48 348 L62 322 L36 312 Z',
    labelX: 90,
    labelY: 320,
  },
  {
    code: 'MP',
    path: 'M144 286 L186 250 L236 252 L286 270 L278 320 L256 350 L166 348 L128 336 Z',
    labelX: 210,
    labelY: 310,
  },
  {
    code: 'OR',
    path: 'M324 316 L378 314 L394 344 L362 392 L316 404 L310 374 Z',
    labelX: 350,
    labelY: 358,
  },
  {
    code: 'MH',
    path: 'M110 352 L168 346 L256 350 L272 392 L222 414 L196 446 L142 452 L124 446 L108 394 Z',
    labelX: 184,
    labelY: 396,
  },
  {
    code: 'TS',
    path: 'M216 408 L268 392 L286 426 L264 456 L214 462 L202 436 Z',
    labelX: 244,
    labelY: 432,
  },
  {
    code: 'KA',
    path: 'M142 452 L198 442 L214 484 L216 520 L184 538 L158 526 L134 482 Z',
    labelX: 176,
    labelY: 492,
  },
  {
    code: 'KL',
    path: 'M154 526 L182 542 L192 600 L176 608 L156 572 Z',
    labelX: 171,
    labelY: 572,
  },
  {
    code: 'TN',
    path: 'M184 536 L216 518 L254 522 L242 574 L210 612 L192 606 L186 566 Z',
    labelX: 218,
    labelY: 562,
  },
  {
    code: 'DL',
    path: '',
    labelX: 196,
    labelY: 188,
    isMarker: true,
  },
];

function getTierColor(coins: number): { fill: string; label: string; badgeClass: string } {
  if (coins >= 50000) {
    return {
      fill: '#15803d',
      label: 'Champion (50k+)',
      badgeClass: 'bg-[#e6f4ea] text-[#14532d] border-[#15803d]/30',
    };
  }
  if (coins >= 35000) {
    return {
      fill: '#0d9488',
      label: 'Active (35k–49k)',
      badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    };
  }
  if (coins >= 25000) {
    return {
      fill: '#0284c7',
      label: 'Growing (25k–34k)',
      badgeClass: 'bg-[#e0f2fe] text-[#0369a1] border-[#bae6fd]',
    };
  }
  return {
    fill: '#38bdf8',
    label: 'Emerging (<25k)',
    badgeClass: 'bg-[#f0f9ff] text-[#0369a1] border-[#bae6fd]',
  };
}

function getAqiPillStyle(aqiLabel: string): string {
  const lower = aqiLabel.toLowerCase();
  if (lower.includes('good')) return 'bg-[#e6f4ea] text-[#14532d] border-[#15803d]/25';
  if (lower.includes('unhealthy')) return 'bg-red-50 text-red-700 border-red-200';
  if (lower.includes('sensitive')) return 'bg-orange-50 text-orange-800 border-orange-200';
  return 'bg-amber-50 text-amber-800 border-amber-200';
}

export const IndiaEcoMap: React.FC = () => {
  const { state, lifetimeEarned } = useEcoRewards();

  const statesWithLiveUser = useMemo<IndiaStateEcoInfo[]>(() => {
    const userStateLower = state.profile.state.trim().toLowerCase();
    return INDIA_STATE_ECO_DATA.map((item) => {
      const isUserState =
        item.name.toLowerCase() === userStateLower ||
        (userStateLower.includes('delhi') && item.code === 'DL');
      if (!isUserState) return item;
      return {
        ...item,
        coins: item.coins + lifetimeEarned,
      };
    });
  }, [state.profile.state, lifetimeEarned]);

  const defaultStateCode = useMemo(() => {
    const userStateLower = state.profile.state.trim().toLowerCase();
    const match = INDIA_STATE_ECO_DATA.find(
      (s) =>
        s.name.toLowerCase() === userStateLower ||
        (userStateLower.includes('delhi') && s.code === 'DL')
    );
    return match?.code ?? 'MH';
  }, [state.profile.state]);

  const [selectedCode, setSelectedCode] = useState<string>(defaultStateCode);
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);

  const stateByCode = useMemo(() => {
    const map: Record<string, IndiaStateEcoInfo> = {};
    for (const item of statesWithLiveUser) {
      map[item.code] = item;
    }
    return map;
  }, [statesWithLiveUser]);

  const selectedState = stateByCode[selectedCode] ?? statesWithLiveUser[0];
  const selectedTier = getTierColor(selectedState.coins);
  const maxDistrictCoins = Math.max(...selectedState.districts.map((d) => d.coins), 1);

  const isUserHomeState =
    selectedState.name.toLowerCase() === state.profile.state.trim().toLowerCase() ||
    (state.profile.state.trim().toLowerCase().includes('delhi') && selectedState.code === 'DL');

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive India SVG Map Card */}
        <div className="lg:col-span-7 bg-white border border-[#bae6fd] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#0f2419]">
                India Eco-Action Learning Map
              </h2>
              <p className="text-xs text-[#465e51]">
                Tap any colored state to inspect district rankings, water status, AQI, and a student tip.
              </p>
            </div>
            <span className="text-[11px] font-mono text-[#0369a1] bg-[#f0f9ff] border border-[#bae6fd] px-2.5 py-1 rounded-lg w-fit shrink-0">
              16 Active States (Demo)
            </span>
          </div>

          <div className="relative rounded-xl border border-[#bae6fd] bg-gradient-to-b from-[#f0f9ff] via-[#e0f2fe]/60 to-[#e0f2fe] overflow-hidden">
            <svg
              viewBox="0 0 560 630"
              role="img"
              aria-label="Interactive map of India showing student environmental action by state"
              className="w-full h-auto max-h-[520px] mx-auto select-none block"
            >
              {/* Soft ocean ripple contours */}
              <circle cx="90" cy="510" r="90" fill="#bae6fd" fillOpacity="0.22" />
              <circle cx="430" cy="490" r="110" fill="#bae6fd" fillOpacity="0.22" />

              {/* Context States Outline (India Silhouette) */}
              {CONTEXT_SHAPES.map((region) => (
                <path
                  key={region.id}
                  d={region.path}
                  fill="#e4efe8"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                >
                  <title>{region.name} (Context outline)</title>
                </path>
              ))}

              {/* Interactive States */}
              {INTERACTIVE_SHAPES.filter((s) => !s.isMarker).map((shape) => {
                const info = stateByCode[shape.code];
                if (!info) return null;
                const tier = getTierColor(info.coins);
                const isSelected = selectedCode === shape.code;
                const isHovered = hoveredCode === shape.code;
                return (
                  <g
                    key={shape.code}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${info.name}, ${info.coins.toLocaleString()} demo coins`}
                    onClick={() => setSelectedCode(shape.code)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedCode(shape.code);
                      }
                    }}
                    onMouseEnter={() => setHoveredCode(shape.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                    className="cursor-pointer focus:outline-none"
                  >
                    <path
                      d={shape.path}
                      fill={tier.fill}
                      fillOpacity={isSelected ? 1 : isHovered ? 0.92 : 0.84}
                      stroke={isSelected ? '#0f2419' : '#ffffff'}
                      strokeWidth={isSelected ? 3 : isHovered ? 2.2 : 1.5}
                      strokeLinejoin="round"
                      className="transition-all duration-150"
                    >
                      <title>
                        {info.name}: {info.coins.toLocaleString()} demo Eco Coins
                      </title>
                    </path>
                    <text
                      x={shape.labelX}
                      y={shape.labelY}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#ffffff"
                      fontSize={shape.code === 'KL' || shape.code === 'PB' ? '10' : '11.5'}
                      fontWeight="700"
                      className="pointer-events-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]"
                    >
                      {shape.code}
                    </text>
                  </g>
                );
              })}

              {/* Delhi NCR Pin Marker (so it is easy to tap) */}
              {(() => {
                const dl = stateByCode['DL'];
                if (!dl) return null;
                const isSelected = selectedCode === 'DL';
                return (
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label={`Select Delhi NCR, ${dl.coins.toLocaleString()} demo coins`}
                    onClick={() => setSelectedCode('DL')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedCode('DL');
                      }
                    }}
                    onMouseEnter={() => setHoveredCode('DL')}
                    onMouseLeave={() => setHoveredCode(null)}
                    className="cursor-pointer focus:outline-none"
                  >
                    <circle
                      cx={196}
                      cy={186}
                      r={isSelected ? 13 : 10.5}
                      fill="#0d9488"
                      stroke={isSelected ? '#0f2419' : '#ffffff'}
                      strokeWidth={isSelected ? 3 : 2}
                    >
                      <title>Delhi NCR: {dl.coins.toLocaleString()} demo Eco Coins</title>
                    </circle>
                    <text
                      x={196}
                      y={186}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#ffffff"
                      fontSize="8.5"
                      fontWeight="800"
                      className="pointer-events-none"
                    >
                      DL
                    </text>
                  </g>
                );
              })()}

              {/* Andaman & Lakshadweep stylized dots */}
              <g fill="#0284c7" fillOpacity="0.45">
                <circle cx="96" cy="548" r="2.6" />
                <circle cx="102" cy="560" r="2.2" />
                <circle cx="92" cy="570" r="2" />
                <circle cx="468" cy="512" r="3" />
                <circle cx="472" cy="528" r="3.2" />
                <circle cx="476" cy="546" r="2.8" />
                <circle cx="480" cy="566" r="2.4" />
              </g>

              {/* Water body labels for student geography */}
              <text
                x="62"
                y="456"
                fill="#0369a1"
                fillOpacity="0.7"
                fontSize="11"
                fontWeight="600"
                letterSpacing="1.2"
              >
                ARABIAN
              </text>
              <text
                x="72"
                y="471"
                fill="#0369a1"
                fillOpacity="0.7"
                fontSize="11"
                fontWeight="600"
                letterSpacing="1.2"
              >
                SEA
              </text>
              <text
                x="358"
                y="468"
                fill="#0369a1"
                fillOpacity="0.7"
                fontSize="11"
                fontWeight="600"
                letterSpacing="1.2"
              >
                BAY OF BENGAL
              </text>
              <text
                x="230"
                y="622"
                textAnchor="middle"
                fill="#0369a1"
                fillOpacity="0.65"
                fontSize="10.5"
                fontWeight="600"
                letterSpacing="1.6"
              >
                INDIAN OCEAN
              </text>

              {/* Compass Rose (North) */}
              <g transform="translate(496, 56)">
                <circle cx="0" cy="0" r="18" fill="#ffffff" fillOpacity="0.85" stroke="#bae6fd" />
                <path d="M0 -12 L4 2 L0 -1 L-4 2 Z" fill="#0369a1" />
                <text
                  x="0"
                  y="11"
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="700"
                  fill="#0f2419"
                >
                  N
                </text>
              </g>
            </svg>
          </div>

          {/* Choropleth Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#465e51]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#15803d]" />
                50k+ Champion
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#0d9488]" />
                35k–49k Active
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#0284c7]" />
                25k–34k Growing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-[#38bdf8]" />
                &lt;25k Emerging
              </span>
            </div>
            <span className="text-[10px] text-[#465e51]">
              Illustrative educational map · Demo data
            </span>
          </div>
        </div>

        {/* Selected State & District Breakdown Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#dbe6de] rounded-2xl p-5 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#465e51]">
                  <MapPin className="w-3.5 h-3.5 text-[#0284c7]" />
                  <span>{selectedState.zone}</span>
                  {isUserHomeState && (
                    <span className="text-[10px] font-semibold text-[#14532d] bg-[#e6f4ea] px-2 py-0.5 rounded-md">
                      Your State
                    </span>
                  )}
                </div>
                <h3 className="text-2xl font-semibold text-[#0f2419] mt-1">
                  {selectedState.name}
                </h3>
                <p className="text-xs text-[#465e51] mt-0.5">
                  Focus: <span className="font-medium text-[#0f2419]">{selectedState.focusTopic}</span>
                </p>
              </div>
              <span
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border shrink-0 ${selectedTier.badgeClass}`}
              >
                {selectedState.code}
              </span>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-[#f6faf7] border border-[#dbe6de]">
                <div className="flex items-center gap-1 text-[11px] text-[#465e51]">
                  <Coins className="w-3.5 h-3.5 text-[#15803d]" />
                  <span>Coins</span>
                </div>
                <p className="text-base font-bold font-mono tabular-nums text-[#14532d] mt-1">
                  {selectedState.coins.toLocaleString()}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#f0f9ff] border border-[#bae6fd]">
                <div className="flex items-center gap-1 text-[11px] text-[#0369a1]">
                  <Building2 className="w-3.5 h-3.5 text-[#0284c7]" />
                  <span>Campuses</span>
                </div>
                <p className="text-base font-bold font-mono tabular-nums text-[#0c4a6e] mt-1">
                  {selectedState.campuses}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#f6faf7] border border-[#dbe6de]">
                <div className="flex items-center gap-1 text-[11px] text-[#465e51]">
                  <BookOpen className="w-3.5 h-3.5 text-[#15803d]" />
                  <span>Quizzes</span>
                </div>
                <p className="text-base font-bold font-mono tabular-nums text-[#0f2419] mt-1">
                  {selectedState.quizzesPassed.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Live Environmental Snapshot: Air + Water */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div
                className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 ${getAqiPillStyle(
                  selectedState.aqiLabel
                )}`}
              >
                <Wind className="w-4 h-4 shrink-0" />
                <div>
                  <p className="text-[10px] opacity-80 font-medium">Air Quality (Sample)</p>
                  <p className="font-semibold font-mono tabular-nums">{selectedState.aqiLabel}</p>
                </div>
              </div>
              <div className="p-3 rounded-xl border bg-[#f0f9ff] text-[#0369a1] border-[#bae6fd] text-xs flex items-center gap-2.5">
                <Droplets className="w-4 h-4 text-[#0284c7] shrink-0" />
                <div>
                  <p className="text-[10px] opacity-80 font-medium">Water Quality (Sample)</p>
                  <p className="font-semibold font-mono tabular-nums">
                    {selectedState.waterStatus}
                  </p>
                </div>
              </div>
            </div>

            {/* District Breakdown */}
            <div className="space-y-3 pt-2 border-t border-[#edf4ef]">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-[#0f2419]">
                  Top Districts in {selectedState.name}
                </h4>
                <span className="text-[10px] text-[#465e51]">Demo Eco Coins</span>
              </div>
              <div className="space-y-2.5">
                {selectedState.districts.map((dist, idx) => {
                  const pct = Math.max(12, Math.round((dist.coins / maxDistrictCoins) * 100));
                  return (
                    <div key={dist.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="font-mono text-[11px] font-semibold text-[#0284c7] mr-1.5">
                            #{idx + 1}
                          </span>
                          <span className="font-semibold text-[#0f2419]">{dist.name}</span>
                          <span className="text-[11px] text-[#465e51] ml-1.5">· {dist.focus}</span>
                        </div>
                        <span className="font-mono tabular-nums font-semibold text-[#15803d]">
                          {dist.coins.toLocaleString()}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#edf4ef] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#15803d] to-[#0284c7] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Student Learning Tip */}
            <div className="p-3.5 rounded-xl bg-[#f0f9ff] border border-[#bae6fd] text-xs text-[#0c4a6e] flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-[#0284c7] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#0369a1]">Why it matters (Student Note)</p>
                <p className="mt-1 leading-relaxed">{selectedState.studentTip}</p>
              </div>
            </div>
          </div>

          {/* Quick State Picker for Mobile / Keyboard */}
          <div className="bg-white border border-[#dbe6de] rounded-2xl p-4 space-y-2.5">
            <p className="text-xs font-semibold text-[#0f2419]">Quick Select State</p>
            <div className="flex flex-wrap gap-1.5">
              {statesWithLiveUser.map((s) => {
                const active = s.code === selectedCode;
                return (
                  <button
                    key={s.code}
                    onClick={() => setSelectedCode(s.code)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors ${
                      active
                        ? 'bg-[#0284c7] text-white border-[#0284c7]'
                        : 'bg-[#f6faf7] text-[#0f2419] border-[#dbe6de] hover:border-[#0284c7]/50'
                    }`}
                  >
                    {s.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
