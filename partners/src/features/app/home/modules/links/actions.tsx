"use client";

import { Button } from "@/modules/ui/button";
import { useNavigate } from "@tanstack/react-router";
import {
  CalendarPlus2,
  MapPin,
  Globe,
  Link2,
  ClipboardList,
} from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/modules/ui/dialog";
import { useMediaQuery } from "@/hooks/media-query";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/modules/ui/drawer";
import {
  useEventFormStore,
  EventTypeOption,
} from "@/features/app/global/hooks/logic";
import { usePermissions } from "@/hooks/use-permissions";

const eventTypeOptions: Array<{
  title: string;
  icon: typeof MapPin;
  eventType: EventTypeOption;
  isOnlineEvent: boolean;
  id: number;
}> = [
    {
      title: "Create In-Person Event",
      icon: MapPin,
      eventType: "in-person",
      isOnlineEvent: false,
      id: 1,
    },
    {
      title: "Create Online Event",
      icon: Globe,
      eventType: "online",
      isOnlineEvent: true,
      id: 2,
    },
    {
      title: "Create Hybrid Event",
      icon: Link2,
      eventType: "hybrid",
      isOnlineEvent: false,
      id: 3,
    },
    {
      title: "Create Waitlist",
      icon: ClipboardList,
      eventType: "waitlist",
      isOnlineEvent: false,
      id: 4,
    },
  ];

export function Actions() {
  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const { reset, updateForm } = useEventFormStore();
  const navigate = useNavigate();
  const { canCreateEvent } = usePermissions();

  if (!canCreateEvent) {
    return null;
  }

  const handleEventTypeSelect = (
    eventType: EventTypeOption,
    isOnlineEvent: boolean,
  ) => {
    setOpen(false);
    reset();
    updateForm("eventType", eventType);
    updateForm("isOnlineEvent", isOnlineEvent);
    if (eventType === "in-person" || eventType === "waitlist") {
      updateForm("meetingLink", "");
    }
    if (eventType === "online") {
      updateForm("address", "");
      updateForm("latitude", 0);
      updateForm("longitude", 0);
    }
    navigate({
      to: "/app/events/create",
    });
  };

  const eventTypeList = (
    <div className="flex flex-col gap-3.5 w-full pt-3 pb-2">
      {eventTypeOptions.map((option) => (
        <Button
          key={option.id}
          variant="accent"
          className="w-full h-13 justify-center gap-3 px-6 rounded-full bg-[#7A114F] hover:bg-[#660e42] text-white shadow-sm active:scale-[0.99] transition-all"
          onClick={() =>
            handleEventTypeSelect(option.eventType, option.isOnlineEvent)
          }
        >
          <option.icon className="w-5 h-5 shrink-0" strokeWidth={2.25} />
          <span className="font-bold text-sm sm:text-base">{option.title}</span>
        </Button>
      ))}
    </div>
  );

  return (
    <>
      {/* Floating Create Event button */}
      <div className="fixed right-5 bottom-20 z-10">
        <Button
          type="button"
          variant="accent"
          size="sm"
          aria-label="Create Event"
          title="Create Event"
          onClick={() => setOpen(true)}
          className="rounded-full w-fit px-3 gap-2 h-14 shadow-lg bg-accent hover:bg-accent/90 active:scale-95 transition-all"
        >
          <CalendarPlus2 className="w-6 h-6" />
          Create Events
        </Button>
      </div>

      {isDesktop ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-md rounded-3xl p-7 bg-white border-0 shadow-2xl [&>button]:hidden">
            <DialogHeader>
              <DialogTitle className="text-center text-primary font-extrabold text-xl">
                Choose Event Type
              </DialogTitle>
            </DialogHeader>
            {eventTypeList}
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent className="rounded-t-[32px] bg-white px-5 pb-8 pt-2">
            <DrawerHeader>
              <DrawerTitle className="text-center text-primary font-extrabold text-xl">
                Choose Event Type
              </DrawerTitle>
            </DrawerHeader>
            <div className="px-1">{eventTypeList}</div>
          </DrawerContent>
        </Drawer>
      )}
    </>
  );
}
