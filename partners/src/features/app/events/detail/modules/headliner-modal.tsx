import React, { useState, useEffect } from "react";
import { ChevronLeft, Edit3, Trash2, Check, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/modules/ui/dialog";
import { EventHeadliner } from "@/features/app/global/types";
import { UploadPhotoBox } from "@/modules/units/form/upload-photo-box";
import { toast } from "sonner";

export type EditableHeadliner = {
  name: string;
  description?: string;
  image?: File | string;
};

interface EventHeadlinerModalProps {
  open: boolean;
  onClose: () => void;
  headliner: EventHeadliner | null;
  isNew?: boolean;
  canEdit?: boolean;
  isSaving?: boolean;
  onSave?: (updated: EditableHeadliner) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
}

export const EventHeadlinerModal: React.FC<EventHeadlinerModalProps> = ({
  open,
  onClose,
  headliner,
  isNew = false,
  canEdit = false,
  isSaving = false,
  onSave,
  onDelete,
}) => {
  const [isEditing, setIsEditing] = useState(isNew);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | string | undefined>(undefined);

  useEffect(() => {
    if (open) {
      if (isNew) {
        setName("");
        setDescription("");
        setPhoto(undefined);
        setIsEditing(true);
      } else if (headliner) {
        setName(headliner.name || "");
        setDescription(headliner.description || "");
        setPhoto(headliner.image || headliner.photo);
        setIsEditing(false);
      }
    }
  }, [headliner, isNew, open]);

  if (!isNew && !headliner) return null;

  const photoUrl =
    photo instanceof Blob
      ? URL.createObjectURL(photo)
      : typeof photo === "string" && photo
        ? photo
        : "/image/input-preview.jpg";

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Please enter a headliner name");
      return;
    }

    if (onSave) {
      await onSave({
        name: name.trim(),
        description: description.trim(),
        image: photo,
      });
      if (isNew) {
        onClose();
      } else {
        setIsEditing(false);
      }
    }
  };

  const handleDelete = async () => {
    if (onDelete) {
      await onDelete();
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && !isSaving && onClose()}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-3xl bg-white border-0 shadow-2xl max-h-[90vh] flex flex-col [&>button]:hidden">
        <DialogTitle className="sr-only">
          {isNew
            ? "Add Headliner"
            : isEditing
              ? "Edit Headliner"
              : headliner?.name}
        </DialogTitle>

        <div className="overflow-y-auto p-6 space-y-5">
          {/* Top Navigation */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={isSaving}
              onClick={
                isEditing && !isNew ? () => setIsEditing(false) : onClose
              }
              className="w-11 h-8 rounded-lg bg-primary text-white flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shadow-sm disabled:opacity-50"
              title="Back"
            >
              <ChevronLeft size={20} strokeWidth={2.5} />
            </button>

            {!isEditing ? (
              canEdit && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => setIsEditing(true)}
                    className="h-8 px-3 rounded-lg bg-primary/10 text-primary font-bold text-xs flex items-center gap-1.5 hover:bg-primary/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Edit3 size={14} />
                    <span>Edit</span>
                  </button>
                  {onDelete && (
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={handleDelete}
                      className="h-8 w-8 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-all cursor-pointer disabled:opacity-50"
                      title="Delete headliner"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              )
            ) : (
              <span className="font-extrabold text-base text-primary">
                {isNew ? "Add Headliner" : "Edit Headliner"}
              </span>
            )}
          </div>

          {!isEditing ? (
            <div className="space-y-4">
              <div className="w-full h-72 sm:h-80 rounded-3xl overflow-hidden bg-zinc-100 shadow-xs border border-zinc-100">
                <img
                  src={photoUrl}
                  alt={headliner?.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <span className="bg-primary text-white text-xs font-bold px-5 py-2.5 rounded-lg inline-block">
                  Headliner
                </span>
              </div>

              <h2 className="text-2xl font-black text-primary tracking-tight">
                {headliner?.name}
              </h2>

              {headliner?.description && (
                <p className="text-sm font-medium text-zinc-700 leading-relaxed whitespace-pre-line pb-2">
                  {headliner.description}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-primary block">
                  Photo
                </label>
                <UploadPhotoBox value={photo} onChange={setPhoto} />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-primary block">
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Headliner Name"
                  className="w-full h-12 px-4 rounded-xl border border-zinc-200 text-sm font-bold text-zinc-900 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-primary block">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Headliner Description"
                  className="w-full p-3.5 rounded-xl border border-zinc-200 text-sm font-medium text-zinc-800 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSave}
                  className="flex-1 py-3.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/95 active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer disabled:opacity-60"
                >
                  {isSaving ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Check size={16} />
                  )}
                  <span>{isNew ? "Add Headliner" : "Save Changes"}</span>
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={isNew ? onClose : () => setIsEditing(false)}
                  className="px-4 py-3.5 rounded-xl border border-zinc-200 text-zinc-600 font-bold text-sm hover:bg-zinc-50 active:scale-98 transition-all cursor-pointer disabled:opacity-50"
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
