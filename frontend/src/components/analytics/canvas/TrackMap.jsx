import React, { useRef, useEffect } from 'react';
import { useRaceStore } from '../../../store/useRaceStore';
import { twMerge } from 'tailwind-merge';
import { clsx } from 'clsx';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const TRAIL_LENGTH = 15;
const CAMERA_DAMPING = 0.08;
const ZOOM_FOCUSED = 2.5;
const ZOOM_DEFAULT = 1.0;

const TrackMap = () => {
    const canvasRef = useRef(null);
    const { track, telemetry, drivers, focusedDriverId, currentMode, trackName, trackLength } = useRaceStore();
    
    const frameBuffer = useRef([]); 
    const carTrails = useRef({}); 
    const camera = useRef({ x: 500, y: 500, zoom: ZOOM_DEFAULT });
    
    const lerp = (v0, v1, t) => v0 + t * (v1 - v0);

    useEffect(() => {
        if (telemetry.length > 0) {
            frameBuffer.current.push({ time: Date.now(), data: telemetry });
            if (frameBuffer.current.length > 10) frameBuffer.current.shift();
        }
    }, [telemetry]);

    // Modular Drawing Functions
    const drawSector = (ctx, startD, endD, color) => {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        const pts = track.filter(p => p.Distance >= startD && p.Distance <= endD);
        if (pts.length < 2) return;
        ctx.moveTo(pts[0].X, pts[0].Y);
        pts.forEach(p => ctx.lineTo(p.X, p.Y));
        ctx.stroke();
    };

    const drawCar = (ctx, id, x, y, info, isFocused, isOthersDimmed) => {
        const color = info?.color ? `#${info.color}` : '#FFF';
        const trail = carTrails.current[id] || [];
        const zoom = camera.current.zoom;

        // ☄️ Trail
        if (trail.length > 1) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(trail[0].x, trail[0].y);
            trail.forEach((tp, i) => {
                ctx.globalAlpha = (i / trail.length) * 0.4;
                ctx.lineTo(tp.x, tp.y);
            });
            ctx.strokeStyle = color;
            ctx.lineWidth = isFocused ? 5 : 2;
            ctx.stroke();
            ctx.restore();
        }

        // 🔦 Focus Glow
        if (isFocused) {
            ctx.save();
            ctx.shadowBlur = 20;
            ctx.shadowColor = color;
            ctx.beginPath();
            ctx.arc(x, y, 12, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.restore();
        }

        // 🏎️ The Car Dot
        ctx.save();
        if (isOthersDimmed && !isFocused) ctx.globalAlpha = 0.15;
        ctx.beginPath();
        ctx.arc(x, y, isFocused ? 8 : 6, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        
        // 🏷️ Label
        if (isFocused || (!isOthersDimmed && zoom > 1.5)) {
             ctx.fillStyle = '#FFF';
             ctx.font = `bold ${isFocused ? 14 : 10}px Inter`;
             ctx.textAlign = 'center';
             ctx.shadowBlur = 4;
             ctx.shadowColor = 'black';
             ctx.fillText(id, x, y - (isFocused ? 18 : 12));
        }
        ctx.restore();

        if (!carTrails.current[id]) carTrails.current[id] = [];
        carTrails.current[id].push({ x, y });
        if (carTrails.current[id].length > TRAIL_LENGTH) carTrails.current[id].shift();
    };

    const drawStaticLayer = (ctx) => {
        if (track.length < 2) return;
        
        // Base track
        ctx.beginPath();
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 14;
        ctx.lineJoin = 'round';
        ctx.moveTo(track[0].X, track[0].Y);
        track.forEach(p => ctx.lineTo(p.X, p.Y));
        ctx.stroke();

        // Dynamic Sectors (Divide into 3 equal parts based on total distance)
        const s1 = trackLength * 1000 * 0.33;
        const s2 = trackLength * 1000 * 0.66;

        drawSector(ctx, 0, s1, '#ffeb3b');
        drawSector(ctx, s1, s2, '#03a9f4');
        drawSector(ctx, s2, trackLength * 1000, '#e91e63');

        // Start/Finish 
        const start = track[0];
        const next = track[1];
        const angle = Math.atan2(next.Y - start.Y, next.X - start.X);
        ctx.save();
        ctx.translate(start.X, start.Y);
        ctx.rotate(angle + Math.PI/2);
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-20, 0); ctx.lineTo(20, 0);
        ctx.stroke();
        ctx.restore();
    };

    useEffect(() => {
        let animationFrameId;
        const render = () => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            const { width, height } = canvas;
            const now = Date.now();
            const renderTime = now - (currentMode === 'live' ? 3000 : 1500);

            let frameA = null, frameB = null;
            for (let i = 0; i < frameBuffer.current.length - 1; i++) {
                if (frameBuffer.current[i].time <= renderTime && frameBuffer.current[i+1].time >= renderTime) {
                    frameA = frameBuffer.current[i];
                    frameB = frameBuffer.current[i+1];
                    break;
                }
            }

            ctx.clearRect(0, 0, width, height);
            ctx.save();

            let targetX = 500, targetY = 500, targetZoom = ZOOM_DEFAULT;
            if (frameA && frameB) {
                const t = (renderTime - frameA.time) / (frameB.time - frameA.time);
                const focusA = frameA.data.find(c => c.id === focusedDriverId);
                const focusB = frameB.data.find(c => c.id === focusedDriverId);
                if (focusA && focusB) {
                    targetX = lerp(focusA.x, focusB.x, t);
                    targetY = lerp(focusA.y, focusB.y, t);
                    targetZoom = ZOOM_FOCUSED;
                }
            }

            camera.current.x = lerp(camera.current.x, targetX, CAMERA_DAMPING);
            camera.current.y = lerp(camera.current.y, targetY, CAMERA_DAMPING);
            camera.current.zoom = lerp(camera.current.zoom, targetZoom, CAMERA_DAMPING);

            const scaleFac = (Math.min(width, height) / 1000) * camera.current.zoom;
            ctx.translate(width/2, height/2);
            ctx.scale(scaleFac, scaleFac);
            ctx.translate(-camera.current.x, -camera.current.y);

            drawStaticLayer(ctx);

            if (frameA && frameB) {
                const t = (renderTime - frameA.time) / (frameB.time - frameA.time);
                frameA.data.forEach((carA) => {
                    const carB = frameB.data.find(b => b.id === carA.id);
                    if (!carB) return;
                    drawCar(ctx, carA.id, lerp(carA.x, carB.x, t), lerp(carA.y, carB.y, t), drivers[carA.id], carA.id === focusedDriverId, !!focusedDriverId);
                });
            }

            ctx.restore();
            animationFrameId = requestAnimationFrame(render);
        };
        render();
        return () => cancelAnimationFrame(animationFrameId);
    }, [track, drivers, focusedDriverId, currentMode]);

    return (
        <div className="relative w-full h-full bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
            <div className="absolute top-6 left-6 z-10 flex flex-col gap-1 pointer-events-none">
                <div className="flex gap-2">
                    <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded text-[11px] text-white font-black uppercase tracking-[0.2em] border border-white/5">
                        {trackName}
                    </span>
                    <span className="px-3 py-1 bg-f1-red/20 backdrop-blur-md text-f1-red rounded text-[11px] font-black uppercase tracking-[0.2em] border border-f1-red/20">
                        {trackLength} KM
                    </span>
                </div>
            </div>
            <canvas ref={canvasRef} width={1200} height={800} className="w-full h-full cursor-crosshair" />
            <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,0.8)]" />
        </div>
    );
};

export default TrackMap;
