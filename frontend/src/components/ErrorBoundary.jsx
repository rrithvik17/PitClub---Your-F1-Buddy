import React from 'react';

/**
 * Standard Error Boundary to catch React runtime crashes and display
 * a user-friendly error message instead of a blank white screen.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("PitClub Neural Crash:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-[#050505] text-white p-10 z-[9999]">
          <div className="max-w-2xl w-full border-l-4 border-[#E10600] bg-white/5 p-8 backdrop-blur-xl">
             <h1 className="text-4xl font-black italic uppercase italic mb-4">Neural Interface <span className="text-[#E10600]">Crash</span></h1>
             <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6 italic">Critical System Failure // Error Boundary Triggered</p>
             
             <div className="bg-black/40 p-4 rounded border border-white/5 font-mono text-xs text-red-400 overflow-auto mb-8 max-h-64">
                {this.state.error && this.state.error.toString()}
             </div>

             <div className="flex gap-4">
                <button 
                  onClick={() => window.location.reload()}
                  className="px-6 py-3 bg-[#E10600] text-white font-black uppercase italic tracking-widest text-[10px] hover:bg-[#FF1E1E] transition-all"
                >
                  Restart Interface
                </button>
                <button 
                  onClick={() => window.location.href = '/'}
                  className="px-6 py-3 border border-white/10 text-white font-black uppercase italic tracking-widest text-[10px] hover:bg-white/5 transition-all"
                >
                  Return to Base
                </button>
             </div>

             <p className="mt-10 text-[9px] font-bold text-white/20 uppercase tracking-[0.4em]">
                Diagnostic Code: PC-7EX-001 // Please report to Engineering
             </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
