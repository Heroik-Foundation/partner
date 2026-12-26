import React, { useState } from "react";
import { ChevronLeft, Edit3, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  useEventFormStore,
  HeadlinerState,
} from "@/features/app/global/hooks/logic";
import { UploadPhotoBox } from "@/modules/units/form/upload-photo-box";
import { fileToDataUrl } from "@/helpers/file";
import { cn } from "@/lib/utils";

interface HeadlinerDetailsProps {
  onBack: () => void;
  onSubmit: () => void;
}

export const HeadlinerDetails: React.FC<HeadlinerDetailsProps> = ({
  onBack,
  onSubmit,
}) => {
  const { formState, updateForm } = useEventFormStore();

  const initialHeadliners =
    formState.headliners && formState.headliners.length > 0
      ? formState.headliners
      : [];
  const lastHeadlinerIndex =
    initialHeadliners.length > 0 ? initialHeadliners.length - 1 : null;
  const lastHeadliner =
    lastHeadlinerIndex !== null
      ? initialHeadliners[lastHeadlinerIndex]
      : undefined;

  const [headliners, setHeadliners] =
    useState<HeadlinerState[]>(initialHeadliners);

  // Track which saved headliner is currently being edited (null = creating new)
  const [editingIndex, setEditingIndex] = useState<number | null>(
    lastHeadlinerIndex,
  );
  const [photo, setPhoto] = useState<File | string | undefined>(
    lastHeadliner?.image,
  );
  const [name, setName] = useState(lastHeadliner?.name || "");
  const [description, setDescription] = useState(
    lastHeadliner?.description || "",
  );

  const resetDraft = () => {
    setEditingIndex(null);
    setName("");
    setDescription("");
    setPhoto(undefined);
  };

  const saveCurrentHeadliner = (
    showToast = true,
  ): { saved: boolean; updated: HeadlinerState[] } => {
    const validName = name.trim();

    if (!validName && !description.trim() && !photo) {
      return { saved: false, updated: headliners };
    }

    if (!validName) {
      if (showToast) toast.error("Please enter headliner name");
      return { saved: false, updated: headliners };
    }

    const newHeadliner: HeadlinerState = {
      name: validName,
      description: description.trim(),
      ...(photo ? { image: photo } : {}),
    };

    let updated: HeadlinerState[];
    if (
      editingIndex !== null &&
      editingIndex >= 0 &&
      editingIndex < headliners.length
    ) {
      updated = [...headliners];
      updated[editingIndex] = newHeadliner;
    } else {
      updated = [...headliners, newHeadliner];
    }

    setHeadliners(updated);
    updateForm("headliners", updated);

    return { saved: true, updated };
  };

  const handleAddMoreHeadliner = () => {
    const { saved } = saveCurrentHeadliner(true);
    if (!saved) return;

    toast.success(
      editingIndex !== null
        ? "Headliner updated! You can add another one."
        : "Headliner added! You can add another one.",
    );
    resetDraft();
  };

  const handleEditHeadliner = (index: number) => {
    const hl = headliners[index];
    if (!hl) return;
    setEditingIndex(index);
    setName(hl.name || "");
    setDescription(hl.description || "");
    setPhoto(hl.image);
  };

  const handleDeleteHeadliner = (index: number) => {
    const removed = headliners[index];
    const updated = headliners.filter((_, i) => i !== index);
    setHeadliners(updated);
    updateForm("headliners", updated);

    if (editingIndex === index) {
      resetDraft();
    } else if (editingIndex !== null && index < editingIndex) {
      setEditingIndex(editingIndex - 1);
    }

    if (removed) {
      toast.info(`Removed ${removed.name}`);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let finalHeadliners = headliners;
    if (name.trim() || description.trim() || photo) {
      const { saved, updated } = saveCurrentHeadliner(true);
      if (!saved) return;
      finalHeadliners = updated;
    }

    if (finalHeadliners.length === 0) {
      toast.error("Please enter headliner name");
      return;
    }

    updateForm("headliners", finalHeadliners);
    onSubmit();
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 sm:px-0 flex flex-col justify-between min-h-[calc(100vh-120px)] pb-8">
      <div className="space-y-5">
        {/* Responsive Header: Back button + Centered Title */}
        <div className="relative flex items-center justify-center pt-2">
          <button
            type="button"
            onClick={onBack}
            className="absolute left-0 z-10 w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shadow-xs"
            title="Back"
          >
            <ChevronLeft size={22} />
          </button>

          <h1 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight text-center px-12">
            Add headliner
          </h1>
        </div>

        {/* Right-aligned action button row below header */}
        <div className="flex items-center justify-end gap-2">
          {editingIndex !== null && (
            <button
              type="button"
              onClick={resetDraft}
              className="h-9 px-3 rounded-lg border border-zinc-200 bg-white text-zinc-600 text-xs font-bold hover:bg-zinc-50 active:scale-95 transition-all cursor-pointer"
            >
              Cancel edit
            </button>
          )}
          <button
            type="button"
            onClick={handleAddMoreHeadliner}
            className="h-9 px-3.5 rounded-lg bg-primary text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shadow-xs"
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>
              {editingIndex !== null ? "Save & add new" : "Add headliner"}
            </span>
          </button>
        </div>

        {/* Saved Headliners List (only items not currently in the input fields) */}
        {(() => {
          const otherHeadliners = headliners
            .map((hl, idx) => ({ hl, idx }))
            .filter(({ idx }) => idx !== editingIndex);
          if (otherHeadliners.length === 0) return null;
          return (
            <div className="space-y-2.5">
              <span className="text-xs font-extrabold text-primary/70 uppercase tracking-wide block">
                Saved Headliners ({otherHeadliners.length})
              </span>
              <div className="space-y-2">
                {otherHeadliners.map(({ hl, idx }) => {
                  const isActive = editingIndex === idx;
                const thumbUrl =
                  hl.image instanceof Blob
                    ? URL.createObjectURL(hl.image)
                    : typeof hl.image === "string" && hl.image
                      ? hl.image
                      : undefined;

                return (
                  <div
                    key={idx}
                    className={cn(
                      "p-3 rounded-2xl border bg-white shadow-xs transition-all flex items-center justify-between gap-3",
                      isActive
                        ? "border-primary ring-2 ring-primary/15"
                        : "border-zinc-200",
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {thumbUrl && (
                        <img
                          src={thumbUrl}
                          alt={hl.name}
                          className="w-11 h-11 rounded-xl object-cover shrink-0 bg-zinc-100 border border-zinc-100"
                        />
                      )}
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-sm text-primary truncate">
                            {hl.name}
                          </h4>
                          {isActive && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary shrink-0">
                              Editing
                            </span>
                          )}
                        </div>
                        {hl.description && (
                          <p className="text-xs text-zinc-500 truncate">
                            {hl.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditHeadliner(idx)}
                        className="h-8 px-2.5 rounded-lg bg-primary/10 text-primary text-xs font-bold inline-flex items-center gap-1 hover:bg-primary/20 transition-colors cursor-pointer"
                        title={`Edit ${hl.name}`}
                      >
                        <Edit3 size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteHeadliner(idx)}
                        className="h-8 w-8 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                        title={`Delete ${hl.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          );
        })()}

        {/* Form Content */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            {editingIndex !== null && (
              <span className="text-xs font-extrabold text-primary block">
                Editing Headliner
              </span>
            )}
            <UploadPhotoBox
              value={photo}
              onChange={async (val) => {
                if (val instanceof File) {
                  try {
                    const dataUrl = await fileToDataUrl(val);
                    setPhoto(dataUrl);
                    return;
                  } catch {
                    // fallback to File
                  }
                }
                setPhoto(val);
              }}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-primary block">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className="w-full h-12 px-4 rounded-xl border border-zinc-200 bg-white text-sm sm:text-base font-medium text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-primary block">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              className="w-full p-4 rounded-2xl border border-zinc-200 bg-white text-sm font-medium text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-xs resize-none"
            />
          </div>
        </div>
      </div>

      {/* Bottom Submit Button */}
      <div className="pt-8">
        <button
          type="button"
          onClick={handleFormSubmit}
          className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-base hover:bg-primary/95 active:scale-[0.99] transition-all cursor-pointer shadow-md"
        >
          Submit
        </button>
      </div>
    </div>
  );
};
