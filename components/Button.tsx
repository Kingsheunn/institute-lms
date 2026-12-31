import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'teal' | 'outlineWhite';
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  ...props 
}) => {
  const baseStyles = "px-6 py-2.5 rounded-full font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50";
  
  const variants = {
    primary: "bg-slate-900 text-white hover:bg-slate-800 focus:ring-slate-900",
    secondary: "bg-white text-slate-900 hover:bg-slate-100 focus:ring-slate-200",
    outline: "bg-transparent border-2 border-slate-900 text-slate-900 hover:bg-slate-50 focus:ring-slate-900",
    teal: "bg-[#0f4c5c] text-white hover:bg-[#135d6e] focus:ring-[#0f4c5c]",
    outlineWhite: "bg-transparent border-2 border-white text-white hover:bg-white hover:text-slate-900 focus:ring-white",
  };

  let variantClass = variants.primary;
  if (variant === 'secondary') variantClass = variants.secondary;
  if (variant === 'outline') variantClass = variants.outline;
  if (variant === 'teal') variantClass = variants.teal;
  if (variant === 'outlineWhite') variantClass = variants.outlineWhite;

  return (
    <button className={`${baseStyles} ${variantClass} ${className}`} {...props}>
      {children}
    </button>
  );
};