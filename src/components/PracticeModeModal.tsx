import React, { useState } from 'react';
import { Tower, Faction, TowerSpecialization, ElevationLevel, UnitClass, WeatherType } from '../types/game';
import { SPECIALIZATION_CONFIGS, ELEVATION_CONFIGS, WEATHER_CONFIGS, UNIT_CLASS_CONFIGS, UNIT_SYNERGY_MATRIX } from '../game/constants';
import {
  X,
  Swords,
  Mountain,
  CloudLightning,
  Send,
  Zap,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';

interface PracticeModeModalProps {
  towers: Tower[];
  currentWeather: WeatherType;
  onSetTowerOwner: (towerId: string, owner: Faction) => void;
  onSetTowerElevation: (towerId: string, elevation: ElevationLevel) => void;
  onSetTowerSpecialization: (towerId: string, spec: TowerSpecialization) => void;
  onSetWeather: (weather: WeatherType) => void;
  onSpawnWave: (sourceId: string, targetId: string, unitClass: UnitClass, count: number, faction: Faction) => void;
  onResetArena: () => void;
  onClose: () => void;
}

export const PracticeModeModal: React.FC<PracticeModeModalProps> = ({
  towers,
  currentWeather,
  onSetTowerOwner,
  onSetTowerElevation,
  onSetTowerSpecialization,
  onSetWeather,
  onSpawnWave,
  onResetArena,
  onClose,
}) => {
  const [selectedTowerId, setSelectedTowerId] = useState<string>(towers[0]?.id || 't1');
  const [sourceTowerId, setSourceTowerId] = useState<string>(towers[0]?.id || 't1');
  const [targetTowerId, setTargetTowerId] = useState<string>(towers[1]?.id || 't2');
  const [testUnitClass, setTestUnitClass] = useState<UnitClass>('infantry');
  const [testWaveCount, setTestWaveCount] = useState<number>(15);
  const [testFaction, setTestFaction] = useState<Faction>('player');
  const [activeTab, setActiveTab] = useState<'towers' | 'counters' | 'weather'>('counters');

  const activeTower = towers.find(t => t.id === selectedTowerId) || towers[0];

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto animate-in fade-in zoom-in-95 duration-200 text-slate-100"
    >
      <div className="relative w-full max-w-4xl my-auto max-h-[92vh] rounded-2xl bg-slate-900 border border-slate-700/80 p-4 sm:p-6 shadow-2xl flex flex-col gap-3.5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-950 border border-cyan-500/40 text-cyan-400">
              <Swords className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white">
                TACTICAL PRACTICE & TESTING LAB
              </h2>
              <span className="text-[10px] sm:text-xs font-mono text-cyan-400">
                SANDBOX SIMULATION • UNIT COUNTERS • SPECIALIZATION LAB
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onResetArena}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
              title="Reset Sandbox"
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
              <span>Reset</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950/70 border border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab('counters')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
              activeTab === 'counters'
                ? 'bg-cyan-500 text-slate-950 font-extrabold shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Unit Counter Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab('towers')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
              activeTab === 'towers'
                ? 'bg-amber-500 text-slate-950 font-extrabold shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Tower Specialization Lab</span>
          </button>

          <button
            onClick={() => setActiveTab('weather')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
              activeTab === 'weather'
                ? 'bg-sky-500 text-slate-950 font-extrabold shadow-md shadow-sky-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <CloudLightning className="w-3.5 h-3.5" />
            <span>Atmospheric Weather</span>
          </button>
        </div>

        {/* TAB 1: Rock-Paper-Scissors Unit Counters & Live Test Wave Spawner */}
        {activeTab === 'counters' && (
          <div className="flex flex-col gap-4">
            {/* Rock-Paper-Scissors Triangle Graphic */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(['infantry', 'armored', 'air'] as UnitClass[]).map(uClass => {
                const cfg = UNIT_CLASS_CONFIGS[uClass];
                const counters = UNIT_SYNERGY_MATRIX[uClass];

                return (
                  <div
                    key={uClass}
                    className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                        <span className="font-heading text-xl font-bold uppercase text-white" style={{ color: cfg.color }}>
                          {cfg.name}
                        </span>
                        <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                          Class: {uClass}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-2 leading-relaxed">{cfg.role}</p>

                      <div className="flex flex-col gap-1 mt-3 font-mono text-[11px]">
                        <div className="flex justify-between text-emerald-400">
                          <span>Advantage:</span>
                          <span className="font-bold">{cfg.advantageOver}</span>
                        </div>
                        <div className="flex justify-between text-rose-400">
                          <span>Disadvantage:</span>
                          <span className="font-bold">{cfg.disadvantageAgainst}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 mt-3 flex justify-between text-[10px] font-mono text-slate-400">
                      <span>vs Inf: {counters.infantry}x</span>
                      <span>vs Arm: {counters.armored}x</span>
                      <span>vs Air: {counters.air}x</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Test Wave Spawner Controller */}
            <div className="p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/30 flex flex-col gap-3">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5" />
                <span>Simulate Troop Clash Between Nodes</span>
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div>
                  <label className="text-[10px] font-mono text-slate-400 uppercase">From Node:</label>
                  <select
                    value={sourceTowerId}
                    onChange={e => setSourceTowerId(e.target.value)}
                    className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                  >
                    {towers.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.id} ({t.owner} • {t.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-400 uppercase">Target Node:</label>
                  <select
                    value={targetTowerId}
                    onChange={e => setTargetTowerId(e.target.value)}
                    className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                  >
                    {towers.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.id} ({t.owner} • {t.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-400 uppercase">Unit Type:</label>
                  <select
                    value={testUnitClass}
                    onChange={e => setTestUnitClass(e.target.value as UnitClass)}
                    className="w-full mt-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                  >
                    <option value="infantry">Infantry (Anti-Air)</option>
                    <option value="armored">Armored Mech (Anti-Inf)</option>
                    <option value="air">Air Phantom (Anti-Armor)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-400 uppercase">Faction & Count:</label>
                  <div className="flex gap-1.5 mt-1">
                    <select
                      value={testFaction}
                      onChange={e => setTestFaction(e.target.value as Faction)}
                      className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold text-xs"
                    >
                      <option value="player">Player</option>
                      <option value="enemy">Crimson</option>
                      <option value="enemy2">Void</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={testWaveCount}
                      onChange={e => setTestWaveCount(parseInt(e.target.value) || 10)}
                      className="w-16 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold text-xs text-center"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  onSpawnWave(sourceTowerId, targetTowerId, testUnitClass, testWaveCount, testFaction);
                  onClose();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-heading text-lg font-bold uppercase tracking-wider shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
              >
                Launch Test Wave & Watch Clash In 3D
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: Tower Specialization & Elevation Inspector */}
        {activeTab === 'towers' && (
          <div className="flex flex-col gap-4">
            {/* Tower Selection Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase mr-1">Select Base:</span>
              {towers.map(t => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTowerId(t.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold whitespace-nowrap transition-all ${
                    selectedTowerId === t.id
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {t.id} ({t.owner})
                </button>
              ))}
            </div>

            {/* Selected Tower Editor */}
            {activeTower && (
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col gap-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-2xl font-bold uppercase text-white">
                      Node {activeTower.id}
                    </span>
                    <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300">
                      Level {activeTower.level} • {activeTower.type}
                    </span>
                  </div>

                  {/* Faction Ownership Switcher */}
                  <div className="flex items-center gap-1">
                    {(['player', 'enemy', 'enemy2', 'neutral'] as Faction[]).map(fac => (
                      <button
                        key={fac}
                        onClick={() => onSetTowerOwner(activeTower.id, fac)}
                        className={`px-2 py-1 rounded text-[10px] font-bold uppercase border transition-all ${
                          activeTower.owner === fac
                            ? 'bg-slate-100 text-slate-950 border-white'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                        }`}
                      >
                        {fac}
                      </button>
                    ))}
                  </div>
                </div>

                {/* High Ground Elevation Level */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-mono font-bold uppercase text-slate-300 flex items-center gap-1.5">
                    <Mountain className="w-3.5 h-3.5 text-amber-400" />
                    <span>High Ground Elevation Tier</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {([0, 1, 2] as ElevationLevel[]).map(elev => {
                      const cfg = ELEVATION_CONFIGS[elev];
                      const isSelected = activeTower.elevation === elev;

                      return (
                        <button
                          key={elev}
                          onClick={() => onSetTowerElevation(activeTower.id, elev)}
                          className={`p-2 rounded-xl border text-center transition-all ${
                            isSelected
                              ? 'bg-amber-950/80 border-amber-400 text-amber-300 shadow-md shadow-amber-500/20'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                          }`}
                        >
                          <div className="text-xs font-bold font-heading">{cfg.name}</div>
                          <div className="text-[10px] opacity-75">{cfg.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Specialization Selection */}
                <div className="flex flex-col gap-1.5 mt-2">
                  <label className="text-xs font-mono font-bold uppercase text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Commission Tower Specialization</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        'none',
                        'turret_gatling',
                        'turret_sniper',
                        'turret_mortar',
                        'barracks_armored',
                        'barracks_air',
                        'support_shield',
                        'support_supply',
                        'support_radar',
                      ] as TowerSpecialization[]
                    ).map(specKey => {
                      const spec = SPECIALIZATION_CONFIGS[specKey];
                      const isSelected = activeTower.specialization === specKey;

                      return (
                        <button
                          key={specKey}
                          onClick={() => onSetTowerSpecialization(activeTower.id, specKey)}
                          className={`p-2 rounded-xl border text-left transition-all ${
                            isSelected
                              ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-md shadow-cyan-500/20'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                          }`}
                        >
                          <div className="text-xs font-bold font-heading" style={{ color: spec.color }}>
                            {spec.name}
                          </div>
                          <div className="text-[10px] opacity-75 line-clamp-1">{spec.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Dynamic Weather Conditions */}
        {activeTab === 'weather' && (
          <div className="flex flex-col gap-3">
            <span className="text-xs font-mono font-bold text-slate-400 uppercase">
              SELECT ACTIVE ENVIRONMENTAL CONDITIONS:
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {(['clear', 'rain_storm', 'solar_flare', 'blizzard', 'sandstorm'] as WeatherType[]).map(wKey => {
                const w = WEATHER_CONFIGS[wKey];
                const isActive = currentWeather === wKey;

                return (
                  <button
                    key={wKey}
                    onClick={() => onSetWeather(wKey)}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between gap-2 transition-all ${
                      isActive
                        ? 'bg-sky-950/80 border-sky-400 text-white shadow-lg shadow-sky-500/20 ring-1 ring-sky-400'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between pb-1">
                        <span className="font-heading text-xl font-bold uppercase text-white" style={{ color: w.color }}>
                          {w.name}
                        </span>
                        {isActive && (
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-900 text-sky-200">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{w.desc}</p>
                    </div>

                    <div className="flex justify-between text-[10px] font-mono pt-2 border-t border-slate-800/80 text-slate-400">
                      <span>Speed: {(w.speedMultiplier * 100).toFixed(0)}%</span>
                      <span>Spawn: {(w.spawnMultiplier * 100).toFixed(0)}%</span>
                      <span>Range: {(w.turretRangeMultiplier * 100).toFixed(0)}%</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
