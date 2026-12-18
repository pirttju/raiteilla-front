import { ReactNode } from 'react';

interface SectionCardProps {
  title?: ReactNode;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function SectionCard({ title, icon, className = '', children }: SectionCardProps) {
  return (
    <section className={`bg-white rounded shadow p-6 mb-6 dark:bg-gray-800 ${className}`}>
      {title && (
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          {icon && <span>{icon}</span>}
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}