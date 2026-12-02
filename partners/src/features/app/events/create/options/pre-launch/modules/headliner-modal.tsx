import React, { useState, useEffect } from "react";
import { ChevronLeft, Edit3, Trash2, Check } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/modules/ui/dialog";
import { HeadlinerState } from "@/features/app/global/hooks/logic";
import { UploadPhotoBox } from "@/modules/units/form/upload-photo-box";
import { toast } from "sonner";

interface HeadlinerModalProps {
  open: boolean;
  onClose: () => void;
  headlinerIndex: number | null;
  headliner: HeadlinerState | null;
  onSave: (index: number, updated: HeadlinerState) => void;
  onDelete?: (index: number) => void;
}

export const HeadlinerModal: React.FC<HeadlinerModalProps> = ({
  open,
  onClose,
  headlinerIndex,
  headliner,
  onSave,
  onDelete,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | string | undefined>(undefined);

  useEffect(() => {
    if (headliner) {
      setName(headliner.name || "");
      setDescription(headliner.description || "");
      setPhoto(headliner.image);
      setIsEditing(false);
    }
  }, [headliner, open]);

  if (!headliner) return null;

  const photoUrl =
    photo instanceof Blob
      ? URL.createObjectURL(photo)
      : typeof photo === "string" && photo
        ? photo
        : "/image/input-preview.jpg";

  const handleSave = () => {
    if (!name.trim()) {
      toast.error("Please enter a headliner name");
      return;
    }

    if (headlinerIndex !== null) {
      onSave(headlinerIndex, {
        name: name.trim(),
        description: description.trim(),
        image: photo,
      });
      toast.success("Headliner updated successfully");
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    if (headlinerIndex !== null && onDelete) {
      onDelete(headlinerIndex);
      toast.info("Headliner removed");
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-3xl bg-white border-0 shadow-2xl max-h-[90vh] flex flex-col">
        <DialogTitle className="sr-only">
          {isEditing ? "Edit Headliner" : headliner.name}
        </DialogTitle>

        {/* Scrollable Container */}
        <div className="overflow-y-auto p-6 space-y-4">
          {/* Top Navigation */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={isEditing ? () => setIsEditing(false) : onClose}
              className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shadow-xs"
              title="Back"
            >
              <ChevronLeft size={22} />
            </button>

            {!isEditing ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="h-9 px-3.5 rounded-xl bg-primary/10 text-primary font-bold text-xs flex items-center gap-1.5 hover:bg-primary/20 active:scale-95 transition-all cursor-pointer"
                >
                  <Edit3 size={14} />
                  <span>Edit</span>
                </button>
                {onDelete && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="h-9 w-9 rounded-xl text-zinc-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-all cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ) : (
              <span className="font-extrabold text-base text-primary">
                Edit Headliner
              </span>
            )}
          </div>

          {!isEditing ? (
            /* VIEW MODE (Matches Image 2) */
            <div className="space-y-4 pt-2">
              <div className="w-full h-72 sm:h-80 rounded-3xl overflow-hidden bg-zinc-100 shadow-sm border border-zinc-100">
                <img
                  src={photoUrl}
                  alt={headliner.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <span className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-lg inline-block">
                  Headliner
                </span>
              </div>

              <h2 className="text-2xl font-black text-primary tracking-tight">
                {headliner.name}
              </h2>

              {headliner.description && (
                <p className="text-sm font-medium text-zinc-700 leading-relaxed whitespace-pre-line">
                  {headliner.description}
                </p>
              )}
            </div>
          ) : (
            /* EDIT MODE */
            <div className="space-y-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-primary block">
                  Photo
                </label>
                <UploadPhotoBox value={photo} onChange={setPhoto} />
              </div>

              <div className="space-y-1">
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

              <div className="space-y-1">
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
                  onClick={handleSave}
                  className="flex-1 py-3.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/95 active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Check size={16} />
                  <span>Save Changes</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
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
