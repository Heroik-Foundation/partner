"use client";

import { useState } from "react";
import { Link } from "@tanstack/react-router";
import eyeIcon from "../assets/eye.svg";
import messagesIcon from "../assets/messages.svg";
import dashboardIcon from "../assets/dashboard.svg";
import { CurrencyCode, CurrencyCodeEnum } from "@/stores/currency";
import { MarkdownPreview } from "@/modules/ui/markdown-preview";
import { Plus, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/modules/ui/dialog";
import { Input } from "@/modules/ui/input";
import { Button } from "@/modules/ui/button";
import { useUpdateCharityPartnersMutation } from "../hooks/mutation";
import { usePermissions } from "@/hooks/use-permissions";
import { toast } from "sonner";

type InfoProps = {
  id: string;
  description: string;
  startDate: string;
  organizations?: string[];
  currency: CurrencyCode;
  isWaitlist?: boolean;
};

export default function Info(props: InfoProps) {
  const { id, description, organizations = [], currency, isWaitlist = false } = props;
  const { canEditEvent } = usePermissions();
  const [isCharityModalOpen, setIsCharityModalOpen] = useState(false);
  const [newPartnerName, setNewPartnerName] = useState("");
  const { mutateAsync: updateCharityPartners, isPending: isSavingPartner } =
    useUpdateCharityPartnersMutation(id);

  const validOrganizations = Array.isArray(organizations)
    ? organizations.filter((o) => typeof o === "string" && o.trim().length > 0)
    : [];
  const isFundraiser = validOrganizations.length >= 1;

  const handleTogglePartner = async (partnerName: string) => {
    const initialData = validOrganizations;
    const isOrgPresent = initialData.some((partner) => partner === partnerName);
    const newData = isOrgPresent
      ? initialData.filter((partner) => partner !== partnerName)
      : [...initialData, partnerName];
    await updateCharityPartners(newData);
  };

  const handleAddPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPartnerName.trim();
    if (!trimmed) {
      toast.error("Please enter a charity partner name");
      return;
    }
    const isOrgPresent = validOrganizations.some(
      (partner) => partner === trimmed,
    );
    if (isOrgPresent) {
      toast.info("This charity partner is already added");
      return;
    }
    try {
      await handleTogglePartner(trimmed);
      setNewPartnerName("");
      setIsCharityModalOpen(false);
    } catch {
      // handled by mutation
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Action Buttons Row */}
      <div className="w-full grid grid-cols-2 gap-3">
        <Link
          className="h-12 px-3 rounded-xl bg-primary text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:bg-primary/95 active:scale-[0.99] transition-all"
          to="/app/events/$id/dashboard"
          params={{ id }}
          search={{ currency: currency as CurrencyCodeEnum }}
        >
          <img src={dashboardIcon} alt="" className="w-4 h-4 shrink-0" />
          <span className="truncate">Event Dashboard</span>
        </Link>
        <Link
          to="/app/events/$id/messages"
          className="h-12 px-3 rounded-xl bg-primary text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:bg-primary/95 active:scale-[0.99] transition-all"
          params={{ id }}
        >
          <img src={messagesIcon} alt="" className="w-4 h-4 shrink-0" />
          <span className="truncate">Event Messages</span>
        </Link>
      </div>

      {/* About Event */}
      <div className="space-y-2.5 text-left">
        <div className="flex items-center justify-center">
          <h5 className="text-xs px-3.5 py-1 rounded-lg bg-primary/15 text-primary font-extrabold inline-flex">
            About Event
          </h5>
        </div>

        <MarkdownPreview
          content={description || ""}
          className="text-left text-xs sm:text-sm font-semibold text-primary leading-relaxed max-w-md mx-auto"
        />
      </div>

      {/* Charity Partners */}
      {!isWaitlist && (isFundraiser || canEditEvent) && (
        <div className="flex flex-col items-center gap-3 pt-1">
          <h5 className="text-xs px-3.5 py-1 rounded-lg bg-primary/15 text-primary font-extrabold inline-flex w-fit">
            Charity Partner (s)
          </h5>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {isFundraiser && (
              <Link
                to="/app/events/$id/partners"
                params={{ id }}
                className="font-bold text-xs rounded-full bg-primary py-3 px-5 w-fit text-white inline-flex items-center space-x-2 shadow-xs hover:bg-primary/95 active:scale-98 transition-all"
              >
                <span>View Charity Partners</span>
                <img src={eyeIcon} alt="" className="w-4 h-4" />
              </Link>
            )}
            {canEditEvent && (
              <button
                type="button"
                onClick={() => setIsCharityModalOpen(true)}
                className="font-bold text-xs rounded-full bg-primary/10 text-primary py-3 px-5 w-fit inline-flex items-center gap-1.5 hover:bg-primary/20 active:scale-98 transition-all cursor-pointer"
              >
                <Plus size={14} strokeWidth={2.5} />
                <span>Add Charity Partner</span>
              </button>
            )}
          </div>
        </div>
      )}

      <Dialog open={isCharityModalOpen} onOpenChange={setIsCharityModalOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] max-w-md bg-white top-4 translate-y-0 max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold text-primary">
              Add Charity Partner
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddPartner} className="space-y-4 pt-1">
            {validOrganizations.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {validOrganizations.map((org) => (
                  <span
                    key={org}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold"
                  >
                    <span>{org}</span>
                    <button
                      type="button"
                      disabled={isSavingPartner}
                      onClick={() => handleTogglePartner(org)}
                      className="hover:text-rose-600 transition-colors cursor-pointer"
                      title={`Remove ${org}`}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <Input
              required
              placeholder="Enter charity partner name"
              value={newPartnerName}
              onChange={(e) => setNewPartnerName(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCharityModalOpen(false)}
                disabled={isSavingPartner}
              >
                Cancel
              </Button>
              <Button type="submit" isPending={isSavingPartner}>
                Add Partner
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
