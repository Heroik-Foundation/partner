import { Button, buttonVariants } from "@/modules/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/modules/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/modules/ui/dialog";
import { Input } from "@/modules/ui/input";
import { Label } from "@/modules/ui/label";
import { toast } from "sonner";
import {
  getActiveSession,
  setActiveSession,
  removeSession,
  clearAllSessions,
  getAllSessions,
  subscribeToSessions,
  Session,
} from "@/lib/session";
import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAddSessionMutation } from "./hooks";
import { Header } from "../../global/header";
import { truncateText } from "@/helpers/text";
import { ChevronUpCircle, PlusCircle, Share2, Trash2 } from "lucide-react";
import { FormPassword } from "@/features/auth/global/form";

import { motion, PanInfo } from "motion/react";
import { ManageProfileMenu } from "./modules/menu";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { usePermissions } from "@/hooks/use-permissions";
import { RoleBadge } from "@/modules/units/badge/role-badge";
import { useUserPropertiesQuery } from "../../global/hooks/query";
import { ShareDialog } from "@/modules/units/page/share";

interface SwipeableSessionItemProps {
  session: {
    email: string;
    name: string;
    photoUrl?: string;
  };
  onSwitch: (email: string) => void;
  onRemove: (email: string) => void;
}

function SwipeableSessionItem({
  session,
  onSwitch,
  onRemove,
}: SwipeableSessionItemProps) {
  const [isSwiping, setIsSwiping] = useState(false);
  const [dragX, setDragX] = useState(0);
  const DELETE_THRESHOLD = 150;

  const handleDragEnd = (_event: any, info: PanInfo) => {
    const swipeDistance = Math.abs(info.offset.x);

    if (swipeDistance > DELETE_THRESHOLD) {
      onRemove(session.email);
    }

    setDragX(0);
    setTimeout(() => setIsSwiping(false), 0);
  };

  const handleDrag = (_event: any, info: PanInfo) => {
    setDragX(info.offset.x);
    if (Math.abs(info.offset.x) > 6) {
      setIsSwiping(true);
    }
  };

  const handleClick = () => {
    if (!isSwiping && Math.abs(dragX) < 10) {
      onSwitch(session.email);
    }
  };

  return (
    <div className="relative overflow-hidden">
      <motion.div
        className="absolute inset-0 bg-rose-500 flex items-center justify-end pr-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: Math.min(Math.abs(dragX) / DELETE_THRESHOLD, 1) }}
        transition={{ duration: 0.15, ease: "easeOut" }}
      >
        <Trash2 className="h-5 w-5 text-white" />
      </motion.div>

      {/* Swipeable item */}
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.1}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        style={{ x: dragX }}
        animate={{ x: dragX }}
        transition={{ type: "spring", stiffness: 400, damping: 35 }}
        whileTap={{ cursor: "grabbing" }}
        className="relative bg-background cursor-grab active:cursor-grabbing"
        onClick={handleClick}
      >
        <div className="flex p-3.5 items-center justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-10 w-10">
              <AvatarImage
                src={
                  session.photoUrl ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${session.name}`
                }
              />
              <AvatarFallback>{session.name[0]}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{session.name}</p>
              <p className="text-xs font-medium text-muted-foreground">
                {truncateText(session.email, 25)}
              </p>
            </div>
          </div>

          {/* Swipe indicator */}
          <motion.div
            className="flex items-center gap-1 text-muted-foreground"
            initial={{ opacity: 0.5 }}
            animate={{
              opacity: isSwiping ? 0 : 0.5,
              x: isSwiping ? 10 : 0,
            }}
            transition={{ duration: 0.2 }}
          >
            <div className="h-1 w-1 rounded-full bg-muted-foreground" />
            <div className="h-1 w-1 rounded-full bg-muted-foreground" />
            <div className="h-1 w-1 rounded-full bg-muted-foreground" />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export function ManageProfiles() {
  const [sessions, setSessions] = useState<Session[]>(() => getAllSessions());
  const [activeSession, setActiveSessionState] = useState<Session | null>(() =>
    getActiveSession(),
  );
  const { mutate: addSession, isPending } = useAddSessionMutation();
  const { navigate } = useRouter();
  const {
    displayName,
    roleTag,
    canUpdateUserInfo,
    canManagePassword,
  } = usePermissions();
  const { data: user } = useUserPropertiesQuery();
  const profileShareUrl = user?.slug
    ? `https://${user.slug}.host.hiroek.io`
    : user?._id
      ? `https://events.hiroek.io/user/${user._id}`
      : "";

  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const refreshSessions = () => {
    setSessions(getAllSessions());
    setActiveSessionState(getActiveSession());
  };

  useEffect(() => {
    refreshSessions();
    return subscribeToSessions(refreshSessions);
  }, []);

  const otherSessions = sessions.filter(
    (s) =>
      s.email.trim().toLowerCase() !==
      activeSession?.email?.trim().toLowerCase(),
  );

  const handleAddAccount = () => {
    if (!email || !password) {
      toast.error("Please enter both email and password");
      return;
    }

    addSession(
      { email: email.trim(), password: password.trim() },
      {
        onSuccess: () => {
          refreshSessions();
          setDialogOpen(false);
          setEmail("");
          setPassword("");
          toast.success("Account added successfully", {
            id: "account-added-success",
          });
        },
      },
    );
  };

  const handleSwitchAccount = async (sessionEmail: string) => {
    await queryClient.cancelQueries();
    const success = setActiveSession(sessionEmail);
    if (success) {
      queryClient.clear();
      refreshSessions();
      toast.success("Switched account");
      navigate({ to: "/app" });
    } else {
      toast.error("Unable to switch account");
    }
  };

  const handleRemoveAccount = (sessionEmail: string) => {
    if (isDeleting === sessionEmail) return;

    setIsDeleting(sessionEmail);

    if (sessions.length === 1) {
      clearAllSessions();
      queryClient.clear();
      toast.success("Logged out");
      navigate({ to: "/auth/login" });
      return;
    }

    setTimeout(() => {
      const wasActive =
        activeSession?.email.trim().toLowerCase() ===
        sessionEmail.trim().toLowerCase();
      removeSession(sessionEmail);
      refreshSessions();
      if (wasActive) {
        queryClient.clear();
      }
      toast.success(
        wasActive ? "Logged out of this account" : "Account removed",
      );
      setIsDeleting(null);
    }, 300);
  };

  return (
    <div className="bg-background space-y-5">
      <Header
        header={{
          title: "",
          position: "inline",
        }}
        {...(profileShareUrl
          ? {
            addOns: {
              content: (
                <ShareDialog
                  dialogTitle="Share this profile"
                  title={user?.name || displayName || activeSession?.name}
                  description={user?.bio}
                  url={profileShareUrl}
                  trigger={
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="rounded-xl"
                      title="Share profile"
                    >
                      <Share2 size={16} />
                    </Button>
                  }
                />
              ),
            },
          }
          : {})}
      />

      <div className="flex flex-col items-center space-y-2.5 text-center">
        <img
          src={
            activeSession?.photoUrl ||
            `https://api.dicebear.com/7.x/initials/svg?seed=${activeSession?.name}`
          }
          alt="User avatar"
          className="w-20 h-20 rounded-full object-fit object-center"
        />
        <div className="flex items-center gap-2">
          <p className="text-lg font-semibold text-primary">
            Hi, {truncateText(String(displayName || activeSession?.name || "User"))}!
          </p>
          <RoleBadge role={roleTag} size="sm" />
        </div>

        {canUpdateUserInfo ? (
          <Button
            onClick={() => {
              navigate({
                to: "/app/profile",
              });
            }}
            variant={"accent"}
            className="rounded-full"
          >
            Manage Your Creator Account
          </Button>
        ) : (
          <div className="text-xs font-semibold text-primary/50 bg-primary/5 px-4 py-2 rounded-full border border-primary/10">
            Account details are managed by the account owner
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-primary/10">
        <div className="p-5 flex items-center justify-between">
          <span className="font-semibold text-primary">Switch account</span>
          <ChevronUpCircle className="fill-primary stroke-white" />
        </div>

        {otherSessions.length > 0 && (
          <ul className="">
            {otherSessions.map((session) => (
              <motion.li
                className="border-y border-white first:border-b-0 last:border-y-0"
                key={session.email}
                layout
                initial={{ opacity: 0, y: -20 }}
                animate={{
                  opacity: isDeleting === session.email ? 0 : 1,
                  scale: isDeleting === session.email ? 0.9 : 1,
                }}
                exit={{ opacity: 0, height: 0 }}
                transition={{
                  opacity: { duration: 0.3 },
                  scale: { duration: 0.2 },
                }}
              >
                <SwipeableSessionItem
                  session={session}
                  onSwitch={handleSwitchAccount}
                  onRemove={handleRemoveAccount}
                />
              </motion.li>
            ))}
          </ul>
        )}

        {canManagePassword && (
          <button
            onClick={() => {
              setDrawerOpen(true);
            }}
            className="border p-5 bg-white rounded-b-2xl w-full flex items-center gap-2"
          >
            <PlusCircle className="fill-primary stroke-white" />

            <span className="text-primary font-semibold">
              Add Another Creator Account
            </span>
          </button>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-primary font-semibold">
              Add another account
            </DialogTitle>
            <DialogDescription className="font-semibold text-primary/50">
              Add an existing account to your profiles
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="add-email">Email</Label>
              <Input
                id="add-email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-password">Password</Label>
              <FormPassword
                id="add-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter"}
              />
              <Link
                to="/auth/recovery"
                className={cn(
                  buttonVariants({
                    variant: "ghost",
                  }),
                  "p-0 h-4 text-primary/50",
                )}
              >
                Forgot Password ?
              </Link>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button
              className="w-full"
              variant="outline"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="w-full"
              onClick={handleAddAccount}
              isPending={isPending}
            >
              Add account
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ManageProfileMenu
        open={drawerOpen}
        setOpen={setDrawerOpen}
        primaryCTAFn={() => {
          navigate({
            to: "/auth/signup",
          });
        }}
        secondaryCTAFn={() => {
          setDrawerOpen(false);
          setDialogOpen(true);
        }}
      />
    </div>
  );
}

export default ManageProfiles;
