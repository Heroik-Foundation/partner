import React from "react";
import { cn } from "@/lib/utils";

interface YesNoSwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export const YesNoSwitch: React.FC<YesNoSwitchProps> = ({
  checked,
  onCheckedChange,
  disabled = false,
  className,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none select-none disabled:opacity-50 disabled:cursor-not-allowed",
        checked ? "bg-primary" : "bg-zinc-300",
        className,
      )}
    >
      {checked ? (
        <span className="flex items-center justify-between w-full px-1">
          <span className="text-[10px] font-bold text-white pl-0.5 leading-none select-none">
            Yes
          </span>
          <span className="h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200" />
        </span>
      ) : (
        <span className="flex items-center justify-between w-full px-1">
          <span className="h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-200" />
          <span className="text-[10px] font-bold text-white pr-0.5 leading-none select-none">
            No
          </span>
        </span>
      )}
    </button>
  );
};
