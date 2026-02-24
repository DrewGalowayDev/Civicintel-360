import { cn } from '../../lib/utils';

export function Card({ children, className, hover, ...props }) {
  return (
    <div className={cn(hover ? 'glass-card-hover' : 'glass-card', 'p-6', className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return <div className={cn('flex items-center justify-between mb-4', className)}>{children}</div>;
}

export function CardTitle({ children, className }) {
  return <h3 className={cn('text-lg font-semibold text-white', className)}>{children}</h3>;
}

export function CardDescription({ children, className }) {
  return <p className={cn('text-sm text-gray-400', className)}>{children}</p>;
}
