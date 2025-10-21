import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function AppLogo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn('flex items-center gap-2', className)}>
      <span className="text-xl" aria-hidden="true">
        ♻️
      </span>
      <span className="font-headline text-xl font-bold tracking-wider text-primary">
        EcoSort
      </span>
    </Link>
  );
}
