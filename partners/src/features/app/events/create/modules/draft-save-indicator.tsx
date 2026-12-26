import { Check, Loader2 } from "lucide-react";
import { DraftAutoSaveStatus } from "../hooks/drafts";

export const DraftSaveIndicator = ({
  status,
  isSaving,
}: {
  status: DraftAutoSaveStatus;
  isSaving?: boolean;
}) => {
  const activeStatus = isSaving ? "saving" : status;
  if (activeStatus === "idle") return null;

  return (
    <div className="fixed top-3 right-3 z-50 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur px-3 py-1.5 text-xs font-semibold text-primary shadow-sm border border-primary/15">
      {activeStatus === "saving" && (
        <>
          <Loader2 size={13} className="animate-spin text-primary" />
          <span>Saving draft...</span>
        </>
      )}
      {activeStatus === "saved" && (
        <>
          <Check size={13} className="text-emerald-600" />
          <span className="text-emerald-700">Saved to draft</span>
        </>
      )}
      {activeStatus === "error" && (
        <span className="text-rose-600">Draft save failed</span>
      )}
    </div>
  );
};
