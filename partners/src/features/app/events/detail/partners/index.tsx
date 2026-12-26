import { useState } from "react";
import { useParams } from "@tanstack/react-router";
import { useEventDetailsQuery } from "../../hooks/query";
import { Fragment } from "react/jsx-runtime";
import { Header } from "@/features/app/global/header";
import { Plus, Trash2 } from "lucide-react";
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

const EventCharityPartners = () => {
  const { id } = useParams({
    strict: false,
  });

  const { data: event } = useEventDetailsQuery({
    id,
  });
  const { canEditEvent } = usePermissions();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newPartnerName, setNewPartnerName] = useState("");
  const { mutateAsync: updateCharityPartners, isPending: isSaving } =
    useUpdateCharityPartnersMutation(id || "");

  const organizations = (event?.fundRaiser?.recipientCharities || []).filter(
    (o) => typeof o === "string" && o.trim().length > 0,
  );

  const handleTogglePartner = async (partnerName: string) => {
    const isOrgPresent = organizations.some(
      (partner) => partner === partnerName,
    );
    const newData = isOrgPresent
      ? organizations.filter((partner) => partner !== partnerName)
      : [...organizations, partnerName];
    await updateCharityPartners(newData);
  };

  const handleAddPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPartnerName.trim();
    if (!trimmed) {
      toast.error("Please enter a charity partner name");
      return;
    }
    const isOrgPresent = organizations.some((partner) => partner === trimmed);
    if (isOrgPresent) {
      toast.info("This charity partner is already added");
      return;
    }
    try {
      await handleTogglePartner(trimmed);
      setNewPartnerName("");
      setIsAddOpen(false);
    } catch {
      // handled by mutation
    }
  };

  return (
    <Fragment>
      <Header
        header={{
          title: "Charity Partners",
          position: "inline",
        }}
      />
      <ul className="space-y-3">
        {organizations.map((org, index) => {
          return (
            <li
              key={index}
              className="px-3 py-4 shadow rounded-2xl flex items-center justify-between space-x-2.5 bg-white"
            >
              <div className="flex items-start space-x-2.5">
                <div>
                  <h5 className="text-sm font-extrabold text-primary">{org}</h5>
                </div>
              </div>
              {canEditEvent && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleTogglePartner(org)}
                  className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-50"
                  title={`Remove ${org}`}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {canEditEvent && id && (
        <div className="pt-4">
          <Button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="w-full rounded-full font-bold flex items-center justify-center gap-2"
            size="lg"
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Add Charity Partner</span>
          </Button>
        </div>
      )}

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-lg font-extrabold text-primary">
              Add Charity Partner
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddPartner} className="space-y-4 pt-1">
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
                onClick={() => setIsAddOpen(false)}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button type="submit" isPending={isSaving}>
                Add Partner
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Fragment>
  );
};

export default EventCharityPartners;
