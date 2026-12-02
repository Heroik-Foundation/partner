import React, { useState } from "react";
import { ChevronLeft, Plus, X } from "lucide-react";
import { toast } from "sonner";
import {
  useEventFormStore,
  HeadlinerState,
} from "@/features/app/global/hooks/logic";
import { UploadPhotoBox } from "@/modules/units/form/upload-photo-box";

interface HeadlinerDetailsProps {
  onBack: () => void;
  onSubmit: () => void;
}

export const HeadlinerDetails: React.FC<HeadlinerDetailsProps> = ({
  onBack,
  onSubmit,
}) => {
  const { formState, updateForm } = useEventFormStore();

  const [headliners, setHeadliners] = useState<HeadlinerState[]>(() => {
    return formState.headliners && formState.headliners.length > 0
      ? formState.headliners
      : [];
  });

  // Current headliner form state
  const [photo, setPhoto] = useState<File | string | undefined>(undefined);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const saveCurrentHeadliner = (showToast = true): HeadlinerState[] => {
    const validName = name.trim();

    if (!validName && !description.trim() && !photo) {
      return headliners;
    }

    if (!validName) {
      if (showToast) toast.error("Please enter headliner name");
      return headliners;
    }

    const newHeadliner: HeadlinerState = {
      name: validName,
      description: description.trim(),
      ...(photo ? { image: photo } : {}),
    };

    const updated = [...headliners, newHeadliner];
    setHeadliners(updated);
    updateForm("headliners", updated);

    return updated;
  };

  const handleAddMoreHeadliner = () => {
    const updated = saveCurrentHeadliner(true);
    if (updated.length > headliners.length) {
      setName("");
      setDescription("");
      setPhoto(undefined);
      toast.success("Headliner added. You can add another one!");
    }
  };

  const handleDeleteHeadliner = (index: number) => {
    const updated = headliners.filter((_, i) => i !== index);
    setHeadliners(updated);
    updateForm("headliners", updated);
    toast.info("Headliner removed");
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let finalHeadliners = headliners;
    if (name.trim() || description.trim() || photo) {
      finalHeadliners = saveCurrentHeadliner(false);
    }

    if (finalHeadliners.length === 0) {
      toast.error("Please enter headliner name");
      return;
    }

    updateForm("headliners", finalHeadliners);
    onSubmit();
  };

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col justify-between min-h-[580px] pb-6">
      <div className="space-y-6">
        {/* Custom Header matching Image 1 */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shadow-xs"
            title="Back"
          >
            <ChevronLeft size={22} />
          </button>

          <h1 className="text-2xl font-extrabold text-primary tracking-tight">
            Add headliner
          </h1>

          <div className="w-10" />
        </div>

        {/* Existing added headliners badges */}
        {headliners.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {headliners.map((hl, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-primary/5 text-primary border-primary/20 text-xs font-bold"
              >
                <span>{hl.name}</span>
                <button
                  type="button"
                  onClick={() => handleDeleteHeadliner(i)}
                  className="opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Form Content matching Image 1 */}
        <div className="space-y-5">
          {/* Upload Photo */}
          <UploadPhotoBox value={photo} onChange={setPhoto} />

          {/* Name input */}
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            className="w-full h-14 px-4 rounded-xl border border-zinc-200 bg-white text-base font-medium text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-xs"
          />

          {/* Description textarea */}
          <textarea
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="w-full p-4 rounded-2xl border border-zinc-200 bg-white text-sm font-medium text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-xs resize-none"
          />

          {/* Floating / Right aligned + Add headliner button matching Image 1 */}
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleAddMoreHeadliner}
              className="flex flex-col items-center gap-1 group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shadow-md group-hover:scale-105 active:scale-95 transition-all">
                <Plus size={22} strokeWidth={2.5} />
              </div>
              <span className="text-[11px] font-bold text-primary">
                Add headliner
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Submit Button matching Image 1 */}
      <div className="pt-8">
        <button
          type="button"
          onClick={handleFormSubmit}
          className="w-full py-4 rounded-2xl bg-primary text-white font-bold text-base hover:bg-primary/95 active:scale-[0.99] transition-all cursor-pointer shadow-md"
        >
          Submit
        </button>
      </div>
    </div>
  );
};
