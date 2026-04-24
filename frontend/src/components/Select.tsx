import React from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string | number; label: string }[];
}

const Select: React.FC<SelectProps> = ({ label, error, options, className = '', ...props }) => {
  return (
    <div className="space-y-xs w-full">
      {label && (
        <label className="block text-[11px] font-semibold text-f1-carbon-400 uppercase tracking-wider">
          {label}
        </label>
      )}
      <div className="relative group">
        <select
          className={`w-full appearance-none bg-f1-carbon-900/50 border border-white/10 rounded-f1 px-md py-sm text-sm text-white focus:outline-none focus:border-f1-red/50 transition-all ${
            error ? 'border-f1-red/50' : ''
          } ${className}`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-f1-carbon-900">
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute right-md top-1/2 -translate-y-1/2 pointer-events-none text-f1-carbon-500 group-focus-within:text-f1-red transition-colors">
          <ChevronDown size={16} />
        </div>
      </div>
      {error && <p className="text-[10px] font-medium text-f1-red mt-1">{error}</p>}
    </div>
  );
};

export default Select;
