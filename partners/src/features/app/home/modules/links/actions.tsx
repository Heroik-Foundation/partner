"use client";

import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/modules/ui/button";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Plus,
  Ticket,
  Hash,
  CalendarPlus2,
  X,
  MapPin,
  Globe,
  Link2,
  ClipboardList,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/modules/ui/dialog";
import { useMediaQuery } from "@/hooks/media-query";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/modules/ui/drawer";
import {
  useEventFormStore,
  EventTypeOption,
} from "@/features/app/global/hooks/logic";
import { usePermissions } from "@/hooks/use-permissions";

export function Actions() {
  const [extended, setExtended] = useState<boolean>(false);
  const [createEventDialogOpen, setCreateEventDialogOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const { updateForm } = useEventFormStore();
  const navigate = useNavigate();
  const { canCreateEvent, canCreateChannel, canScanTickets } = usePermissions();

  const allActions = [
    ...(canScanTickets
      ? [
          {
            path: "/app/tickets/scan",
            title: "Scan Ticket",
            icon: Ticket,
            id: 1,
          },
        ]
      : []),
    ...(canCreateEvent
      ? [
          {
            path: "/app/events/create",
            title: "Create Event",
            icon: CalendarPlus2,
            id: 2,
            isDialogTrigger: true,
          },
        ]
      : []),
    ...(canCreateChannel
      ? [
          {
            path: "/app/channels/create",
            title: "Create Channel",
            icon: Hash,
            id: 3,
          },
        ]
      : []),
  ];

  if (allActions.length === 0) {
    return null;
  }

  const eventTypeOptions: Array<{
    title: string;
    icon: typeof MapPin;
    path: string;
    eventType: EventTypeOption;
    isOnlineEvent: boolean;
    id: number;
  }> = [
    {
      title: "Create In-Person Event",
      icon: MapPin,
      path: "/app/events/create",
      eventType: "in-person",
      isOnlineEvent: false,
      id: 1,
    },
    {
      title: "Create Online Event",
      icon: Globe,
      path: "/app/events/create",
      eventType: "online",
      isOnlineEvent: true,
      id: 2,
    },
    {
      title: "Create Hybrid Event",
      icon: Link2,
      path: "/app/events/create",
      eventType: "hybrid",
      isOnlineEvent: false,
      id: 3,
    },
    {
      title: "Create Waitlist",
      icon: ClipboardList,
      path: "/app/events/create",
      eventType: "waitlist",
      isOnlineEvent: false,
      id: 4,
    },
  ];

  const handleEventTypeSelect = (
    path: string,
    eventType: EventTypeOption,
    isOnlineEvent: boolean,
  ) => {
    setCreateEventDialogOpen(false);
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
      to: path,
    });
  };

  const EventTypeOptionsList = () => (
    <div className="flex flex-col gap-3.5 w-full pt-3 pb-2">
      {eventTypeOptions.map((option) => (
        <Button
          key={option.id}
          variant="accent"
          className="w-full h-13 justify-center gap-3 px-6 rounded-full bg-[#7A114F] hover:bg-[#660e42] text-white shadow-sm active:scale-[0.99] transition-all"
          onClick={() =>
            handleEventTypeSelect(
              option.path,
              option.eventType,
              option.isOnlineEvent,
            )
          }
        >
          <option.icon className="w-5 h-5 shrink-0" strokeWidth={2.25} />
          <span className="font-bold text-sm sm:text-base">{option.title}</span>
        </Button>
      ))}
    </div>
  );

  // Mobile: Drawer
  const CreateEventDrawer = () => (
    <Drawer
      open={createEventDialogOpen}
      onOpenChange={setCreateEventDialogOpen}
    >
      <DrawerTrigger asChild>
        <Button
          variant="accent"
          className="rounded-full px-5 h-12 shadow bg-accent-900 w-full"
        >
          <CalendarPlus2 /> <span>Create Event</span>
        </Button>
      </DrawerTrigger>
      <DrawerContent className="rounded-t-[32px] bg-white px-5 pb-8 pt-2">
        <DrawerHeader>
          <DrawerTitle className="text-center text-primary font-extrabold text-xl">
            Choose Event Type
          </DrawerTitle>
        </DrawerHeader>
        <div className="px-1">
          <EventTypeOptionsList />
        </div>
      </DrawerContent>
    </Drawer>
  );

  // Desktop: Dialog
  const CreateEventDialog = () => (
    <Dialog
      open={createEventDialogOpen}
      onOpenChange={setCreateEventDialogOpen}
    >
      <DialogTrigger asChild>
        <Button
          variant="accent"
          className="rounded-full px-5 h-12 shadow bg-accent-900 w-full"
        >
          <CalendarPlus2 /> <span>Create Event</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-3xl p-7 bg-white border-0 shadow-2xl [&>button]:hidden">
        <DialogHeader>
          <DialogTitle className="text-center text-primary font-extrabold text-xl">
            Choose Event Type
          </DialogTitle>
        </DialogHeader>
        <EventTypeOptionsList />
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="fixed right-5 bottom-20 flex flex-col items-end space-y-5 z-10">
      <AnimatePresence>
        {extended && (
          <motion.div
            className="flex flex-col items-end justify-center space-y-2.5 rounded"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {allActions.map((action) => {
              // Special handling for Create Event button (opens dialog instead of direct link)
              if (action.isDialogTrigger) {
                return (
                  <motion.div
                    initial={{
                      y: 20 * action.id,
                      opacity: 0,
                    }}
                    animate={{
                      y: 0,
                      opacity: 1,
                    }}
                    exit={{
                      y: 20 * action.id,
                      opacity: 0,
                    }}
                    transition={{
                      type: "spring",
                    }}
                    key={action.id}
                    className="w-full"
                  >
                    {isDesktop ? <CreateEventDialog /> : <CreateEventDrawer />}
                  </motion.div>
                );
              }

              // Regular action buttons (direct links)
              return (
                <motion.div
                  initial={{
                    y: 20 * action.id,
                    opacity: 0,
                  }}
                  animate={{
                    y: 0,
                    opacity: 1,
                  }}
                  exit={{
                    y: 20 * action.id,
                    opacity: 0,
                  }}
                  transition={{
                    type: "spring",
                  }}
                  key={action.id}
                >
                  <Link
                    to={action.path}
                    className={cn(
                      buttonVariants({
                        variant: "accent",
                        className:
                          "rounded-full px-5 h-12 shadow bg-accent-900",
                      }),
                    )}
                  >
                    <action.icon /> <span>{action.title}</span>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        className={cn(
          "rounded-full transition-all shadow-none primary-box-shadow-hidden w-12 h-12 z-10",
          extended ? "rotate-180 bg-rose-600" : "bg-accent",
        )}
        onClick={() => setExtended(!extended)}
        size="sm"
      >
        {extended ? <X /> : <Plus />}
      </Button>
    </div>
  );
}
