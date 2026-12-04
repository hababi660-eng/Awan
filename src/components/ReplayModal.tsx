import React, { useState } from 'react';
import { ReplayMatch, ReplayTickEvent } from '../types/game';
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Swords,
  ChevronRight,
} from 'lucide-react';

interface ReplayModalProps {
  replays: ReplayMatch[];
  onPlayRechallenge?: (levelId: number) => void;
  onBack: () => void;
}

export const ReplayModal: React.FC<ReplayModalProps> = ({ replays, onPlayRechallenge, onBack }) => {
  const [selectedMatch, setSelectedMatch] = useState<ReplayMatch | null>(() => replays[0] || null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [currentPlaybackTime, setCurrentPlaybackTime] = useState<number>(0);

  // Playback timer ticker
  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && selectedMatch) {
      interval = setInterval(() => {
        setCurrentPlaybackTime(prev => {
          if (prev >= selectedMatch.duration) {
            setIsPlaying(false);
            return selectedMatch.duration;
          }
          return Math.min(selectedMatch.duration, prev + 0.25 * playbackSpeed);
        });
      }, 250);
    }
    return () => clearInterval(interval);
  }, [isPlaying, selectedMatch, playbackSpeed]);

  const activeEvents = selectedMatch
    ? selectedMatch.events.filter(e => e.timestamp <= currentPlaybackTime)
    : [];

  const capturesCount = activeEvents.filter(e => e.type === 'capture').length;
  const powersCount = activeEvents.filter(e => e.type === 'power').length;
  const upgradesCount = activeEvents.filter(e => e.type === 'upgrade' || e.type === 'specialize').length;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-slate-950/95 backdrop-blur-lg p-3 sm:p-6 overflow-y-auto text-slate-100 tactical-grid">
      <div className="w-full max-w-5xl flex flex-col h-full my-auto">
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
            <h2 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-wider text-cyan-400">
              TACTICAL BATTLE ARCHIVES
            </h2>
            <span className="text-xs text-slate-400">REPLAY LOGS & STRATEGIC MATCH ANALYSIS</span>
          </div>

          <div className="text-xs font-mono text-slate-400">
            {replays.length} {replays.length === 1 ? 'RECORD' : 'RECORDS'} LOGGED
          </div>
        </div>

        {replays.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
            <Swords className="w-12 h-12 text-slate-600 mb-3" />
            <h3 className="font-heading text-2xl font-bold text-white mb-1">NO BATTLE REPLAYS RECORDED YET</h3>
            <p className="text-xs max-w-md text-slate-500">
              Complete any campaign mission or procedural skirmish to automatically record full timeline telemetry,
              troop dispatches, and key strategic turning points.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 my-4 flex-1 overflow-y-auto">
            {/* Match List Sidebar */}
            <div className="flex flex-col gap-2 p-3 rounded-2xl bg-slate-900/80 border border-slate-800 overflow-y-auto max-h-[500px]">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider px-1">
                Recent Missions
              </span>

              {replays.map(m => {
                const isSelected = selectedMatch?.id === m.id;
                const isVictory = m.result === 'victory';

                return (
                  <button
                    key={m.id}
                    onClick={() => {
                      setSelectedMatch(m);
                      setCurrentPlaybackTime(0);
                      setIsPlaying(false);
                    }}
                    className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-md shadow-cyan-500/20'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isVictory ? 'bg-emerald-400' : 'bg-rose-400'
                          }`}
                        />
                        <span className="text-xs font-bold text-white">{m.levelName}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 mt-0.5">
                        {m.date} • {m.duration.toFixed(1)}s
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-amber-400">
                        {m.score.toLocaleString()} PTS
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Replay Player & Analytics View */}
            {selectedMatch && (
              <div className="lg:col-span-2 flex flex-col justify-between gap-4 p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                {/* Header Information */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex flex-col">
                    <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                      REPLAY TELEMETRY
                    </span>
                    <h3 className="font-heading text-2xl sm:text-3xl font-bold uppercase text-white">
                      {selectedMatch.levelName}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex text-amber-400 text-sm">
                      {Array.from({ length: selectedMatch.stars }).map((_, i) => (
                        <span key={i}>★</span>
                      ))}
                    </div>
                    {onPlayRechallenge && (
                      <button
                        onClick={() => onPlayRechallenge(selectedMatch.levelId)}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold font-mono transition-all"
                      >
                        Rematch
                      </button>
                    )}
                  </div>
                </div>

                {/* Timeline Metrics Bar */}
                <div className="grid grid-cols-4 gap-2 p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-center font-mono text-xs">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Elapsed</span>
                    <span className="font-bold text-white">{currentPlaybackTime.toFixed(1)}s / {selectedMatch.duration.toFixed(1)}s</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Bases Captured</span>
                    <span className="font-bold text-emerald-400">{capturesCount}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Powers Used</span>
                    <span className="font-bold text-cyan-400">{powersCount}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Tech Upgrades</span>
                    <span className="font-bold text-amber-400">{upgradesCount}</span>
                  </div>
                </div>

                {/* Replay Scrubbing Slider */}
                <div className="flex flex-col gap-1.5">
                  <input
                    type="range"
                    min="0"
                    max={selectedMatch.duration}
                    step="0.1"
                    value={currentPlaybackTime}
                    onChange={e => {
                      setCurrentPlaybackTime(parseFloat(e.target.value));
                      setIsPlaying(false);
                    }}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>0.0s (Deploy)</span>
                    <span>Midpoint</span>
                    <span>{selectedMatch.duration.toFixed(1)}s ({selectedMatch.result.toUpperCase()})</span>
                  </div>
                </div>

                {/* Playback Controls Strip */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="p-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors"
                    >
                      {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                    </button>

                    <button
                      onClick={() => {
                        setCurrentPlaybackTime(0);
                        setIsPlaying(false);
                      }}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      title="Reset to Start"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Speed toggles */}
                  <div className="flex items-center gap-1 font-mono text-xs font-bold">
                    {[0.5, 1, 2, 4].map(spd => (
                      <button
                        key={spd}
                        onClick={() => setPlaybackSpeed(spd)}
                        className={`px-2 py-1 rounded-lg border transition-all ${
                          playbackSpeed === spd
                            ? 'bg-cyan-950 border-cyan-400 text-cyan-300'
                            : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-white'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Event Log Ticker */}
                <div className="flex-1 overflow-y-auto max-h-40 p-3 rounded-xl bg-slate-950/90 border border-slate-800/80 text-xs font-mono flex flex-col gap-1.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    TELEMETRY EVENT STREAM:
                  </span>
                  {activeEvents.length === 0 ? (
                    <span className="text-slate-600 text-xs">Press Play or scrub timeline to view combat event telemetry...</span>
                  ) : (
                    activeEvents.slice(-6).map((ev: ReplayTickEvent, i) => (
                      <div key={i} className="flex items-center gap-2 text-slate-300">
                        <span className="text-slate-500">[{ev.timestamp}s]</span>
                        {ev.type === 'dispatch' && (
                          <span className="text-cyan-300">
                            → March Order: {ev.data.count} {ev.data.unitClass || 'units'} sent from {ev.data.sourceId} to {ev.data.targetId}
                          </span>
                        )}
                        {ev.type === 'capture' && (
                          <span className="text-emerald-400 font-bold">
                            ★ Base Captured: Node {ev.data.towerId} claimed by {ev.data.newOwner}!
                          </span>
                        )}
                        {ev.type === 'upgrade' && (
                          <span className="text-amber-300">
                            ▲ Node Upgraded: Base {ev.data.towerId} promoted to Level {ev.data.newLevel}
                          </span>
                        )}
                        {ev.type === 'specialize' && (
                          <span className="text-purple-400 font-bold">
                            ✦ Tower Specialized: {ev.data.specialization.toUpperCase()} commissioned on {ev.data.towerId}
                          </span>
                        )}
                        {ev.type === 'power' && (
                          <span className="text-rose-400 font-bold">
                            ⚡ Commander Power: {ev.data.powerType.toUpperCase()} deployed across battlefield!
                          </span>
                        )}
                        {ev.type === 'weather' && (
                          <span className="text-sky-300">
                            ☁ Weather Shift: {ev.data.weather.toUpperCase()} environmental conditions active
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
