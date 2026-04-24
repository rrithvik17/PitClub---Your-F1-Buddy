import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => {
  return (
    <div className="space-y-xs w-full">
      {label && (
        <label className="block text-[11px] font-semibold text-f1-carbon-400 uppercase tracking-wider">
          {label}
        </label>
      )}
      <input
        className={`w-full bg-f1-carbon-900/50 border border-white/10 rounded-f1 px-md py-sm text-sm text-white focus:outline-none focus:border-f1-red/50 transition-all placeholder:text-f1-carbon-600 ${
          error ? 'border-f1-red/50' : ''
        } ${className}`}
        {...props}
      />
      {error && <p className="text-[10px] font-medium text-f1-red mt-1">{error}</p>}
    </div>
  );
};

export default Input;
