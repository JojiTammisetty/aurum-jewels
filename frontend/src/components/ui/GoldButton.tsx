import React from 'react';
import { Link } from 'react-router-dom';

interface GoldButtonProps {
  to?: string;
  onClick?: () => void;
  children: React.ReactNode;
  variant?: 'outline' | 'solid';
  className?: string;
}

export const GoldButton: React.FC<GoldButtonProps> = ({ 
  to, 
  onClick, 
  children, 
  variant = 'outline',
  className = ''
}) => {
  const baseClass = variant === 'outline' ? 'btn-gold' : 'btn-gold-solid';
  const combinedClass = `${baseClass} ${className}`;

  if (to) {
    return (
      <Link to={to} className={combinedClass}>
        <span>{children}</span>
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={combinedClass}>
      <span>{children}</span>
    </button>
  );
};
