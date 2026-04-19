import { ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  onClick?: () => void;
  type?: 'button' | 'submit';
  fullWidth?: boolean;
  disabled?: boolean;
}

export default function Button({
  children,
  variant = 'primary',
  onClick,
  type = 'button',
  fullWidth = false,
  disabled = false
}: ButtonProps) {
  const styles = {
    primary: 'bg-[#14213D] text-white hover:bg-[#0D1625] shadow-lg hover:shadow-xl transition-all',
    secondary: 'border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all',
    success: 'bg-[#0E9F6E] text-white hover:bg-[#0C8B61] shadow-lg transition-all',
    danger: 'bg-[#E02424] text-white hover:bg-[#C81E1E] shadow-lg transition-all',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${fullWidth ? 'w-full' : ''}`}
    >
      {children}
    </button>
  );
}
