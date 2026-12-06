import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/utils';

interface AdminFieldSkeletonProps {
  labelWidth?: string;
  labelHeight?: string;
  inputHeight?: string;
  className?: string;
}

export function AdminFieldSkeleton({
  labelWidth = '6rem',
  labelHeight = '0.8125rem',
  inputHeight = '2.5rem',
  className,
}: AdminFieldSkeletonProps) {
  return (
    <div className={cn('admin-skel-field', className)}>
      <Skeleton width={labelWidth} height={labelHeight} />
      <Skeleton width="100%" height={inputHeight} radius="md" />
    </div>
  );
}
