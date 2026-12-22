import { useState } from "react";
import { Copy, Mail, MessageSquare, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/modules/ui/dialog";
import { Button } from "@/modules/ui/button";
import {
  GuestInvitation,
  useEventGuestInvitationsQuery,
} from "../hooks/query";
import {
  useCreateGuestInvitationMutation,
  useDeleteGuestInvitationMutation,
} from "../hooks/mutation";

type GuestInvitationsModalProps = {
  open: boolean;
  onClose: () => void;
  eventId: string;
  eventName?: string;
};

function resolveInvitationUrl(
  inv: GuestInvitation | null | undefined,
  eventId: string,
): string {
  if (!inv) return "";
  const raw =
    inv.invitationLink ||
    inv.inviteLink ||
    inv.inviteUrl ||
    inv.invitationUrl ||
    inv.link ||
    inv.url ||
    (inv.code || inv.token || inv._id || inv.id
      ? `${window.location.origin}/invitation/${inv.code || inv.token || inv._id || inv.id}`
      : "");

  if (!raw) return "";
  try {
    const parsed = new URL(raw, window.location.origin);
    parsed.searchParams.set("eventid", eventId);
    return parsed.toString();
  } catch {
    const sep = raw.includes("?") ? "&" : "?";
    return `${raw}${sep}eventid=${encodeURIComponent(eventId)}`;
  }
}

export const GuestInvitationsModal = ({
  open,
  onClose,
  eventId,
  eventName,
}: GuestInvitationsModalProps) => {
  const {
    data: invitations = [],
    isPending: isLoading,
    refetch,
  } = useEventGuestInvitationsQuery(open ? eventId : undefined);
  const { mutateAsync: generateLink, isPending: isGenerating } =
    useCreateGuestInvitationMutation(eventId);
  const { mutateAsync: deleteInvitation, isPending: isDeleting } =
    useDeleteGuestInvitationMutation(eventId);

  const [selectedLink, setSelectedLink] = useState<string>("");

  const activeLink = selectedLink;

  const handleGenerate = async () => {
    const created = await generateLink();
    const url = resolveInvitationUrl(created, eventId);
    if (url) {
      setSelectedLink(url);
    }
  };

  const handleCopy = async (link: string) => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Invitation link copied");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleShareEmail = (link: string) => {
    if (!link) return;
    const subject = encodeURIComponent(
      `You're invited${eventName ? ` to ${eventName}` : ""}`,
    );
    const body = encodeURIComponent(
      `Claim your guest ticket here:\n${link}`,
    );
    window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
  };

  const handleShareMessage = async (link: string) => {
    if (!link) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: eventName || "Guest Invitation",
          text: `Claim your guest ticket${eventName ? ` for ${eventName}` : ""}:`,
          url: link,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopy(link);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          setSelectedLink("");
          onClose();
        }
      }}
    >
      <DialogContent className="w-[calc(100vw-2rem)] max-w-md max-h-[85vh] overflow-y-auto overflow-x-hidden bg-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-primary text-left">
            Create Guest Ticket
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-1 min-w-0">
          <Button
            type="button"
            onClick={handleGenerate}
            isPending={isGenerating}
            className="w-fit px-5 font-bold"
          >
            Generate Link
          </Button>

          {/* Private Invitation Link Card */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5 space-y-4 shadow-xs min-w-0 overflow-hidden">
            <h3 className="text-lg font-extrabold text-zinc-900">
              Private Invitation Link
            </h3>
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
              Guests who use this link will be prompted to sign in and claim
              their ticket. They can view their entrance pass directly in the
              app after registration.
            </p>

            {activeLink ? (
              <>
                <div className="w-full min-w-0 rounded-xl border border-primary/25 bg-zinc-50 px-3 py-2.5 text-xs sm:text-sm text-zinc-700 truncate select-all">
                  {activeLink}
                </div>

                <Button
                  type="button"
                  onClick={() => handleCopy(activeLink)}
                  className="w-full font-bold flex items-center justify-center gap-2"
                  size="lg"
                >
                  <Copy size={16} />
                  <span>Copy Link</span>
                </Button>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-100 text-xs font-semibold text-zinc-700">
                  <button
                    type="button"
                    onClick={() => handleShareEmail(activeLink)}
                    className="inline-flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer"
                  >
                    <Mail size={15} />
                    <span>Share via Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShareMessage(activeLink)}
                    className="inline-flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer"
                  >
                    <MessageSquare size={15} />
                    <span>Send via Message</span>
                  </button>
                </div>
              </>
            ) : (
              <p className="text-xs text-zinc-400">
                {isLoading
                  ? "Loading invitation links..."
                  : "Click Generate Link to create a private guest invitation."}
              </p>
            )}
          </div>

          {/* Existing Invitations List */}
          {invitations.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-primary/70 uppercase tracking-wide">
                Generated Links ({invitations.length})
              </h4>
              <div className="rounded-xl border border-zinc-200 divide-y divide-zinc-100 overflow-hidden">
                {invitations.map((inv, idx) => {
                  const url = resolveInvitationUrl(inv, eventId);
                  const invitationId = inv.id || inv._id || inv.invitationId || "";
                  return (
                    <div
                      key={invitationId || idx}
                      className="p-3 flex items-center justify-between gap-2 bg-white min-w-0"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedLink(url)}
                        className="block w-full min-w-0 flex-1 text-xs text-zinc-700 overflow-hidden text-ellipsis whitespace-nowrap text-left hover:text-primary cursor-pointer"
                        title={url}
                      >
                        {url || invitationId}
                      </button>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopy(url)}
                          className="p-1.5 rounded-lg text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                          title="Copy link"
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting || !invitationId}
                          onClick={async () => {
                            await deleteInvitation(invitationId);
                            if (selectedLink === url) {
                              setSelectedLink("");
                            }
                            await refetch();
                          }}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-50"
                          title="Delete invitation"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
