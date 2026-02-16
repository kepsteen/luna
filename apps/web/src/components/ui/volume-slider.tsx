import * as React from 'react';
import { cn } from '@/lib/utils';

interface VolumeSliderProps {
  value: number; // 0-100
  onChange: (value: number) => void;
  disabled?: boolean;
  className?: string;
  showLabels?: boolean;
}

const VolumeSlider = React.forwardRef<HTMLDivElement, VolumeSliderProps>(
  ({ value, onChange, disabled = false, className, showLabels = true }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(Number(e.target.value));
    };

    return (
      <div ref={ref} className={cn('w-full space-y-2', className)}>
        <div className="relative">
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={value}
            onChange={handleChange}
            disabled={disabled}
            aria-label={`Volume: ${value}%`}
            className={cn(
              'w-full h-2 rounded-full appearance-none cursor-pointer transition-opacity',
              'bg-[var(--paws-bg-secondary)]',
              '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-8 [&::-webkit-slider-thumb]:h-8 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--paws-purple)] [&::-webkit-slider-thumb]:shadow-[var(--paws-shadow-md)] [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-200 [&::-webkit-slider-thumb]:hover:scale-110',
              '[&::-moz-range-thumb]:w-8 [&::-moz-range-thumb]:h-8 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[var(--paws-purple)] [&::-moz-range-thumb]:shadow-[var(--paws-shadow-md)] [&::-moz-range-thumb]:border-none [&::-moz-range-thumb]:cursor-pointer',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
            style={{
              background: `linear-gradient(to right, var(--paws-purple) 0%, var(--paws-purple) ${value}%, var(--paws-bg-secondary) ${value}%, var(--paws-bg-secondary) 100%)`,
            }}
          />
        </div>
        {showLabels && (
          <div className="flex justify-between text-xs text-[var(--paws-text-secondary)]">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        )}
      </div>
    );
  }
);
VolumeSlider.displayName = 'VolumeSlider';

export { VolumeSlider };
