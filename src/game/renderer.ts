import { GameEngine } from './engine';
import { Tower } from '../types/game';
import { FACTIONS, TOWER_CONFIGS } from './constants';

export interface DragState {
  isDragging: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  sourceTowerIds: string[];
  hoveredTowerId: string | null;
  isBoxSelect: boolean;
}

export class GameRenderer {
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;
  private animTime: number = 0;

  constructor(ctx: CanvasRenderingContext2D, width: number, height: number) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
  }

  public setDimensions(w: number, h: number) {
    this.width = w;
    this.height = h;
  }

  public render(engine: GameEngine, dragState: DragState, dispatchPercent: number) {
    const ctx = this.ctx;
    this.animTime += 0.016;

    ctx.save();
    // Screen shake offset
    ctx.translate(engine.shakeOffset.x, engine.shakeOffset.y);

    // 1. Render Background & Grid
    this.renderBackground(ctx);

    // 2. Render Tower Connection Web / Routes
    this.renderTowerConnections(ctx, engine.towers);

    // 3. Render Turret Ranges for Selected Towers
    this.renderTurretRanges(ctx, engine.towers);

    // 4. Render Active Drag Target Line or Box Select
    this.renderDragInteractions(ctx, engine, dragState, dispatchPercent);

    // 5. Render Projectiles
    this.renderProjectiles(ctx, engine);

    // 6. Render Marching Units
    this.renderUnits(ctx, engine);

    // 7. Render Towers
    this.renderTowers(ctx, engine.towers);

    // 8. Render Particles & Shockwaves
    this.renderParticles(ctx, engine);

    // 9. Render Floating Combat Text
    this.renderFloatingTexts(ctx, engine);

    ctx.restore();
  }

  private renderBackground(ctx: CanvasRenderingContext2D) {
    // Dark sci-fi gradient background
    const bgGrad = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      100,
      this.width / 2,
      this.height / 2,
      Math.max(this.width, this.height) * 0.8
    );
    bgGrad.addColorStop(0, '#0c1322');
    bgGrad.addColorStop(1, '#050810');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle tactical grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 1;
    const gridSize = 40;

    ctx.beginPath();
    for (let x = 0; x <= this.width; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = 0; y <= this.height; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();

    // Subtle corner tactical brackets
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
    ctx.lineWidth = 2;
    const bracketSize = 24;
    const margin = 16;

    // Top-left
    ctx.beginPath();
    ctx.moveTo(margin, margin + bracketSize);
    ctx.lineTo(margin, margin);
    ctx.lineTo(margin + bracketSize, margin);
    ctx.stroke();

    // Bottom-right
    ctx.beginPath();
    ctx.moveTo(this.width - margin - bracketSize, this.height - margin);
    ctx.lineTo(this.width - margin, this.height - margin);
    ctx.lineTo(this.width - margin, this.height - margin - bracketSize);
    ctx.stroke();
  }

  private renderTowerConnections(ctx: CanvasRenderingContext2D, towers: Tower[]) {
    // Draw subtle connective conduits between towers within reach
    ctx.lineWidth = 1.5;
    for (let i = 0; i < towers.length; i++) {
      for (let j = i + 1; j < towers.length; j++) {
        const t1 = towers[i];
        const t2 = towers[j];
        const dist = Math.hypot(t1.x - t2.x, t1.y - t2.y);

        if (dist < 260) {
          ctx.beginPath();
          ctx.moveTo(t1.x, t1.y);
          ctx.lineTo(t2.x, t2.y);

          // If towers are allied, subtle team color conduit
          if (t1.owner === t2.owner && t1.owner !== 'neutral') {
            const fac = FACTIONS[t1.owner];
            ctx.strokeStyle = fac.glowColor.replace('0.6', '0.12');
            ctx.setLineDash([4, 8]);
          } else {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
            ctx.setLineDash([2, 12]);
          }
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
    }
  }

  private renderTurretRanges(ctx: CanvasRenderingContext2D, towers: Tower[]) {
    towers.forEach(t => {
      if (t.type === 'turret' && (t.selected || t.owner === 'player')) {
        const range = TOWER_CONFIGS.turret.turretRange![t.level - 1];
        ctx.beginPath();
        ctx.arc(t.x, t.y, range, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.2)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = 'rgba(0, 240, 255, 0.02)';
        ctx.fill();
      }
    });
  }

  private renderDragInteractions(ctx: CanvasRenderingContext2D, engine: GameEngine, dragState: DragState, dispatchPercent: number) {
    // 1. Box selection rectangle
    if (dragState.isDragging && dragState.isBoxSelect) {
      const minX = Math.min(dragState.startX, dragState.currentX);
      const minY = Math.min(dragState.startY, dragState.currentY);
      const boxW = Math.abs(dragState.currentX - dragState.startX);
      const boxH = Math.abs(dragState.currentY - dragState.startY);

      ctx.fillStyle = 'rgba(0, 240, 255, 0.08)';
      ctx.fillRect(minX, minY, boxW, boxH);

      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(minX, minY, boxW, boxH);
      ctx.setLineDash([]);
      return;
    }

    // 2. Drag trajectory line from active sources
    if (dragState.isDragging && dragState.sourceTowerIds.length > 0) {
      const targetTower = dragState.hoveredTowerId ? engine.towers.find(t => t.id === dragState.hoveredTowerId) : null;
      const targetX = targetTower ? targetTower.x : dragState.currentX;
      const targetY = targetTower ? targetTower.y : dragState.currentY;

      dragState.sourceTowerIds.forEach(srcId => {
        const source = engine.towers.find(t => t.id === srcId);
        if (!source) return;

        const dx = targetX - source.x;
        const dy = targetY - source.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) return;

        // Animated neon laser line
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(source.x, source.y);
        ctx.lineTo(targetX, targetY);

        // Tactical glowing line
        const lineColor = targetTower
          ? targetTower.owner === 'player'
            ? '#22c55e' // Green reinforce
            : targetTower.owner === 'neutral'
            ? '#f59e0b' // Amber neutral capture
            : '#ef4444' // Red assault
          : '#00f0ff'; // Cyan default

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 3;
        ctx.shadowColor = lineColor;
        ctx.shadowBlur = 10;
        ctx.stroke();

        // Directional chevrons traveling down the line
        const chevronSpacing = 28;
        const numChevrons = Math.floor(dist / chevronSpacing);
        const animOffset = (this.animTime * 60) % chevronSpacing;

        ctx.fillStyle = '#ffffff';
        for (let i = 1; i < numChevrons; i++) {
          const currentDist = i * chevronSpacing + animOffset;
          if (currentDist > dist - 25 || currentDist < 25) continue;

          const ratio = currentDist / dist;
          const px = source.x + dx * ratio;
          const py = source.y + dy * ratio;

          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      // Render Target Reticle if hovering over valid destination
      if (targetTower && !dragState.sourceTowerIds.includes(targetTower.id)) {
        ctx.save();
        ctx.translate(targetTower.x, targetTower.y);

        const reticleColor =
          targetTower.owner === 'player' ? '#22c55e' : targetTower.owner === 'neutral' ? '#f59e0b' : '#ef4444';

        // Rotating outer brackets
        ctx.rotate(this.animTime * 2);
        ctx.strokeStyle = reticleColor;
        ctx.lineWidth = 2.5;
        const r = targetTower.radius + 14;

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 0.4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r, Math.PI, Math.PI * 1.4);
        ctx.stroke();

        // Target badge with troop estimate
        ctx.rotate(-this.animTime * 2);
        const totalUnitsToSend = dragState.sourceTowerIds.reduce((sum, sId) => {
          const src = engine.towers.find(t => t.id === sId);
          return sum + (src ? Math.max(1, Math.floor(src.units * (dispatchPercent / 100))) : 0);
        }, 0);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.roundRect(-40, targetTower.radius + 18, 80, 22, 4);
        ctx.fill();
        ctx.strokeStyle = reticleColor;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Rajdhani, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`SEND ${totalUnitsToSend} (${dispatchPercent}%)`, 0, targetTower.radius + 29);

        ctx.restore();
      }
    }
  }

  private renderProjectiles(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    engine.projectiles.forEach(p => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 12;
      ctx.fill();

      // Tail
      ctx.beginPath();
      ctx.moveTo(p.startX, p.startY);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();
    });
  }

  private renderUnits(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    engine.units.forEach(u => {
      const fac = FACTIONS[u.owner];

      ctx.save();
      ctx.translate(u.x, u.y);
      ctx.rotate(u.angle);

      // Render unit trail
      if (u.trail.length > 1) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-u.size * 2.5, 0);
        ctx.strokeStyle = fac.primaryColor;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.4;
        ctx.stroke();
        ctx.restore();
      }

      // Main Unit Body: Sleek supersonic dart / arrow
      ctx.fillStyle = fac.primaryColor;
      ctx.shadowColor = fac.glowColor;
      ctx.shadowBlur = 8;

      ctx.beginPath();
      ctx.moveTo(u.size * 1.5, 0); // Nose
      ctx.lineTo(-u.size, -u.size * 0.9); // Left wing
      ctx.lineTo(-u.size * 0.4, 0); // Indent
      ctx.lineTo(-u.size, u.size * 0.9); // Right wing
      ctx.closePath();
      ctx.fill();

      // Cockpit / energy dot
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });
  }

  private renderTowers(ctx: CanvasRenderingContext2D, towers: Tower[]) {
    towers.forEach(t => {
      const fac = FACTIONS[t.owner];
      const scale = t.pulseScale || 1.0;
      const r = t.radius * scale;

      ctx.save();
      ctx.translate(t.x, t.y);

      // 1. Selection Aura Ring
      if (t.selected) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 14;
        ctx.stroke();

        // Pulsing selection brackets
        ctx.rotate(this.animTime * 1.5);
        ctx.setLineDash([8, 12]);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.7)';
        ctx.stroke();
        ctx.restore();
      }

      // 2. Damage Flash or Neutral Glow
      if (t.flashTimer && t.flashTimer > 0) {
        ctx.fillStyle = 'rgba(255, 60, 60, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Base Outer Ring with Team Glow
      ctx.save();
      ctx.shadowColor = fac.glowColor;
      ctx.shadowBlur = t.owner === 'neutral' ? 4 : 14;

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = '#111827';
      ctx.fill();

      ctx.strokeStyle = fac.primaryColor;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();

      // 4. Upgrade Progress Arc (if currently upgrading)
      if (t.isUpgrading) {
        ctx.save();
        ctx.beginPath();
        const startAng = -Math.PI / 2;
        const endAng = startAng + Math.PI * 2 * t.upgradeProgress;
        ctx.arc(0, 0, r + 5, startAng, endAng);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.restore();
      }

      // 5. Tower Type Decorative Structure
      this.renderTowerInterior(ctx, t, r, fac);

      // 6. Level Indicator Stars / Pips on Top Edge
      this.renderLevelPips(ctx, t, r);

      // 7. Center Garrison Number
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
      ctx.shadowBlur = 4;
      ctx.font = `bold ${Math.max(16, Math.floor(r * 0.65))}px 'Teko', Rajdhani, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.floor(t.units).toString(), 0, 1);

      // 8. Tower Type Badge (Tiny icon/label at bottom)
      ctx.font = 'bold 9px Rajdhani, sans-serif';
      ctx.fillStyle = fac.accentColor;
      const typeLabels = { barracks: 'BARRACKS', fortress: 'BASTION', turret: 'SPIRE', forge: 'FORGE' };
      ctx.fillText(typeLabels[t.type], 0, r + 13);

      ctx.restore();
    });
  }

  private renderTowerInterior(ctx: CanvasRenderingContext2D, t: Tower, r: number, fac: { primaryColor: string; accentColor: string }) {
    ctx.save();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = fac.primaryColor;

    if (t.type === 'barracks') {
      // Rotating inner hexagonal ring
      ctx.beginPath();
      const sides = 6;
      for (let i = 0; i < sides; i++) {
        const ang = (i / sides) * Math.PI * 2 + (this.animTime * 0.4);
        const px = Math.cos(ang) * (r * 0.72);
        const py = Math.sin(ang) * (r * 0.72);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    } else if (t.type === 'fortress') {
      // Sturdy double octagonal battlements
      ctx.beginPath();
      const sides = 8;
      for (let i = 0; i < sides; i++) {
        const ang = (i / sides) * Math.PI * 2;
        const px = Math.cos(ang) * (r * 0.75);
        const py = Math.sin(ang) * (r * 0.75);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fill();
    } else if (t.type === 'turret') {
      // Aiming cannon barrel
      const angle = t.turretAngle || 0;
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = fac.primaryColor;
      ctx.fillRect(r * 0.3, -3, r * 0.65, 6);
      ctx.restore();

      // Center crosshair ring
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
    } else if (t.type === 'forge') {
      // Spinning diamond energy matrix
      ctx.save();
      ctx.rotate(this.animTime * 1.2);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.75);
      ctx.lineTo(r * 0.75, 0);
      ctx.lineTo(0, r * 0.75);
      ctx.lineTo(-r * 0.75, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  private renderLevelPips(ctx: CanvasRenderingContext2D, t: Tower, r: number) {
    const pips = t.level;
    const spacing = 7;
    const startX = -((pips - 1) * spacing) / 2;

    for (let i = 0; i < pips; i++) {
      ctx.fillStyle = '#fbbf24'; // Golden amber
      ctx.beginPath();
      ctx.arc(startX + i * spacing, -r - 5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private renderParticles(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    engine.particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);

      if (p.type === 'spark') {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'ring') {
        const rad = p.currentRadius || 20;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.stroke();
      } else if (p.type === 'upgrade') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });
  }

  private renderFloatingTexts(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    engine.floatingTexts.forEach(ft => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.alpha);
      ctx.font = `bold ${Math.floor(16 * ft.scale)}px 'Teko', Rajdhani, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.color;
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 6;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });
  }
}
