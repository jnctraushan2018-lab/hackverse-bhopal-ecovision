import React, { useEffect, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Calendar,
  Check,
  Droplets,
  Heart,
  Loader2,
  MapPin,
  Recycle,
  RotateCcw,
  Satellite,
  Send,
  Wind,
} from 'lucide-react';
import {
  AQI_CITIES,
  ASSET_IMAGES,
  SATELLITE_REGIONS,
  WASTE_BREAKDOWN,
  WATER_SERIES,
} from '../data/ecoData';
import { useEcoRewards } from '../context/EcoRewardsContext';
import { SafeImage } from './SafeImage';
import type { EcoTopic, NavSection } from '../types';

interface CoreNavProps {
  onNavigate: (section: NavSection) => void;
}

export const AqiDashboardView: React.FC<CoreNavProps> = ({ onNavigate }) => {
  const [selectedCityId, setSelectedCityId] = useState(AQI_CITIES[0].id);
  const city = AQI_CITIES.find((c) => c.id === selectedCityId) ?? AQI_CITIES[0];

  const statusColor =
    city.status === 'Good'
      ? 'text-[#15803d]'
      : city.status === 'Moderate'
        ? 'text-amber-700'
        : 'text-red-700';

  const statusBg =
    city.status === 'Good'
      ? 'bg-[#e6f4ea] border-[#15803d]/30'
      : city.status === 'Moderate'
        ? 'bg-amber-50 border-amber-200'
        : 'bg-red-50 border-red-200';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0369a1]">EcoVision AI · Reference Telemetry (Sample Dataset)</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
            Air Quality &amp; AQI Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#f0f9ff] rounded-lg border border-[#bae6fd] overflow-x-auto">
          {AQI_CITIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCityId(c.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCityId === c.id
                  ? 'bg-[#0284c7] text-white shadow-sm'
                  : 'text-[#0369a1] hover:bg-[#e0f2fe]'
              }`}
            >
              {c.name.split(',')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`border rounded-xl p-5 ${statusBg}`}>
          <p className="text-xs text-[#0f2419]/80 font-medium">Composite AQI · {city.name}</p>
          <p className={`text-3xl font-mono font-bold tabular-nums mt-2 ${statusColor}`}>
            {city.aqi}
          </p>
          <p className={`text-xs font-semibold mt-1 ${statusColor}`}>{city.status}</p>
        </div>
        <div className="bg-white border border-[#dbe6de] rounded-xl p-5">
          <p className="text-xs text-[#465e51]">Fine Particulate (PM2.5)</p>
          <p className="text-3xl font-mono font-semibold tabular-nums text-[#0f2419] mt-2">
            {city.pm25}
          </p>
          <p className="text-xs text-[#465e51] mt-1">µg/m³ · 24h rolling</p>
        </div>
        <div className="bg-white border border-[#dbe6de] rounded-xl p-5">
          <p className="text-xs text-[#465e51]">Coarse Particulate (PM10)</p>
          <p className="text-3xl font-mono font-semibold tabular-nums text-[#0f2419] mt-2">
            {city.pm10}
          </p>
          <p className="text-xs text-[#465e51] mt-1">µg/m³ · WHO ref 45</p>
        </div>
        <div className="bg-white border border-[#dbe6de] rounded-xl p-5">
          <p className="text-xs text-[#465e51]">Ozone (O3) / NO2</p>
          <p className="text-3xl font-mono font-semibold tabular-nums text-[#0f2419] mt-2">
            {city.o3}
          </p>
          <p className="text-xs text-[#465e51] mt-1 font-mono tabular-nums">
            ppb · NO2 {city.no2} ppb
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-[#dbe6de] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#0f2419]">24-Hour AQI &amp; PM2.5 Trend</h2>
              <p className="text-xs text-[#465e51]">
                {city.name} · Temp {city.tempC}°C · Humidity {city.humidity}%
              </p>
            </div>
            <Wind className="w-4 h-4 text-[#15803d]" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={city.hourly} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5ede7" />
                <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#465e51' }} />
                <YAxis tick={{ fontSize: 12, fill: '#465e51' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#dbe6de',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="aqi"
                  name="AQI"
                  stroke="#15803d"
                  fill="#dcfce7"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="pm25"
                  name="PM2.5 (µg/m³)"
                  stroke="#0d9488"
                  fill="#ccfbf1"
                  strokeWidth={1.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#dbe6de] rounded-xl p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-[#0f2419]">Health &amp; Exposure Advisory</h2>
            <p className="text-sm text-[#465e51] leading-relaxed">{city.advisory}</p>
            <div className="pt-3 border-t border-[#edf4ef] space-y-2 text-xs text-[#465e51]">
              <div className="flex justify-between">
                <span>Good (0–50)</span>
                <span className="font-mono text-[#15803d]">Minimal risk</span>
              </div>
              <div className="flex justify-between">
                <span>Moderate (51–100)</span>
                <span className="font-mono text-amber-700">Sensitive caution</span>
              </div>
              <div className="flex justify-between">
                <span>Unhealthy (151+)</span>
                <span className="font-mono text-red-700">Limit outdoor exertion</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#edf4ef] space-y-2.5">
            <p className="text-xs font-medium text-[#0f2419]">Turn awareness into Eco Coins</p>
            <button
              onClick={() => onNavigate('eco-quiz')}
              className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-lg transition-colors"
            >
              <span>Take Air Quality Quiz (+40 Coins)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate('env-gemini')}
              className="w-full px-4 py-2 text-xs font-medium text-[#0f2419] bg-[#edf4ef] hover:bg-[#e1ece5] rounded-lg transition-colors"
            >
              Ask Gemini Eco-Analyst
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SatelliteAnalysisView: React.FC<CoreNavProps> = ({ onNavigate }) => {
  const [regionId, setRegionId] = useState(SATELLITE_REGIONS[0].id);
  const [bandMode, setBandMode] = useState<'true' | 'ndvi' | 'thermal'>('true');
  const region = SATELLITE_REGIONS.find((r) => r.id === regionId) ?? SATELLITE_REGIONS[0];

  const filterClass =
    bandMode === 'true'
      ? ''
      : bandMode === 'ndvi'
        ? 'saturate-150 contrast-125 hue-rotate-[18deg]'
        : 'sepia-[0.5] saturate-150 hue-rotate-[-35deg] contrast-115';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#465e51]">EcoVision AI · Earth Observation (Sample Imagery)</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
            Satellite Canopy &amp; Watershed Analysis
          </h1>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#edf4ef] rounded-lg border border-[#dbe6de]">
          {(
            [
              { id: 'true', label: 'True Color' },
              { id: 'ndvi', label: 'NDVI Band' },
              { id: 'thermal', label: 'Surface Temp' },
            ] as const
          ).map((b) => (
            <button
              key={b.id}
              onClick={() => setBandMode(b.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                bandMode === b.id
                  ? 'bg-white text-[#0f2419] shadow-sm'
                  : 'text-[#465e51] hover:text-[#0f2419]'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2 bg-white border border-[#dbe6de] rounded-xl overflow-hidden flex flex-col">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#dcece1]">
            <SafeImage
              src={ASSET_IMAGES.satellite}
              alt="Aerial satellite watershed and green belt view"
              fallbackLabel="Satellite Observation Viewport"
              className={`w-full h-full object-cover transition-all duration-300 ${filterClass}`}
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 text-white">
              <p className="text-xs font-mono opacity-90">
                {region.coordinates} · Layer: {bandMode === 'true' ? 'RGB True Color' : bandMode === 'ndvi' ? 'Near-Infrared NDVI Composite' : 'Thermal Emissivity'}
              </p>
              <p className="text-lg font-semibold mt-0.5">{region.name}</p>
            </div>
          </div>
          <div className="p-4 border-t border-[#edf4ef] flex flex-wrap items-center justify-between gap-3 text-xs text-[#465e51]">
            <span>{region.riskNote}</span>
            <button
              onClick={() => onNavigate('eco-quiz')}
              className="font-semibold text-[#15803d] hover:underline whitespace-nowrap shrink-0"
            >
              Biodiversity &amp; NDVI Quiz →
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#dbe6de] rounded-xl p-5 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-[#0f2419]">Monitored Regions</h2>
              <Satellite className="w-4 h-4 text-[#15803d]" />
            </div>
            <div className="space-y-2">
              {SATELLITE_REGIONS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRegionId(r.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors ${
                    r.id === regionId
                      ? 'bg-[#e6f4ea] border-[#15803d]/40 text-[#0f2419] font-medium'
                      : 'bg-white border-[#dbe6de] text-[#465e51] hover:bg-[#f6faf7]'
                  }`}
                >
                  <div className="font-semibold text-[#0f2419]">{r.name}</div>
                  <div className="text-[11px] text-[#465e51] font-mono mt-0.5">
                    NDVI {r.ndvi} ({r.ndviDelta})
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#edf4ef] grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] text-[#465e51]">Mean NDVI</p>
              <p className="text-xl font-mono font-semibold tabular-nums text-[#15803d] mt-0.5">
                {region.ndvi}
              </p>
              <p className="text-[11px] text-[#465e51]">{region.ndviDelta}</p>
            </div>
            <div>
              <p className="text-[11px] text-[#465e51]">Canopy Cover</p>
              <p className="text-xl font-mono font-semibold tabular-nums text-[#0f2419] mt-0.5">
                {region.canopyPct}%
              </p>
              <p className="text-[11px] text-[#465e51]">Classified dense</p>
            </div>
            <div>
              <p className="text-[11px] text-[#465e51]">Surface Temp</p>
              <p className="text-xl font-mono font-semibold tabular-nums text-[#0f2419] mt-0.5">
                {region.surfaceTempC}°C
              </p>
              <p className="text-[11px] text-[#465e51]">Midday pass</p>
            </div>
            <div>
              <p className="text-[11px] text-[#465e51]">Water Extent</p>
              <p className="text-xl font-mono font-semibold tabular-nums text-[#0f2419] mt-0.5">
                {region.waterExtentKm2} km²
              </p>
              <p className="text-[11px] text-[#465e51]">Surface basin</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const WaterMonitoringView: React.FC<CoreNavProps> = ({ onNavigate }) => {
  const waterGuide = [
    {
      label: 'pH Level (6.5–8.5)',
      value: '7.3 · Balanced',
      note: 'Measures how acidic or alkaline freshwater is. Extreme pH harms fish gills and aquatic plants.',
    },
    {
      label: 'Dissolved Oxygen (>6 mg/L)',
      value: '7.7 mg/L · Rich',
      note: 'Oxygen mixed into flowing water that fish, frogs, and helpful river microbes need to breathe.',
    },
    {
      label: 'Turbidity (<5 NTU)',
      value: '2.0 NTU · Clear',
      note: 'Cloudiness caused by mud, silt, or runoff. Clear water lets sunlight reach underwater plants.',
    },
    {
      label: 'TDS (<300 ppm)',
      value: '212 ppm · Good',
      note: 'Total Dissolved Solids like natural minerals and salts. Lower readings mean fresher water.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Accurate Aqua Water-Blue Header Banner */}
      <div className="rounded-2xl p-6 sm:p-7 bg-gradient-to-r from-[#0369a1] via-[#0284c7] to-[#0ea5e9] text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-sky-100 inline-flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5" />
              <span>EcoVision AI · Watershed Quality (Sample Dataset)</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Water Monitoring &amp; Conservation
            </h1>
            <p className="text-xs sm:text-sm text-sky-50/90 max-w-xl">
              Track river pH, dissolved oxygen, clarity, and campus greywater reuse with clear
              water-science indicators built for students.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 self-start sm:self-auto shrink-0">
            <button
              onClick={() => onNavigate('eco-coins')}
              className="px-4 py-2.5 text-xs font-semibold text-[#0369a1] bg-white hover:bg-sky-50 rounded-xl transition-colors whitespace-nowrap"
            >
              Log Water Leak Survey (+95 Coins)
            </button>
            <button
              onClick={() => onNavigate('eco-quiz')}
              className="px-4 py-2.5 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 rounded-xl transition-colors whitespace-nowrap"
            >
              Water Quiz
            </button>
          </div>
        </div>
        {/* Subtle decorative SVG wave along bottom edge */}
        <svg
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 w-full h-8 text-white/15 pointer-events-none"
        >
          <path
            d="M0 30 Q 150 5 300 30 T 600 30 T 900 30 T 1200 30 L 1200 60 L 0 60 Z"
            fill="currentColor"
          />
        </svg>
      </div>

      {/* Aqua-Themed Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#f0f9ff] border border-[#bae6fd] rounded-xl p-5">
          <p className="text-xs font-medium text-[#0369a1]">Basin pH Level</p>
          <p className="text-3xl font-mono font-bold tabular-nums text-[#0284c7] mt-2">7.3</p>
          <p className="text-xs text-[#0369a1]/80 mt-1">Nominal (6.5–8.5)</p>
        </div>
        <div className="bg-white border border-[#bae6fd] rounded-xl p-5">
          <p className="text-xs font-medium text-[#0369a1]">Dissolved Oxygen</p>
          <p className="text-3xl font-mono font-bold tabular-nums text-[#0c4a6e] mt-2">7.7</p>
          <p className="text-xs text-[#465e51] mt-1">mg/L · Healthy aquatic</p>
        </div>
        <div className="bg-[#f0f9ff] border border-[#bae6fd] rounded-xl p-5">
          <p className="text-xs font-medium text-[#0369a1]">Turbidity (Clarity)</p>
          <p className="text-3xl font-mono font-bold tabular-nums text-[#0284c7] mt-2">2.0</p>
          <p className="text-xs text-[#0369a1]/80 mt-1">NTU · Low suspended silt</p>
        </div>
        <div className="bg-white border border-[#bae6fd] rounded-xl p-5">
          <p className="text-xs font-medium text-[#0369a1]">Total Dissolved Solids</p>
          <p className="text-3xl font-mono font-bold tabular-nums text-[#0c4a6e] mt-2">212</p>
          <p className="text-xs text-[#465e51] mt-1">ppm · Acceptable range</p>
        </div>
      </div>

      {/* 7-Day Aqua Area/Line Chart */}
      <div className="bg-white border border-[#bae6fd] rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-[#0c4a6e]">
              7-Day Dissolved Oxygen &amp; Turbidity
            </h2>
            <p className="text-xs text-[#465e51]">
              Mula-Mutha Upstream &amp; Campus Greywater Reed-Bed
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#e0f2fe] text-[#0369a1] text-[11px] font-medium">
            <Droplets className="w-3.5 h-3.5 text-[#0284c7]" />
            Healthy Flow
          </span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={WATER_SERIES} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0f2fe" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#0369a1' }} />
              <YAxis tick={{ fontSize: 12, fill: '#0369a1' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#bae6fd',
                  borderRadius: '10px',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="doMgL"
                name="Dissolved Oxygen (mg/L)"
                stroke="#0284c7"
                fill="#bae6fd"
                fillOpacity={0.5}
                strokeWidth={2.4}
              />
              <Area
                type="monotone"
                dataKey="turbidity"
                name="Turbidity (NTU)"
                stroke="#0d9488"
                fill="#ccfbf1"
                fillOpacity={0.45}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Student-Friendly Water Quality Guide */}
      <div className="bg-[#f0f9ff] border border-[#bae6fd] rounded-2xl p-5 space-y-3">
        <div>
          <h2 className="text-base font-semibold text-[#0c4a6e]">
            Student Water Quality Guide
          </h2>
          <p className="text-xs text-[#0369a1]">
            Quick reference explaining what each watershed measurement means in simple terms.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {waterGuide.map((item) => (
            <div key={item.label} className="bg-white border border-[#bae6fd] rounded-xl p-3.5 space-y-1">
              <p className="text-xs font-semibold text-[#0c4a6e]">{item.label}</p>
              <p className="text-[11px] font-mono font-semibold text-[#0284c7]">{item.value}</p>
              <p className="text-[11px] text-[#465e51] leading-relaxed">{item.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const WasteManagementView: React.FC<CoreNavProps> = ({ onNavigate }) => {
  const [itemInput, setItemInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortResult, setSortResult] = useState<{
    category: string;
    preparation: string;
    impactNote: string;
    reusable: boolean;
  } | null>(null);

  const handleSort = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemInput.trim()) return;
    setLoading(true);
    setError(null);
    setSortResult(null);
    try {
      const res = await fetch('/api/gemini/waste-sort', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item: itemInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not classify item.');
      } else {
        setSortResult(data);
      }
    } catch {
      setError('Network error reaching the Gemini waste sorting endpoint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#465e51]">EcoVision AI · Circular Material Recovery</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
            Waste Management &amp; AI Sorter
          </h1>
        </div>
        <button
          onClick={() => onNavigate('eco-quiz')}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Take Recycling Quiz (+75 Coins)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2 bg-white border border-[#dbe6de] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#0f2419]">6-Month Diversion Rate (%)</h2>
              <p className="text-xs text-[#465e51]">82% diverted away from landfill in December (sample hub data)</p>
            </div>
            <Recycle className="w-4 h-4 text-[#15803d]" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WASTE_BREAKDOWN} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5ede7" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#465e51' }} />
                <YAxis tick={{ fontSize: 12, fill: '#465e51' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#dbe6de',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="recycled" stackId="a" name="Dry Recycled % (Blue Bin)" fill="#0284c7" />
                <Bar dataKey="composted" stackId="a" name="Wet Composted % (Green Bin)" fill="#15803d" />
                <Bar dataKey="landfill" stackId="a" name="Landfill % (Grey Bin)" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap items-center gap-4 mt-3 pt-3 border-t border-[#edf4ef] text-[11px] text-[#465e51]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0284c7]" /> Blue Bin: Dry Recyclables
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#15803d]" /> Green Bin: Wet / Compost
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-purple-600" /> Purple Kiosk: E-Waste
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#94a3b8]" /> Grey Bin: Landfill
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#dbe6de] rounded-xl overflow-hidden flex flex-col">
          <div className="aspect-[4/3] w-full bg-[#e6f4ea]">
            <SafeImage
              src={ASSET_IMAGES.wasteHub}
              alt="Campus Sustainability Hub waste sorting bins"
              fallbackLabel="Campus Sustainability Hub"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4 space-y-2 text-xs text-[#465e51]">
            <p className="font-semibold text-[#0f2419] text-sm">Smart Bin Fill Levels (Sample)</p>
            <div className="flex justify-between">
              <span>Dry Recyclables (PET / Paper)</span>
              <span className="font-mono tabular-nums text-[#0f2419]">62%</span>
            </div>
            <div className="flex justify-between">
              <span>Organics / Compostables</span>
              <span className="font-mono tabular-nums text-amber-700">78%</span>
            </div>
            <div className="flex justify-between">
              <span>E-Waste &amp; Battery Kiosk</span>
              <span className="font-mono tabular-nums text-[#15803d]">34%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#dbe6de] rounded-xl p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#0f2419]">Gemini AI Waste Sorting Assistant</h2>
          <p className="text-xs text-[#465e51] mt-0.5">
            Enter any everyday item to check its proper bin category and preparation step via Gemini.
          </p>
        </div>
        <form onSubmit={handleSort} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={itemInput}
            onChange={(e) => setItemInput(e.target.value)}
            placeholder="e.g., greasy pizza box, dead AA lithium battery, rinsed glass jam jar..."
            className="flex-1 px-3.5 py-2.5 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803d]/30 focus:border-[#15803d]"
          />
          <button
            type="submit"
            disabled={loading || !itemInput.trim()}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#15803d] hover:bg-[#166534] disabled:opacity-50 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Recycle className="w-4 h-4" />}
            <span>{loading ? 'Classifying...' : 'Classify Item'}</span>
          </button>
        </form>

        {error && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        {sortResult && (
          <div className="p-4 rounded-lg bg-[#f6faf7] border border-[#dbe6de] grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#465e51]">Recommended Bin</p>
              <p className="font-semibold text-[#15803d] mt-1">{sortResult.category}</p>
              <p className="text-xs text-[#465e51] mt-1">
                {sortResult.reusable ? 'Commonly reusable before disposal' : 'Not typically reusable'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#465e51]">Preparation Step</p>
              <p className="text-[#0f2419] mt-1 text-xs leading-relaxed">{sortResult.preparation}</p>
            </div>
            <div>
              <p className="text-xs text-[#465e51]">Environmental Impact</p>
              <p className="text-[#0f2419] mt-1 text-xs leading-relaxed">{sortResult.impactNote}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const CommunityHubView: React.FC<CoreNavProps> = ({ onNavigate }) => {
  const { state, toggleEventRsvp, addCommunityPost, toggleLikePost } = useEcoRewards();
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState<EcoTopic>('Sustainability');
  const [body, setBody] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addCommunityPost({ title, topic, body });
    setFeedback(res.message);
    if (res.ok) {
      setTitle('');
      setBody('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#465e51]">EcoVision AI · Local Action &amp; Field Updates (Sample Community)</p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
          Community Hub
        </h1>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-[#e6f4ea] border border-[#15803d]/30 text-xs text-[#14532d] flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="font-semibold hover:underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <form onSubmit={handlePost} className="bg-white border border-[#dbe6de] rounded-xl p-5 space-y-3">
            <h2 className="text-base font-semibold text-[#0f2419]">Share an Environmental Update</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Headline for your update"
                className="sm:col-span-2 px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg focus:outline-none focus:border-[#15803d]"
              />
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as EcoTopic)}
                className="px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg focus:outline-none focus:border-[#15803d]"
              >
                <option value="Sustainability">Sustainability</option>
                <option value="Air Pollution">Air Pollution</option>
                <option value="Water Conservation">Water Conservation</option>
                <option value="Plastic Pollution">Plastic Pollution</option>
                <option value="Recycling">Recycling</option>
                <option value="Climate Change">Climate Change</option>
                <option value="Biodiversity">Biodiversity</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share results from a campus audit, water-saving pilot, or local cleanup..."
              className="w-full px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg focus:outline-none focus:border-[#15803d]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-lg transition-colors"
              >
                Publish Update
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {state.communityPosts.map((post) => (
              <article key={post.id} className="bg-white border border-[#dbe6de] rounded-xl p-5 space-y-2">
                <div className="text-xs text-[#465e51] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-semibold text-[#0f2419]">{post.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.collegeOrCity}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.postedAt}</span>
                </div>
                <h3 className="text-base font-semibold text-[#0f2419]">{post.title}</h3>
                <p className="text-sm text-[#465e51] leading-relaxed">{post.body}</p>
                <div className="pt-2 flex items-center gap-4">
                  <button
                    onClick={() => toggleLikePost(post.id)}
                    className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${
                      post.likedByUser ? 'text-[#15803d]' : 'text-[#465e51] hover:text-[#0f2419]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${post.likedByUser ? 'fill-[#15803d]' : ''}`} />
                    <span className="tabular-nums">{post.likes}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0f2419]">Upcoming Field Drives</h2>
            <button
              onClick={() => onNavigate('eco-coins')}
              className="text-xs font-medium text-[#15803d] hover:underline"
            >
              Claim proof →
            </button>
          </div>
          {state.communityEvents.map((evt) => (
            <div key={evt.id} className="bg-white border border-[#dbe6de] rounded-xl p-4 space-y-3">
              <div>
                <p className="text-xs text-[#465e51]">
                  {evt.topic} · <span className="font-mono text-[#15803d]">+{evt.coinReward} Demo Coins</span>
                </p>
                <h3 className="text-sm font-semibold text-[#0f2419] mt-1">{evt.title}</h3>
                <p className="text-xs text-[#465e51] mt-0.5">{evt.organizer}</p>
              </div>
              <div className="space-y-1 text-xs text-[#465e51]">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{evt.date}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{evt.location}</span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#edf4ef]">
                <span className="text-xs text-[#465e51] tabular-nums">{evt.attendees} attending</span>
                <button
                  onClick={() => {
                    const res = toggleEventRsvp(evt.id);
                    setFeedback(res.message);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 ${
                    evt.rsvped
                      ? 'bg-[#e6f4ea] text-[#15803d] border border-[#15803d]/30'
                      : 'bg-[#15803d] text-white hover:bg-[#166534]'
                  }`}
                >
                  {evt.rsvped && <Check className="w-3.5 h-3.5" />}
                  <span>{evt.rsvped ? 'RSVP Confirmed' : 'RSVP'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
  retryPrompt?: string;
}

const PRESET_PROMPTS = [
  'Why does morning PM2.5 spike in winter cities, and how can commuters reduce exposure?',
  'Explain how satellite NDVI scores detect early watershed vegetation stress.',
  'Give 4 high-impact steps a college hostel can take to raise waste diversion above 75%.',
  'Paani (water) ka pH 7.3 aur DO 7.7 mg/L ka kya matlab hai? Hinglish mein samjhao.',
];

const WELCOME_MSG: ChatMsg = {
  id: 'welcome',
  role: 'assistant',
  text: 'Ask any environmental science or sustainability question in English, Hindi, or Hinglish—AQI readings, satellite NDVI, water quality (pH/DO/TDS), waste sorting, or climate action. I also remember your follow-up questions.',
};

function renderFormattedMessage(text: string): React.ReactNode {
  const lines = text.split('\n');
  const formatInline = (line: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={idx} className="font-semibold text-[#0f2419]">
          {part.slice(2, -2)}
        </strong>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  return (
    <div className="space-y-1.5">
      {lines.map((raw, i) => {
        const trimmed = raw.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        const bulletMatch = trimmed.match(/^(?:\*|-|•)\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-[#15803d] font-bold mt-0.5 leading-snug">•</span>
              <p className="flex-1 leading-relaxed">{formatInline(bulletMatch[1])}</p>
            </div>
          );
        }
        return (
          <p key={i} className="leading-relaxed">
            {formatInline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

export const GeminiAnalystView: React.FC = () => {
  const { state, coinBalance, passedQuizCount, avgQuizScorePct } = useEcoRewards();
  const [messages, setMessages] = useState<ChatMsg[]>([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  const sendPrompt = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;

    const historySnapshot = messages
      .filter((m) => m.id !== 'welcome' && (m.role === 'user' || m.role === 'assistant'))
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const context = `Student: ${state.profile.name} (${state.profile.college}, ${state.profile.city}, ${state.profile.state}). EcoRewards progress: ${coinBalance} demo coins, ${passedQuizCount} quizzes passed (${avgQuizScorePct}% avg), ${state.garbageScans.length} garbage scans logged. Sample EcoVision dashboard readings: Pune AQI 74 (PM2.5 23.4 µg/m³), Bengaluru AQI 48, New Delhi AQI 168, Kochi AQI 38. Western Ghats mean NDVI 0.74 (+0.04 YoY). Basin pH 7.3, DO 7.7 mg/L, Turbidity 2.0 NTU, TDS 212 ppm. Campus waste diversion 82%.`;

      const res = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: clean, context, history: historySnapshot }),
      });

      const rawText = await res.text();
      let data: { reply?: string; error?: string } = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        data = { error: rawText || 'Unexpected non-JSON response from server.' };
      }

      if (!res.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'error',
            text: data.error || 'Gemini API request failed. Please try again.',
            retryPrompt: clean,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: data.reply as string },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: 'Network error reaching /api/gemini/analyze. Check your connection and retry.',
          retryPrompt: clean,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0369a1]">
            EcoVision AI · Server-Side Gemini Environmental Analyst
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
            Gemini Environmental Analyst
          </h1>
        </div>
        {messages.length > 1 && (
          <button
            type="button"
            disabled={loading}
            onClick={() => setMessages([WELCOME_MSG])}
            className="px-3.5 py-1.5 text-xs font-medium text-[#465e51] hover:text-[#0f2419] bg-white border border-[#dbe6de] rounded-xl inline-flex items-center gap-1.5 self-start sm:self-auto disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Chat</span>
          </button>
        )}
      </div>

      <div className="bg-white border border-[#dbe6de] rounded-2xl flex flex-col min-h-[540px] overflow-hidden shadow-xs">
        <div className="p-4 border-b border-[#edf4ef] bg-[#f8fbf9] flex flex-wrap gap-2">
          {PRESET_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => sendPrompt(p)}
              disabled={loading}
              className="text-left text-xs px-3 py-1.5 rounded-lg bg-white hover:bg-[#e6f4ea] border border-[#dbe6de] hover:border-[#15803d]/40 text-[#0f2419] transition-colors disabled:opacity-50"
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[440px]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-2xl rounded-2xl px-4 py-3 text-sm ${
                  m.role === 'user'
                    ? 'bg-gradient-to-r from-[#15803d] to-[#0284c7] text-white whitespace-pre-wrap leading-relaxed'
                    : m.role === 'error'
                      ? 'bg-red-50 border border-red-200 text-red-800 space-y-2'
                      : 'bg-[#f6faf7] border border-[#dbe6de] text-[#0f2419]'
                }`}
              >
                {m.role === 'assistant' ? renderFormattedMessage(m.text) : <p>{m.text}</p>}
                {m.role === 'error' && m.retryPrompt && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => sendPrompt(m.retryPrompt as string)}
                    className="px-3 py-1 text-xs font-semibold text-red-800 bg-white border border-red-200 hover:bg-red-100 rounded-lg inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#0369a1] bg-[#f0f9ff] border border-[#bae6fd] rounded-xl px-3.5 py-2 w-fit">
              <Loader2 className="w-4 h-4 animate-spin text-[#0284c7]" />
              <span>Analyzing environmental data with Gemini...</span>
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="p-4 border-t border-[#edf4ef] bg-white flex gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask in English, Hindi, or Hinglish about AQI, water, NDVI, waste..."
            className="flex-1 px-3.5 py-2.5 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0284c7]/25 focus:border-[#0284c7]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#15803d] to-[#0284c7] hover:opacity-95 disabled:opacity-50 rounded-xl transition-opacity flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
