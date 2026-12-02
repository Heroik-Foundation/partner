import React, { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { YesNoSwitch } from "@/modules/units/form/yes-no-switch";
import {
  useEventFormStore,
  OptionsSelectionState,
} from "@/features/app/global/hooks/logic";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
} from "@/modules/ui/drawer";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/modules/ui/dialog";
import { useMediaQuery } from "@/hooks/media-query";

export interface EventOptionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onContinue: (selection: OptionsSelectionState) => void;
}

export const EventOptionsModal: React.FC<EventOptionsModalProps> = ({
  open,
  onOpenChange,
  onContinue,
}) => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const { formState, updateForm } = useEventFormStore();

  const [selection, setSelection] = useState<OptionsSelectionState>(() => ({
    donation:
      formState.optionsSelection?.donation ??
      Boolean(formState.fundRaiser?.recipientCharities?.length ?? true),
    foodMenu:
      formState.optionsSelection?.foodMenu ??
      Boolean(formState.foodMenu?.enabled ?? true),
    product:
      formState.optionsSelection?.product ??
      Boolean(formState.products?.length ?? false),
    headliner:
      formState.optionsSelection?.headliner ??
      Boolean(formState.headliners?.length ?? true),
  }));

  useEffect(() => {
    if (formState.optionsSelection) {
      setSelection(formState.optionsSelection);
    }
  }, [formState.optionsSelection]);

  const handleToggle = (key: keyof OptionsSelectionState, val: boolean) => {
    const updated = { ...selection, [key]: val };
    setSelection(updated);
    updateForm("optionsSelection", updated);

    if (key === "foodMenu" && !val) {
      if (formState.foodMenu) {
        updateForm("foodMenu", { ...formState.foodMenu, enabled: false });
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onContinue(selection);
    onOpenChange(false);
  };

  const modalBody = (
    <div className="w-full flex flex-col justify-between pt-2">
      {/* List with top and bottom dividers */}
      <div className="w-full divide-y divide-zinc-200 border-t border-zinc-200">
        {/* Option 1: Donation */}
        <div className="flex items-center py-2 justify-between py-4.5 gap-4">
          <span className=" text-sm sm:text-base text-primary leading-snug">
            Would You Like To Add Donation To This Event?
          </span>
          <YesNoSwitch
            checked={selection.donation}
            onCheckedChange={(val) => handleToggle("donation", val)}
          />
        </div>

        {/* Option 2: Food Menu */}
        <div className="flex items-center py-2 justify-between py-4.5 gap-4">
          <span className=" text-sm sm:text-base text-primary leading-snug">
            Would you like to add Food Menu to this event?
          </span>
          <YesNoSwitch
            checked={selection.foodMenu}
            onCheckedChange={(val) => handleToggle("foodMenu", val)}
          />
        </div>

        {/* Option 3: Product */}
        <div className="flex items-center py-2 justify-between py-4.5 gap-4">
          <span className=" text-sm sm:text-base text-primary leading-snug">
            Would you like to Add a Product?
          </span>
          <YesNoSwitch
            checked={selection.product}
            onCheckedChange={(val) => handleToggle("product", val)}
          />
        </div>

        {/* Option 4: Headliner */}
        <div className="flex items-center py-2 justify-between py-4.5 gap-4">
          <span className=" text-sm sm:text-base text-primary leading-snug">
            Would you like to Add Headliner?
          </span>
          <YesNoSwitch
            checked={selection.headliner}
            onCheckedChange={(val) => handleToggle("headliner", val)}
          />
        </div>
        <div className="border-b border-zinc-200" />
      </div>

      {/* Spacing & Bottom Button matching image */}
      <div className="pt-24 sm:pt-32 pb-3 w-full">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-base flex items-center py-2 justify-center gap-3 hover:bg-primary/95 active:scale-[0.99] transition-all cursor-pointer shadow-md"
        >
          <span>Save & continue</span>
          <span className="flex items-center py-2 justify-center w-6 h-6 rounded-full bg-white text-primary shrink-0 shadow-xs">
            <ArrowRight size={15} strokeWidth={2.75} />
          </span>
        </button>
      </div>
    </div>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md p-6 sm:p-8 bg-white border border-zinc-200 shadow-2xl rounded-3xl [&>button]:hidden">
          <DialogTitle className="sr-only">Event Options</DialogTitle>
          {modalBody}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="px-6 pb-6 pt-2 rounded-t-[32px] bg-white border-t border-zinc-200">
        <DrawerTitle className="sr-only">Event Options</DrawerTitle>
        {modalBody}
      </DrawerContent>
    </Drawer>
  );
};

export interface EventOptionsSelectionProps {
  onContinue: (selection: OptionsSelectionState) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const EventOptionsSelection: React.FC<EventOptionsSelectionProps> = ({
  onContinue,
  open = true,
  onOpenChange,
}) => {
  return (
    <EventOptionsModal
      open={open}
      onOpenChange={onOpenChange || (() => { })}
      onContinue={onContinue}
    />
  );
};
