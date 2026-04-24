import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from '@/components/Navbar';

// Pages
import Home from '@/pages/Home';
import Standings from '@/pages/Standings';
import Predictions from '@/pages/Predictions';
import Analytics from '@/pages/Analytics';
import Drivers from '@/pages/Drivers';
import DriverDetail from '@/pages/DriverDetail';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#E10600]/40 overflow-x-hidden">
        {/* Subtle ambient glow */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute -top-40 right-0 w-[600px] h-[600px] bg-[#E10600]/[0.03] blur-[150px] rounded-full" />
          <div className="absolute bottom-0 -left-40 w-[500px] h-[500px] bg-[#E10600]/[0.02] blur-[150px] rounded-full" />
        </div>

        <Navbar />

        <main className="relative z-10 px-6 py-8 max-w-[1400px] mx-auto">
          <Routes>
            <Route path="/"               element={<Home />} />
            <Route path="/standings"      element={<Standings />} />
            <Route path="/predictions"    element={<Predictions />} />
            <Route path="/analytics"      element={<Analytics />} />
            <Route path="/drivers"        element={<Drivers />} />
            <Route path="/drivers/:id"    element={<DriverDetail />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
