import { ReactNode } from "react";
import { cn } from "../../lib/utils";

interface MobileFrameProps {
  children: ReactNode;
  className?: string;
}

export function MobileFrame({ children, className }: MobileFrameProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-900 to-black dark:from-zinc-900 dark:to-black light:from-gray-100 light:to-white p-3">
      <div 
        className={cn(
          // Mobile view (default)
          "w-full h-[calc(100vh-1.5rem)] overflow-hidden border border-border backdrop-blur relative bg-background",
          // Tablet/desktop view
          "sm:max-w-md sm:rounded-[2.5rem] sm:shadow-2xl",
          // Large desktop view
          "lg:max-w-7xl lg:flex lg:flex-row lg:h-[80vh] lg:rounded-3xl",
          className
        )}
      >
        
        {/* Mobile UI elements - hide on large screens */}
        <div className="lg:hidden">
          {/* Notch - visible only on sm screens and up */}
          <div className="hidden sm:flex absolute top-0 inset-x-0 h-6 justify-center items-start z-10">
            <div className="w-1/2 h-6 bg-card rounded-b-3xl flex items-center justify-center gap-2 px-4 border-x border-b border-border">
              <div className="w-2 h-2 rounded-full bg-muted"></div>
              <div className="w-16 h-1.5 rounded-full bg-muted mx-auto"></div>
              <div className="w-2 h-2 rounded-full bg-muted"></div>
            </div>
          </div>
          
          {/* Status bar - visible only on sm screens and up */}
          <div className="hidden sm:flex absolute top-0 inset-x-0 z-10 justify-between px-6 pt-1.5 text-xs font-medium text-foreground">
            <div>
              {new Date().toLocaleTimeString(undefined, { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: false 
              })}
            </div>
            <div className="flex items-center gap-1.5">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 16.36v-8.73a1.7 1.7 0 0 0-1.7-1.7H7.7a1.7 1.7 0 0 0-1.7 1.7v8.73a1.7 1.7 0 0 0 1.7 1.7h8.6a1.7 1.7 0 0 0 1.7-1.7Z"/><path d="m9 20 2 2h2l2-2"/><path d="M6.13 5.1C4.76 6.2 4 7.97 4 9.9v.55"/><path d="M17.87 5.1C19.24 6.2 20 7.97 20 9.9v.55"/><line x1="12" y1="22" x2="12" y2="22.01"/></svg>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="12" x="3" y="6" rx="6" ry="6"/><rect width="6" height="10" x="9" y="7" rx="3" ry="3"/></svg>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M2 10H22V14H19V11H17V18H15V11H13V16H11V11H9V20H7V11H5V14H2V10Z"></path></svg>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 7v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7"/><path d="M9 13V7a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6"/><line x1="8" y1="5" x2="16" y2="5"/></svg>
            </div>
          </div>
          
          {/* Bottom Home bar - visible only on sm screens and up */}
          <div className="hidden sm:flex absolute bottom-1 inset-x-0 z-10 justify-center">
            <div className="w-28 h-1 rounded-full bg-foreground/80"></div>
          </div>
        </div>
        
        {/* Content - responsive for all screen sizes */}
        <div className="h-full w-full overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
}