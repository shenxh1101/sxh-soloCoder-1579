import { X } from 'lucide-react';
import type { ReactNode } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
};

export default function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-bread/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        className={`relative bg-cream rounded-2xl shadow-medium w-full ${sizeClasses[size]}
          animate-slide-up border border-bakery-200`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-bakery-200">
          <h3 className="font-display text-lg font-semibold text-crust">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-bakery-100 transition-colors text-bakery-600 hover:text-crust"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
