import React, { useState, useEffect, Suspense } from 'react';

interface DynamicImportProps {
  importFn: () => Promise<any>;
  componentName: string;
  fallback?: React.ReactNode;
  onLoaded?: () => void;
  children: (Component: React.ComponentType<any>) => React.ReactNode;
}

/**
 * Dynamic import component for lazily loading components only when needed
 * 
 * @example
 * <DynamicImport 
 *   importFn={() => import('../components/ui/heavy-component')}
 *   componentName="HeavyComponent"
 *   fallback={<Spinner />}
 * >
 *   {(Component) => <Component {...props} />} 
 * </DynamicImport>
 */
export function DynamicImport({
  importFn,
  componentName,
  fallback = <div className="p-4 flex justify-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>,
  onLoaded,
  children
}: DynamicImportProps) {
  const [Component, setComponent] = useState<React.ComponentType<any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadComponent = async () => {
      try {
        setLoading(true);
        const module = await importFn();
        
        // If the component has a named export that matches componentName, use that
        // Otherwise use the default export
        const ComponentToUse = module[componentName] || module.default;
        
        if (isMounted) {
          setComponent(() => ComponentToUse);
          setLoading(false);
          onLoaded?.();
        }
      } catch (err) {
        console.error(`Error loading dynamic component: ${componentName}`, err);
        if (isMounted) {
          setError(err as Error);
          setLoading(false);
        }
      }
    };

    loadComponent();

    return () => {
      isMounted = false;
    };
  }, [importFn, componentName, onLoaded]);

  if (loading) {
    return <>{fallback}</>;
  }

  if (error) {
    return <div className="text-destructive p-2">Failed to load component: {error.message}</div>;
  }

  if (!Component) {
    return null;
  }

  return <>{children(Component)}</>;
}

/**
 * Higher-order component that converts a dynamic import to a React component
 */
export function createDynamicComponent<P extends object>(
  importFn: () => Promise<any>,
  componentName: string,
  defaultProps?: Partial<P>
) {
  return function DynamicComponent(props: P) {
    return (
      <Suspense fallback={
        <div className="p-4 flex justify-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <DynamicImport importFn={importFn} componentName={componentName}>
          {(Component) => <Component {...defaultProps} {...props} />}
        </DynamicImport>
      </Suspense>
    );
  };
}