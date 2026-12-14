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
import { Button } from "@/modules/ui/button";

export interface EventOptionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onContinue: (selection: OptionsSelectionState) => void;
}

const DEFAULT_SELECTION: OptionsSelectionState = {
  donation: false,
  foodMenu: false,
  product: false,
  headliner: false,
};

export const EventOptionsModal: React.FC<EventOptionsModalProps> = ({
  open,
  onOpenChange,
  onContinue,
}) => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const { formState, updateForm } = useEventFormStore();

  const [selection, setSelection] = useState<OptionsSelectionState>(() => ({
    donation: formState.optionsSelection?.donation ?? false,
    foodMenu: formState.optionsSelection?.foodMenu ?? false,
    product: formState.optionsSelection?.product ?? false,
    headliner: formState.optionsSelection?.headliner ?? false,
  }));

  useEffect(() => {
    if (open) {
      setSelection({
        donation: formState.optionsSelection?.donation ?? DEFAULT_SELECTION.donation,
        foodMenu: formState.optionsSelection?.foodMenu ?? DEFAULT_SELECTION.foodMenu,
        product: formState.optionsSelection?.product ?? DEFAULT_SELECTION.product,
        headliner: formState.optionsSelection?.headliner ?? DEFAULT_SELECTION.headliner,
      });
    }
  }, [open, formState.optionsSelection]);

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
    <div className="w-full flex flex-col max-h-[78vh] sm:max-h-none pt-3">
      {/* Scrollable options list on small mobile screens */}
      <div className="w-full overflow-y-auto divide-y divide-zinc-200 border-t border-b border-zinc-200">
        {/* Option 1: Donation */}
        <div className="flex items-center justify-between py-4 gap-3">
          <span className="font-bold text-sm sm:text-base text-primary leading-snug pr-2">
            Would You Like To Add Donation To This Event?
          </span>
          <YesNoSwitch
            checked={selection.donation}
            onCheckedChange={(val) => handleToggle("donation", val)}
          />
        </div>

        {/* Option 2: Food Menu */}
        <div className="flex items-center justify-between py-4 gap-3">
          <span className="font-bold text-sm sm:text-base text-primary leading-snug pr-2">
            Would you like to add Food / Drinks Menu to this event?
          </span>
          <YesNoSwitch
            checked={selection.foodMenu}
            onCheckedChange={(val) => handleToggle("foodMenu", val)}
          />
        </div>

        {/* Option 3: Product */}
        <div className="flex items-center justify-between py-4 gap-3">
          <span className="font-bold text-sm sm:text-base text-primary leading-snug pr-2">
            Would you like to Add a Product?
          </span>
          <YesNoSwitch
            checked={selection.product}
            onCheckedChange={(val) => handleToggle("product", val)}
          />
        </div>

        {/* Option 4: Headliner */}
        <div className="flex items-center justify-between py-4 gap-3">
          <span className="font-bold text-sm sm:text-base text-primary leading-snug pr-2">
            Would you like to Add Headliner?
          </span>
          <YesNoSwitch
            checked={selection.headliner}
            onCheckedChange={(val) => handleToggle("headliner", val)}
          />
        </div>
      </div>

      {/* Bottom Action Button */}
      <div className="pt-8 sm:pt-16 pb-2 w-full ">

        <Button
          onClick={handleSubmit}
          className="w-full"
          size={"lg"}
        >

          <span>Save & continue</span>
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white text-primary shadow-xs">
            <ArrowRight size={15} strokeWidth={2.75} />
          </span>
        </Button>
        {/* <button
          type="button"
          onClick={handleSubmit}
          className="w-full min-h-13 rounded-2xl bg-primary text-white font-bold text-sm sm:text-base flex items-center justify-center gap-3 hover:bg-primary/95 active:scale-[0.99] transition-all cursor-pointer shadow-md"
        >
        </button> */}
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
      <DrawerContent className="px-5 pb-6 pt-2 max-h-[90vh] rounded-t-[28px] bg-white border-t border-zinc-200">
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
