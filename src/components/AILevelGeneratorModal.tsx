import React, { useState } from 'react';
import { LevelConfig, WeatherType } from '../types/game';
import { generateAIAssistedLevel, AIGeneratorOptions } from '../game/levels';
import { Bot, ArrowLeft, Play, ShieldAlert, Mountain, CloudLightning, Gauge, Shuffle } from 'lucide-react';

interface AILevelGeneratorModalProps {
  onLaunchLevel: (level: LevelConfig) => void;
  onBack: () => void;
}

export const AILevelGeneratorModal: React.FC<AILevelGeneratorModalProps> = ({ onLaunchLevel, onBack }) => {
  const [archetype, setArchetype] = useState<AIGeneratorOptions['archetype']>('chokepoint');
  const [elevationProfile, setElevationProfile] = useState<AIGeneratorOptions['elevationProfile']>('tiered');
  const [weather, setWeather] = useState<WeatherType>('clear');
  const [aiPersonality, setAiPersonality] = useState<AIGeneratorOptions['aiPersonality']>('balanced');
  const [difficulty] = useState<AIGeneratorOptions['difficulty']>('hard');
  const [generatedPreview, setGeneratedPreview] = useState<LevelConfig>(() =>
    generateAIAssistedLevel({
      archetype: 'chokepoint',
      elevationProfile: 'tiered',
      weather: 'clear',
      aiPersonality: 'balanced',
      difficulty: 'hard',
    })
  );

  const handleRegenerate = () => {
    const next = generateAIAssistedLevel({
      archetype,
      elevationProfile,
      weather,
      aiPersonality,
      difficulty,
    });
    setGeneratedPreview(next);
  };

  const handleLaunch = () => {
    onLaunchLevel(generatedPreview);
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-slate-950/95 backdrop-blur-lg p-3 sm:p-6 overflow-y-auto text-slate-100 tactical-grid">
      <div className="w-full max-w-4xl flex flex-col h-full my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 transition-all active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>BACK</span>
          </button>

          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <Bot className="w-5 h-5 text-cyan-400 animate-pulse" />
              <h2 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-wider text-cyan-400">
                AI LEVEL GENERATOR
              </h2>
            </div>
            <span className="text-xs text-slate-400">PROCEDURAL TACTICAL MATRIX COMPILER</span>
          </div>

          <button
            onClick={handleRegenerate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-500/50 text-xs font-bold text-cyan-300 transition-all active:scale-95 shadow-md"
            title="Randomize Matrix"
          >
            <Shuffle className="w-4 h-4" />
            <span>REROLL</span>
          </button>
        </div>

        {/* Generator Controls & Live AI Preview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4 flex-1 overflow-y-auto">
          {/* Left Column: AI Parameters */}
          <div className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            {/* Archetype */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
                <span>Battlefield Archetype</span>
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'tournament', name: 'Tournament Grid', sub: 'Balanced symmetrical' },
                    { id: 'chokepoint', name: 'Valley Chokepoint', sub: 'High defense pass' },
                    { id: 'king_of_hill', name: 'King of the Hill', sub: 'Contested peak summit' },
                    { id: 'archipelago', name: 'Archipelago Web', sub: 'Multi-node supply chains' },
                  ] as const
                ).map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setArchetype(opt.id);
                      setGeneratedPreview(
                        generateAIAssistedLevel({
                          archetype: opt.id,
                          elevationProfile,
                          weather,
                          aiPersonality,
                          difficulty,
                        })
                      );
                    }}
                    className={`p-2 rounded-xl border text-left transition-all ${
                      archetype === opt.id
                        ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-xs font-bold font-heading">{opt.name}</div>
                    <div className="text-[10px] opacity-75">{opt.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* High Ground Elevation Distribution */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Mountain className="w-3.5 h-3.5 text-amber-400" />
                <span>Elevation & High Ground</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'flat', name: 'Plain Fields', sub: 'Lowland' },
                    { id: 'tiered', name: 'Tiered Ridges', sub: 'High Ground' },
                    { id: 'peaks', name: 'Twin Peaks', sub: 'Cliffs' },
                  ] as const
                ).map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setElevationProfile(opt.id);
                      setGeneratedPreview(
                        generateAIAssistedLevel({
                          archetype,
                          elevationProfile: opt.id,
                          weather,
                          aiPersonality,
                          difficulty,
                        })
                      );
                    }}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      elevationProfile === opt.id
                        ? 'bg-amber-950/80 border-amber-400 text-amber-300 shadow-md shadow-amber-500/20'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-xs font-bold font-heading">{opt.name}</div>
                    <div className="text-[10px] opacity-75">{opt.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Weather Conditions */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <CloudLightning className="w-3.5 h-3.5 text-sky-400" />
                <span>Atmospheric Weather</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'clear', name: 'Clear Sun', icon: '☀️' },
                    { id: 'rain_storm', name: 'Thunderstorm', icon: '⛈️' },
                    { id: 'solar_flare', name: 'Solar Flare', icon: '🔥' },
                    { id: 'blizzard', name: 'Blizzard', icon: '❄️' },
                    { id: 'sandstorm', name: 'Sandstorm', icon: '🌪️' },
                  ] as const
                ).map(w => (
                  <button
                    key={w.id}
                    onClick={() => {
                      setWeather(w.id);
                      setGeneratedPreview(
                        generateAIAssistedLevel({
                          archetype,
                          elevationProfile,
                          weather: w.id,
                          aiPersonality,
                          difficulty,
                        })
                      );
                    }}
                    className={`p-1.5 rounded-xl border text-center transition-all ${
                      weather === w.id
                        ? 'bg-sky-950/80 border-sky-400 text-sky-300 shadow-md shadow-sky-500/20'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-sm mr-1">{w.icon}</span>
                    <span className="text-xs font-bold">{w.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* AI Aggression & Tactical Personality */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-rose-400" />
                <span>AI Aggression Directive</span>
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'rush', name: 'Blitz Rush', sub: 'Aggressive' },
                    { id: 'turtle', name: 'Fortress Turtle', sub: 'Defensive' },
                    { id: 'balanced', name: 'Adaptive Hegemon', sub: 'Strategic' },
                  ] as const
                ).map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setAiPersonality(opt.id);
                      setGeneratedPreview(
                        generateAIAssistedLevel({
                          archetype,
                          elevationProfile,
                          weather,
                          aiPersonality: opt.id,
                          difficulty,
                        })
                      );
                    }}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      aiPersonality === opt.id
                        ? 'bg-rose-950/80 border-rose-400 text-rose-300 shadow-md shadow-rose-500/20'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-xs font-bold font-heading">{opt.name}</div>
                    <div className="text-[10px] opacity-75">{opt.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: AI Analysis & Live Radar Preview */}
          <div className="flex flex-col justify-between p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex flex-col">
                  <span className="text-xs font-mono font-bold text-cyan-400">AI GENERATED PROFILE</span>
                  <h3 className="font-heading text-2xl font-bold uppercase text-white tracking-wide">
                    {generatedPreview.name}
                  </h3>
                </div>
                <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                  {difficulty}
                </span>
              </div>

              {/* 2D Schematic Radar Map Preview */}
              <div className="relative w-full h-44 rounded-xl bg-slate-950 border border-slate-800/80 overflow-hidden flex items-center justify-center">
                {/* Grid Overlay */}
                <div className="absolute inset-0 tactical-grid opacity-30" />
                {/* Node dots */}
                {generatedPreview.towers.map(t => {
                  const color =
                    t.owner === 'player'
                      ? '#00f0ff'
                      : t.owner === 'enemy'
                      ? '#ff2a5f'
                      : t.owner === 'enemy2'
                      ? '#b026ff'
                      : t.owner === 'enemy3'
                      ? '#ffaa00'
                      : '#64748b';

                  const elevRing =
                    t.elevation === 2 ? 'ring-2 ring-purple-400' : t.elevation === 1 ? 'ring-2 ring-sky-400' : '';

                  return (
                    <div
                      key={t.id}
                      style={{
                        left: `${t.x * 100}%`,
                        top: `${t.y * 100}%`,
                        backgroundColor: color,
                        boxShadow: `0 0 8px ${color}`,
                      }}
                      className={`absolute w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80 ${elevRing}`}
                      title={`${t.type} (${t.owner}) - Elev: ${t.elevation || 0}`}
                    />
                  );
                })}
                <div className="absolute bottom-1.5 left-2 text-[9px] font-mono text-slate-400">
                  {generatedPreview.towers.length} TOWERS • ELEVATION MATRIX
                </div>
              </div>

              {/* AI Strategic Intelligence Advisory */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-cyan-500/30 flex flex-col gap-1">
                <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase flex items-center gap-1">
                  <Bot className="w-3.5 h-3.5" />
                  Tactical Advisor Note
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">{generatedPreview.description}</p>
                <div className="text-[11px] text-amber-300 font-mono mt-0.5">
                  Hint: {generatedPreview.mechanicHint}
                </div>
              </div>
            </div>

            {/* Launch Action */}
            <button
              onClick={handleLaunch}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-heading text-xl font-bold uppercase tracking-wider shadow-lg shadow-cyan-500/25 active:scale-95 transition-all mt-4"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>DEPLOY TO THIS SECTOR</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
