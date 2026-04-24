import React from 'react';
import { useRaceStore } from '../../store/useRaceStore';
import { Gauge, Shield, Zap, Thermometer, Wind } from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const TelemetryPanel = () => {
    const { telemetry, drivers, focusedDriverId } = useRaceStore();
    
    // Get focused driver data
    const focusedCar = telemetry.find(c => c.id === focusedDriverId) || telemetry[0];
    const driverInfo = drivers[focusedDriverId] || drivers[focusedCar?.id];

    if (!focusedCar) return <div className="h-full bg-[#0a0a0a] animate-pulse rounded-2xl" />;

    return (
        <div className="flex flex-col h-full bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden p-6 gap-6 shadow-2xl relative">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-pitclub-red animate-pulse" />
                    <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">Focal Telemetry</h2>
                </div>
                <div className="flex gap-2 text-[8px] text-white/20 font-black">
                     <div className="px-1.5 py-0.5 border border-white/5 rounded-md bg-white/[0.02]">SYNC: HIGH</div>
                     <div className="px-1.5 py-0.5 border border-white/5 rounded-md bg-white/[0.02]">NODE: 26-B</div>
                </div>
            </div>

            {/* Focused Driver Header */}
            <div className="flex items-center justify-between p-4 bg-white/[0.03] rounded-xl border border-white/5">
                <div className="flex items-center gap-4">
                     <div className="w-12 h-12 flex items-center justify-center bg-[#E10600] text-white font-black italic text-xl rounded-lg leading-none shrink-0 shadow-[0_0_20px_rgba(225,6,0,0.3)]">
                         {focusedCar.id}
                     </div>
                    <div className="flex flex-col">
                         <span className="text-base font-black text-white uppercase italic leading-tight">{driverInfo?.full_name || 'Driver'}</span>
                         <span className="text-[9px] text-white/30 uppercase tracking-[0.2em] font-black">{driverInfo?.team || 'Team'}</span>
                    </div>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-4xl font-black text-white leading-none tabular-nums italic">
                        {focusedCar.speed}
                    </span>
                    <span className="text-[9px] font-black text-[#E10600] tracking-widest uppercase mt-1">KM/H</span>
                </div>
            </div>

            {/* Technical Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/[0.02] p-4 rounded-xl border border-white/5 flex flex-col items-center">
                     <span className="text-[9px] text-white/30 font-black uppercase tracking-widest mb-1">Gear</span>
                     <div className="text-3xl font-black text-[#E10600] italic">{focusedCar.gear || 'N'}</div>
                </div>
                <div className="bg-white/[0.02] p-4 rounded-xl border border-white/5 flex flex-col items-center">
                     <span className="text-[9px] text-white/30 font-black uppercase tracking-widest mb-1">RPM</span>
                     <div className="text-2xl font-black text-white tabular-nums">{focusedCar.rpm?.toLocaleString() || '0'}</div>
                </div>
            </div>

            {/* Throttle & Brake Gauges */}
            <div className="flex flex-col gap-4 bg-white/[0.02] p-4 rounded-xl border border-white/5">
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-[9px] uppercase tracking-widest font-black text-white/40">
                         <span className="flex items-center gap-2"><Wind size={10} /> Throttle</span>
                         <span className="text-white">{focusedCar.throttle}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                            initial={false}
                            animate={{ width: `${focusedCar.throttle}%` }}
                            className="h-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" 
                        />
                    </div>
                </div>
                
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-[9px] uppercase tracking-widest font-black text-white/40">
                         <span className="flex items-center gap-2"><Zap size={10} /> Brake Pressure</span>
                         <span className={focusedCar.brake ? "text-red-500" : "text-white/20"}>{focusedCar.brake ? 'MAX' : 'ZERO'}</span>
                    </div>
                     <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                         <motion.div 
                             initial={false}
                             animate={{ width: `${focusedCar.brake ? 100 : 0}%` }}
                             className="h-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" 
                         />
                     </div>
                </div>
            </div>

            {/* ERS & TYRE DEPTH */}
            <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2 bg-white/[0.02] p-4 rounded-xl border border-white/5 relative overflow-hidden">
                    <div className="flex justify-between items-center mb-1">
                        <Zap size={12} className={focusedCar.ers < 20 ? "text-red-500" : "text-pitclub-red"} />
                        <span className="text-[10px] font-black text-white">{focusedCar.ers}%</span>
                    </div>
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div animate={{ width: `${focusedCar.ers}%` }} className={focusedCar.ers < 20 ? "bg-red-500" : "bg-pitclub-red"} />
                    </div>
                    <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">ERS Recovery</span>
                </div>

                <div className="flex flex-col gap-2 bg-white/[0.02] p-4 rounded-xl border border-white/5 relative overflow-hidden">
                    <div className="flex justify-between items-center mb-1">
                        <Thermometer size={12} className={focusedCar.tyre_temp > 110 ? "text-red-500" : "text-blue-400"} />
                        <span className="text-[10px] font-black text-white">{focusedCar.tyre_temp}°C</span>
                    </div>
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div animate={{ width: `${Math.min(100, (focusedCar.tyre_temp - 80) * 2.5)}%` }} className={focusedCar.tyre_temp > 110 ? "bg-red-500" : "bg-blue-400"} />
                    </div>
                    <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Tyre Core Temp</span>
                </div>
            </div>

            {/* DRS Status */}
            <div className={cn(
                "p-3 rounded-xl border flex items-center justify-between transition-all duration-300",
                focusedCar.drs > 0 
                    ? "bg-[#E10600]/10 border-[#E10600]/50 shadow-[0_0_20px_rgba(225,6,0,0.2)]" 
                    : "bg-white/[0.02] border-white/5"
            )}>
                <div className="flex items-center gap-3">
                    <Zap size={14} className={focusedCar.drs > 0 ? "text-[#E10600]" : "text-white/10"} />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Rear Wing Active</span>
                </div>
                <span className={cn("text-xs font-black italic", focusedCar.drs > 0 ? "text-[#E10600]" : "text-white/10")}>
                    {focusedCar.drs > 0 ? 'DRS ENABLED' : 'CLOSED'}
                </span>
            </div>
        </div>
    );
};

export default TelemetryPanel;
