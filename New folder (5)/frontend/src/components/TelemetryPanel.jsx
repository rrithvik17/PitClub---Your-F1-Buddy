import React from 'react';
import { useRaceStore } from '../store/useRaceStore';
import { Gauge, Shield, Zap } from 'lucide-react';

const TelemetryPanel = () => {
    const { telemetry, drivers, focusedDriverId } = useRaceStore();
    
    // Get focused driver data
    const focusedCar = telemetry.find(c => c.id === focusedDriverId) || telemetry[0];
    const driverInfo = drivers[focusedDriverId] || drivers[focusedCar?.id];

    if (!focusedCar) return <div className="h-full bg-f1-dark-2 animate-pulse" />;

    return (
        <div className="flex flex-col bg-f1-dark border border-white/5 rounded-xl overflow-hidden p-6 gap-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-widest text-white/40">Telemetry</h2>
                <div className="flex gap-2 text-[10px] text-white/20">
                     <div className="px-1.5 py-0.5 border border-white/10 rounded">LIVE</div>
                     <div className="px-1.5 py-0.5 border border-white/10 rounded">LOG</div>
                </div>
            </div>

            {/* Focused Driver Header */}
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 flex items-center justify-center bg-f1-red text-white font-bold text-lg rounded leading-none shrink-0">
                        {focusedCar.id}
                    </div>
                    <div className="flex flex-col">
                         <span className="text-sm font-bold text-white uppercase">{driverInfo?.full_name || 'Driver'}</span>
                         <span className="text-[10px] text-white/30 uppercase tracking-widest">{driverInfo?.team || 'Team'}</span>
                    </div>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-3xl font-black text-white leading-none tabular-nums">
                        {focusedCar.speed}
                    </span>
                    <span className="text-[10px] font-bold text-white/20 tracking-tighter uppercase">KM/H</span>
                </div>
            </div>

            {/* Technical Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                     <span className="text-[10px] text-white/30 font-bold uppercase">Gear</span>
                     <div className="text-2xl font-black text-white">{focusedCar.gear || 'N'}</div>
                </div>
                <div className="flex flex-col gap-1">
                     <span className="text-[10px] text-white/30 font-bold uppercase">RPM</span>
                     <div className="text-2xl font-black text-white tabular-nums">{focusedCar.rpm || '0'}</div>
                </div>
            </div>

            {/* Throttle & Brake Gauges */}
            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-[8px] uppercase tracking-widest font-bold text-white/40">
                         <span>Throttle</span>
                         <span className="text-white/80">{focusedCar.throttle}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-green-500 transition-all duration-100" 
                            style={{ width: `${focusedCar.throttle}%` }}
                        />
                    </div>
                </div>
                
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-[8px] uppercase tracking-widest font-bold text-white/40">
                         <span>Brake</span>
                         <span className="text-white/80">{focusedCar.brake ? 'ON' : 'OFF'}</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-f1-red transition-all duration-100" 
                            style={{ width: `${focusedCar.brake ? 100 : 0}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Status Icons */}
            <div className="flex items-center gap-4 mt-2">
                 <div className={`p-2 rounded border flex flex-col items-center gap-1 flex-1 transition-colors ${focusedCar.drs > 0 ? 'bg-f1-red/20 border-f1-red/50' : 'bg-white/2 border-white/10'}`}>
                    <Zap size={14} className={focusedCar.drs > 0 ? 'text-f1-red' : 'text-white/10'} />
                    <span className="text-[8px] font-bold uppercase tracking-widest text-white/40">DRS</span>
                 </div>
                 <div className={`p-2 rounded border flex flex-col items-center gap-1 flex-1 bg-white/2 border-white/10`}>
                    <Shield size={14} className="text-white/10" />
                    <span className="text-[8px] font-bold uppercase tracking-widest text-white/40">ERS</span>
                 </div>
            </div>
        </div>
    );
};

export default TelemetryPanel;
