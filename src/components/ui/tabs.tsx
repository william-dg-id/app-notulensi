import * as React from "react";
import { cn } from "@/lib/utils";

interface TabsProps {
  value: string;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

const TabsContext = React.createContext<{ value: string; onValueChange: (v: string) => void }>({ value: '', onValueChange: () => {} });

function Tabs({ value, onValueChange, children, className }: TabsProps) {
  return (
    <TabsContext.Provider value={{ value, onValueChange }}>
      <div className={cn("w-full", className)}>{children}</div>
    </TabsContext.Provider>
  );
}

function TabsList({ children, className }: { children: React.ReactNode; className?: string }) {
  const { value, onValueChange } = React.useContext(TabsContext);
  return (
    <div className={cn("inline-flex h-auto flex-wrap items-center justify-start rounded-lg bg-gray-100 p-1 gap-1", className)}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<{ parentValue?: string; onValueChange?: (v: string) => void }>, { parentValue: value, onValueChange });
        }
        return child;
      })}
    </div>
  );
}

function TabsTrigger({
  value: triggerValue,
  children,
  parentValue,
  onValueChange,
  className,
}: {
  value: string;
  children: React.ReactNode;
  parentValue?: string;
  onValueChange?: (v: string) => void;
  className?: string;
}) {
  const isActive = parentValue === triggerValue;
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all",
        isActive ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700",
        className
      )}
      onClick={() => onValueChange?.(triggerValue)}
    >
      {children}
    </button>
  );
}

function TabsContent({
  value: contentValue,
  children,
  className,
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { value } = React.useContext(TabsContext);
  if (value !== contentValue) return null;
  return <div className={cn("mt-4", className)}>{children}</div>;
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
