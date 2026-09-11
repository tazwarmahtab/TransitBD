import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  variant?: "default" | "card" | "circle" | "text" | "button" | "rect";
  count?: number;
  wrap?: boolean;
}

export function Skeleton({
  className,
  variant = "default",
  count = 1,
  wrap = false,
}: SkeletonProps) {
  const baseClasses = "animate-pulse rounded bg-muted/70";
  
  // Different preset shapes and sizes
  const variants = {
    default: "h-4 w-full",
    card: "h-48 w-full rounded-xl",
    circle: "h-12 w-12 rounded-full",
    text: "h-4 w-32",
    button: "h-10 w-24 rounded-md",
    rect: "h-12 w-full rounded-md",
  };
  
  const items = Array.from({ length: count }, (_, i) => (
    <div
      key={i}
      className={cn(
        baseClasses,
        variants[variant],
        className
      )}
    />
  ));

  if (wrap) {
    return (
      <div className="flex flex-col gap-2">
        {items}
      </div>
    );
  }
  
  return <>{items}</>;
}

/**
 * A specialized skeleton loader for wallet cards
 */
export function WalletCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn(
      "rounded-xl bg-muted/40 border border-border/20 animate-pulse overflow-hidden",
      className
    )}>
      <div className="p-6 space-y-4">
        <div className="h-4 w-16 bg-muted/60 rounded" />
        <div className="h-8 w-32 bg-muted/60 rounded" />
        <div className="h-12 w-full bg-muted/60 rounded-lg mt-6" />
      </div>
    </div>
  );
}

/**
 * A specialized skeleton loader for transaction lists
 */
export function TransactionListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-border/20 animate-pulse">
          <div className="h-10 w-10 rounded-full bg-muted/60" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 bg-muted/60 rounded" />
            <div className="h-3 w-1/2 bg-muted/60 rounded" />
          </div>
          <div className="h-5 w-16 bg-muted/60 rounded" />
        </div>
      ))}
    </div>
  );
}

/**
 * A specialized skeleton loader for transport cards
 */
export function TransportCardSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="w-full p-3 rounded-xl bg-muted/40 border border-border/20 animate-pulse">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-md bg-muted/60" />
              <div className="h-4 w-24 bg-muted/60 rounded" />
            </div>
            <div className="flex items-center gap-2">
              <div className="h-4 w-16 bg-muted/60 rounded" />
              <div className="h-4 w-4 rounded bg-muted/60" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * A specialized skeleton loader for map cards and pins
 */
export function MapElementsSkeleton() {
  return (
    <div className="absolute inset-0 bg-muted/20 rounded-xl flex items-center justify-center animate-pulse">
      <div className="h-12 w-12 rounded-full bg-muted/60" />
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 h-10 w-32 bg-muted/60 rounded-full" />
    </div>
  );
}