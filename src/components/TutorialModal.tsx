import React, { useState } from 'react';
import {
  ArrowLeft,
  MousePointer,
  Sparkles,
  Keyboard,
  Users,
  Mountain,
  Share2,
  CloudLightning,
} from 'lucide-react';

interface TutorialModalProps {
  onBack: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'basics' | 'synergy' | 'specialization' | 'supply' | 'controls'>('basics');

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-slate-950/95 backdrop-blur-lg p-3 sm:p-6 overflow-y-auto text-slate-100 tactical-grid">
      <div className="w-full max-w-4xl flex flex-col h-full my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 transition-all active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>BACK</span>
          </button>
          <div className="text-center">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-wider text-cyan-400">
              TACTICAL FIELD MANUAL
            </h2>
            <span className="text-xs text-slate-400">COMMAND DIRECTIVE • SPECIALIZATIONS • UNIT COUNTERS</span>
          </div>
          <div className="w-16" />
        </div>

        {/* Tab Selector */}
        <div className="flex items-center justify-center gap-1.5 my-3 p-1 rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
          {[
            { id: 'basics', label: 'Basics & Capture', icon: MousePointer },
            { id: 'synergy', label: 'Unit Synergy & Counters', icon: Users },
            { id: 'specialization', label: 'Specialization & High Ground', icon: Mountain },
            { id: 'supply', label: 'Supply Lines & Weather', icon: Share2 },
            { id: 'controls', label: 'Powers & Shortcuts', icon: Keyboard },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          {activeTab === 'basics' && (
            <div className="flex flex-col gap-4 text-sm text-slate-300">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 font-heading text-2xl font-bold">01</div>
                <div>
                  <h4 className="font-bold text-white text-base">Marching & Capturing</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Click and drag from your Cyan tower to any Neutral or Hostile outpost to march troops.
                    Releasing over an enemy node orders your squad to assault it. When defending troops hit 0, the next unit claims the node!
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 font-heading text-2xl font-bold">02</div>
                <div>
                  <h4 className="font-bold text-white text-base">Multi-Tower Sweep Routing</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Drag across multiple friendly towers on your way to the target. All traversed towers will join the coordinated assault simultaneously!
                    You can also draw a selection box over multiple towers or press <span className="text-cyan-400 font-mono">[A]</span> to select all.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 font-heading text-2xl font-bold">03</div>
                <div>
                  <h4 className="font-bold text-white text-base">Reinforcing Allied Outposts</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Drag from one of your bases to another friendly base to transfer troops and defend endangered garrisons against incoming enemy strikes.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'synergy' && (
            <div className="flex flex-col gap-3">
              <div className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-xs text-cyan-200">
                <span className="font-bold">Rock-Paper-Scissors Tactical Matrix: </span>
                <span>
                  Units deal <strong className="text-emerald-400">1.85x Damage</strong> to their counter target and only{' '}
                  <strong className="text-rose-400">0.55x Damage</strong> to their counter threat during mid-field clashes and garrison sieges.
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-sky-500/40 flex flex-col justify-between">
                  <div>
                    <h4 className="font-heading text-xl font-bold text-sky-400">RANGER INFANTRY</h4>
                    <p className="text-xs text-slate-300 mt-1">High-volume agile ground troops armed with anti-air tracking missiles.</p>
                    <div className="mt-3 font-mono text-xs flex flex-col gap-1">
                      <span className="text-emerald-400">✓ Strong vs: AIR PHANTOMS (1.85x)</span>
                      <span className="text-rose-400">✗ Weak vs: ARMORED MECHS (0.55x)</span>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-800 mt-2 font-mono">
                    Produced by: Standard & Infantry Barracks
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-amber-500/40 flex flex-col justify-between">
                  <div>
                    <h4 className="font-heading text-xl font-bold text-amber-400">SIEGE TITAN MECH</h4>
                    <p className="text-xs text-slate-300 mt-1">Heavy armored ground tanks with 2.2x health and crushing siege impact.</p>
                    <div className="mt-3 font-mono text-xs flex flex-col gap-1">
                      <span className="text-emerald-400">✓ Strong vs: INFANTRY (1.85x)</span>
                      <span className="text-rose-400">✗ Weak vs: AIR PHANTOMS (0.55x)</span>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-800 mt-2 font-mono">
                    Produced by: Armored Mech Garages
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-purple-500/40 flex flex-col justify-between">
                  <div>
                    <h4 className="font-heading text-xl font-bold text-purple-400">PHANTOM STRIKER</h4>
                    <p className="text-xs text-slate-300 mt-1">Flying drones hovering over terrain with high-altitude plasma bombs.</p>
                    <div className="mt-3 font-mono text-xs flex flex-col gap-1">
                      <span className="text-emerald-400">✓ Strong vs: ARMORED MECHS (1.85x)</span>
                      <span className="text-rose-400">✗ Weak vs: INFANTRY (0.55x)</span>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-800 mt-2 font-mono">
                    Produced by: Drone Airfields
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'specialization' && (
            <div className="flex flex-col gap-4 text-xs text-slate-300">
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <h4 className="font-bold text-amber-400 text-sm flex items-center gap-1.5 mb-1">
                  <Mountain className="w-4 h-4 text-amber-400" />
                  <span>High Ground Advantage (Elevation Tiers)</span>
                </h4>
                <p className="leading-relaxed">
                  Towers situated on elevated terrain cliffs and summit peaks gain massive tactical supremacy:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 font-mono text-[11px]">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 text-sky-300">
                    <strong>▲ Plateau High Ground:</strong> +35% Attack Range, +25% Defense Armor against lowland attackers.
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 text-purple-300">
                    <strong>▲▲ Summit Peak:</strong> +70% Attack Range, +50% Defense Armor against lowland attackers.
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <h4 className="font-bold text-cyan-400 text-sm flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>Tower Specialization Lab (Level 2+)</span>
                </h4>
                <p className="leading-relaxed mb-2">
                  When any structure reaches Level 2 or higher, press <strong className="text-white font-mono">[S]</strong> or click the specialization badge to commission:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-cyan-300">Attack Spires</span>
                    <p className="text-[10px] text-slate-400 mt-0.5">Gatling (rapid fire), Railgun Sniper (extreme range), Mortar (area splash).</p>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-amber-300">Advanced Garages</span>
                    <p className="text-[10px] text-slate-400 mt-0.5">Infantry Outposts, Armored Mech Garages, Drone Airfields.</p>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-emerald-300">Support Relays</span>
                    <p className="text-[10px] text-slate-400 mt-0.5">Aegis Shield Hubs (+80% def), Supply Relays (+50% speed), Radar Arrays.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'supply' && (
            <div className="flex flex-col gap-3 text-xs text-slate-300">
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <h4 className="font-bold text-cyan-400 text-sm flex items-center gap-1.5 mb-1">
                  <Share2 className="w-4 h-4 text-cyan-400" />
                  <span>Supply Line Network</span>
                </h4>
                <p className="leading-relaxed">
                  Friendly towers within communication range automatically establish an energetic <strong className="text-white">Supply Line</strong> with visible glowing conduits.
                  Linked outposts receive a <strong className="text-emerald-400">+35% troop marching speed</strong> bonus and <strong className="text-emerald-400">+20% production boost</strong>.
                </p>
                <div className="p-2 rounded bg-rose-950/40 border border-rose-500/30 text-rose-300 mt-2 text-[11px]">
                  <strong>Supply Severed: </strong> If an enemy conquers a central node or blocks the corridor, forward bases are severed from supply, stripping speed bonuses until reconnected!
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <h4 className="font-bold text-sky-400 text-sm flex items-center gap-1.5 mb-1">
                  <CloudLightning className="w-4 h-4 text-sky-400" />
                  <span>Dynamic Weather Hazards</span>
                </h4>
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px] mt-1">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="text-sky-300 font-bold">⛈️ Thunderstorms:</span> -15% march speed in mud, +15% turret plasma damage.
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="text-orange-400 font-bold">🔥 Solar Flares:</span> +25% spawn speed, -20% turret targeting range.
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="text-teal-300 font-bold">❄️ Blizzards:</span> -30% march speed in snow drifts, slow turret tracking.
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800">
                    <span className="text-amber-300 font-bold">🌪️ Sandstorms:</span> Obscures vision, reducing all turret range by 30%.
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'controls' && (
            <div className="flex flex-col gap-3">
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-2">
                <span className="text-xs font-mono font-bold text-cyan-400 uppercase">ACTIVE COMMANDER POWERS:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 flex justify-between items-center">
                    <span>Airstrike</span>
                    <span className="px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 font-bold">[Q]</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 flex justify-between items-center">
                    <span>Cryo EMP</span>
                    <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 font-bold">[W]</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 flex justify-between items-center">
                    <span>Nanite Heal</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold">[E]</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 flex justify-between items-center">
                    <span>Overcharge Rally</span>
                    <span className="px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 font-bold">[R]</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-300">Specialize Selected Tower</span>
                  <span className="px-2 py-1 rounded bg-slate-800 font-mono font-bold text-cyan-400">S</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-300">Armory & Power-Up Shop</span>
                  <span className="px-2 py-1 rounded bg-slate-800 font-mono font-bold text-amber-400">B</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-300">Toggle Camera Zoom (Opt A / Opt B)</span>
                  <span className="px-2 py-1 rounded bg-slate-800 font-mono font-bold text-cyan-400">Z / Wheel</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-300">Toggle 3D View Angle (Iso / Top / Cinema)</span>
                  <span className="px-2 py-1 rounded bg-slate-800 font-mono font-bold text-cyan-400">C</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-300">Upgrade Tower</span>
                  <span className="px-2 py-1 rounded bg-slate-800 font-mono font-bold text-emerald-400">U</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-300">Select All Friendly Towers</span>
                  <span className="px-2 py-1 rounded bg-slate-800 font-mono font-bold text-cyan-400">A</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
