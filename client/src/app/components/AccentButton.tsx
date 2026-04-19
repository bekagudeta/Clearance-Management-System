import { ReactNode } from 'react';

interface AccentButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  fullWidth?: boolean;
  disabled?: boolean;
}

export default function AccentButton({
  children,
  onClick,
  type = 'button',
  fullWidth = false,
  disabled = false
}: AccentButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`px-6 py-3 rounded-lg font-semibold text-sm bg-[#FCA311] text-[#14213D] hover:bg-[#E59410] shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${fullWidth ? 'w-full' : ''}`}
    >
      {children}
    </button>
  );
}
