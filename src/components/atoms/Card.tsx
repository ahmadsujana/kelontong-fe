import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'pastel';
}

export default function Card({ children, className = '', variant = 'default' }: CardProps) {
  const variants = {
    default: 'bg-white border border-gray-200',
    pastel: 'bg-gradient-to-br from-pastel-pink to-pastel-blue border border-pink-200',
  };

  return (
    <div className={`rounded-lg shadow-sm p-6 ${variants[variant]} ${className}`}>
      {children}
    </div>
  );
}