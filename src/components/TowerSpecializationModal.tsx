import React from 'react';
import { Tower, TowerSpecialization } from '../types/game';
import { SPECIALIZATION_CONFIGS } from '../game/constants';
import { X, Sparkles, Crosshair, Target, Bomb, Users, Shield, Plane, ShieldCheck, Share2, Radio, Check } from 'lucide-react';

interface TowerSpecializationModalProps {
  tower: Tower;
  onSelectSpecialization: (towerId: string, spec: TowerSpecialization) => void;
  onClose: () => void;
}

const SPEC_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Crosshair,
  Target,
  Bomb,
  Users,
  Shield,
  Plane,
  ShieldCheck,
  Share2,
  Radio,
};

export const TowerSpecializationModal: React.FC<TowerSpecializationModalProps> = ({
  tower,
  onSelectSpecialization,
  onClose,
}) => {
  const categories = [
    {
      id: 'attack',
      title: 'Attack Defense Spires',
      specs: ['turret_gatling', 'turret_sniper', 'turret_mortar'] as TowerSpecialization[],
    },
    {
      id: 'barracks',
      title: 'Specialized Barracks & Garages',
      specs: ['barracks_infantry', 'barracks_armored', 'barracks_air'] as TowerSpecialization[],
    },
    {
      id: 'support',
      title: 'Support & Supply Relays',
      specs: ['support_shield', 'support_supply', 'support_radar'] as TowerSpecialization[],
    },
  ];

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2.5 sm:p-5 overflow-y-auto animate-in fade-in zoom-in-95 duration-200 text-slate-100"
    >
      <div className="relative w-full max-w-2xl my-auto max-h-[92vh] rounded-2xl bg-slate-900 border border-slate-700/80 p-4 sm:p-6 shadow-2xl flex flex-col gap-3.5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-950/70 border border-cyan-500/40 text-cyan-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold uppercase tracking-wider text-white">
                  TOWER SPECIALIZATION LAB
                </h2>
                <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                  Node {tower.id} • Level {tower.level}
                </span>
              </div>
              <span className="text-[10px] sm:text-xs font-mono text-slate-400">
                TRANSFORM STRUCTURE INTO DEDICATED OFFENSIVE, PRODUCTION, OR SUPPORT ANCHOR
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Categories Grid */}
        <div className="flex flex-col gap-4 max-h-[440px] overflow-y-auto pr-1">
          {categories.map(cat => (
            <div key={cat.id} className="flex flex-col gap-2">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
                {cat.title}
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {cat.specs.map(specKey => {
                  const spec = SPECIALIZATION_CONFIGS[specKey];
                  const Icon = SPEC_ICONS[spec.icon] || Sparkles;
                  const isCurrent = tower.specialization === specKey;
                  const canAfford = tower.units >= spec.cost;
                  const meetsLevel = tower.level >= spec.requiredLevel;

                  return (
                    <div
                      key={specKey}
                      className={`flex flex-col justify-between p-3 rounded-xl border transition-all ${
                        isCurrent
                          ? 'bg-cyan-950/70 border-cyan-400 shadow-md shadow-cyan-500/20'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                          <div className="flex items-center gap-1.5">
                            <span style={{ color: spec.color }}>
                              <Icon className="w-4 h-4" />
                            </span>
                            <span className="text-xs font-bold font-heading text-white">{spec.name}</span>
                          </div>
                          {isCurrent && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                              ACTIVE
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-300 mt-2 leading-snug">{spec.desc}</p>
                      </div>

                      <div className="pt-3 border-t border-slate-800/80 mt-2.5 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-amber-300 font-bold">
                          Cost: {spec.cost} units
                        </span>

                        {isCurrent ? (
                          <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-bold">
                            <Check className="w-3.5 h-3.5" />
                            <span>Commissioned</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              onSelectSpecialization(tower.id, specKey);
                              onClose();
                            }}
                            disabled={!canAfford || !meetsLevel}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                              canAfford && meetsLevel
                                ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 active:scale-95'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed text-[10px]'
                            }`}
                          >
                            {!meetsLevel ? `Lvl ${spec.requiredLevel}+` : !canAfford ? 'Need Units' : 'Specialize'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
