import React, { useState, useEffect } from "react";
import { ChevronLeft, Edit3, Plus, Check, XCircle } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/modules/ui/dialog";
import { toast } from "sonner";

interface CharityPartnerModalProps {
  open: boolean;
  onClose: () => void;
  partners: string[];
  onSave: (updatedPartners: string[]) => void;
}

export const CharityPartnerModal: React.FC<CharityPartnerModalProps> = ({
  open,
  onClose,
  partners,
  onSave,
}) => {
  const validExisting = partners.filter((p) => p.trim().length > 0);
  const [isEditing, setIsEditing] = useState(validExisting.length === 0);
  const [draftPartners, setDraftPartners] = useState<string[]>(
    validExisting.length > 0 ? validExisting : [""],
  );

  useEffect(() => {
    if (open) {
      const cleaned = partners.filter((p) => p.trim().length > 0);
      setDraftPartners(cleaned.length > 0 ? cleaned : [""]);
      setIsEditing(cleaned.length === 0);
    }
  }, [partners, open]);

  const handleFieldChange = (index: number, value: string) => {
    setDraftPartners((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const handleAddField = () => {
    setDraftPartners((prev) => [...prev, ""]);
  };

  const handleRemoveField = (index: number) => {
    setDraftPartners((prev) => {
      if (prev.length <= 1) return [""];
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSave = () => {
    const cleaned = draftPartners
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    onSave(cleaned);
    toast.success("Charity partners updated");
    if (cleaned.length === 0) {
      onClose();
    } else {
      setIsEditing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-3xl bg-white border-0 shadow-2xl max-h-[90vh] flex flex-col [&>button]:hidden">
        <DialogTitle className="sr-only">
          {isEditing ? "Edit Charity Partners" : "Charity Partners"}
        </DialogTitle>

        <div className="overflow-y-auto p-6 space-y-5">
          {/* Top Navigation */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={
                isEditing && validExisting.length > 0
                  ? () => setIsEditing(false)
                  : onClose
              }
              className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shadow-xs"
              title="Back"
            >
              <ChevronLeft size={22} />
            </button>

            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="h-9 px-3.5 rounded-xl bg-primary/10 text-primary font-bold text-xs flex items-center gap-1.5 hover:bg-primary/20 active:scale-95 transition-all cursor-pointer"
              >
                <Edit3 size={14} />
                <span>Edit</span>
              </button>
            ) : (
              <span className="font-extrabold text-base text-primary">
                Update Charity Partners
              </span>
            )}
          </div>

          {!isEditing ? (
            <div className="space-y-4">
              <div>
                <span className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-lg inline-block">
                  Charity Partner (s)
                </span>
              </div>

              <div className="rounded-2xl border border-zinc-200 divide-y divide-zinc-100 bg-zinc-50/50">
                {validExisting.map((org, idx) => (
                  <div key={idx} className="p-3.5 flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary/15 text-primary text-xs font-extrabold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-sm text-primary break-words">
                      {org}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2.5">
                <label className="text-xs font-bold text-primary block">
                  Charity Partner Organisations
                </label>

                {draftPartners.map((org, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={org}
                      onChange={(e) => handleFieldChange(index, e.target.value)}
                      placeholder="Enter Organisation name"
                      className="flex-1 h-12 px-4 rounded-xl border border-zinc-200 text-sm font-bold text-zinc-900 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveField(index)}
                      className="shrink-0 p-1 text-rose-500 hover:opacity-80 cursor-pointer"
                      title="Remove organisation"
                    >
                      <XCircle size={20} className="fill-rose-500 stroke-white" />
                    </button>
                  </div>
                ))}

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleAddField}
                    className="text-xs font-bold text-primary inline-flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Plus size={14} strokeWidth={2.5} />
                    <span>Add Another Organisation</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleSave}
                  className="flex-1 py-3.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/95 active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Check size={16} />
                  <span>Save Changes</span>
                </button>
                <button
                  type="button"
                  onClick={
                    validExisting.length > 0 ? () => setIsEditing(false) : onClose
                  }
                  className="px-4 py-3.5 rounded-xl border border-zinc-200 text-zinc-600 font-bold text-sm hover:bg-zinc-50 active:scale-98 transition-all cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
