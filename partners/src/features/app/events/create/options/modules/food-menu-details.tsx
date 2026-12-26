import React, { useState } from "react";
import { ChevronLeft, Edit3, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  useEventFormStore,
  FoodMenuCategoryState,
} from "@/features/app/global/hooks/logic";
import { cn } from "@/lib/utils";

interface FoodMenuDetailsProps {
  onBack: () => void;
  onSubmit: () => void;
}

const QUICK_PILLS = ["Starter", "Main Course", "Dessert"];

export const FoodMenuDetails: React.FC<FoodMenuDetailsProps> = ({
  onBack,
  onSubmit,
}) => {
  const { formState, updateForm } = useEventFormStore();

  const initialCategories =
    formState.foodMenu?.categories && formState.foodMenu.categories.length > 0
      ? formState.foodMenu.categories
      : [];
  const lastCategoryIndex =
    initialCategories.length > 0 ? initialCategories.length - 1 : null;
  const lastCategory =
    lastCategoryIndex !== null ? initialCategories[lastCategoryIndex] : undefined;

  const [categories, setCategories] =
    useState<FoodMenuCategoryState[]>(initialCategories);

  // Track which saved category is currently being edited (null = creating new)
  const [editingIndex, setEditingIndex] = useState<number | null>(
    lastCategoryIndex,
  );
  const [title, setTitle] = useState(lastCategory?.title || "Starter");
  const [options, setOptions] = useState<string[]>(() =>
    lastCategory?.options && lastCategory.options.length > 0
      ? lastCategory.options.map((o) => o.name)
      : [""],
  );

  const handleAddOption = () => {
    setOptions((prev) => [...prev, ""]);
  };

  const handleOptionChange = (index: number, val: string) => {
    setOptions((prev) => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 1) {
      setOptions([""]);
      return;
    }
    setOptions((prev) => prev.filter((_, i) => i !== index));
  };

  const saveCurrentCategory = (
    showToast = true,
  ): { saved: boolean; updated: FoodMenuCategoryState[] } => {
    const validTitle = title.trim();
    const validOptions = options
      .map((opt) => opt.trim())
      .filter((opt) => opt.length > 0);

    if (!validTitle && validOptions.length === 0) {
      return { saved: false, updated: categories };
    }

    if (!validTitle) {
      if (showToast)
        toast.error("Please enter a category title (e.g. Starter)");
      return { saved: false, updated: categories };
    }

    if (validOptions.length === 0) {
      if (showToast) toast.error("Please add at least one food option");
      return { saved: false, updated: categories };
    }

    const newCategory: FoodMenuCategoryState = {
      title: validTitle,
      options: validOptions.map((name) => ({ name })),
    };

    let updated: FoodMenuCategoryState[];
    if (editingIndex !== null && editingIndex >= 0 && editingIndex < categories.length) {
      updated = [...categories];
      updated[editingIndex] = newCategory;
    } else {
      const existingIndex = categories.findIndex(
        (c) => c.title.toLowerCase() === validTitle.toLowerCase(),
      );
      if (existingIndex >= 0) {
        updated = [...categories];
        updated[existingIndex] = newCategory;
      } else {
        updated = [...categories, newCategory];
      }
    }

    setCategories(updated);
    updateForm("foodMenu", {
      enabled: true,
      categories: updated,
    });

    return { saved: true, updated };
  };

  const handleAddNewMenu = () => {
    const { saved, updated } = saveCurrentCategory(true);
    if (!saved) return;

    const usedTitles = updated.map((c) => c.title.toLowerCase());
    const nextSuggested =
      QUICK_PILLS.find((p) => !usedTitles.includes(p.toLowerCase())) || "";

    setEditingIndex(null);
    setTitle(nextSuggested);
    setOptions([""]);
    toast.success(
      editingIndex !== null
        ? "Menu updated! You can add another menu."
        : "Menu category saved! You can add another one.",
    );
  };

  const handleEditCategory = (index: number) => {
    const cat = categories[index];
    if (!cat) return;
    setEditingIndex(index);
    setTitle(cat.title);
    setOptions(
      cat.options.length > 0 ? cat.options.map((o) => o.name) : [""],
    );
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    const usedTitles = categories.map((c) => c.title.toLowerCase());
    const nextSuggested =
      QUICK_PILLS.find((p) => !usedTitles.includes(p.toLowerCase())) || "";
    setTitle(nextSuggested);
    setOptions([""]);
  };

  const handleDeleteCategory = (index: number) => {
    const removed = categories[index];
    const updated = categories.filter((_, i) => i !== index);
    setCategories(updated);
    updateForm("foodMenu", {
      enabled: updated.length > 0,
      categories: updated,
    });
    if (editingIndex === index) {
      setEditingIndex(null);
      setTitle("");
      setOptions([""]);
    } else if (editingIndex !== null && index < editingIndex) {
      setEditingIndex(editingIndex - 1);
    }
    if (removed) {
      toast.info(`Removed ${removed.title}`);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let finalCategories = categories;

    // If user typed a title or options, save the draft first
    if (title.trim() || options.some((o) => o.trim().length > 0)) {
      const { saved, updated } = saveCurrentCategory(true);
      if (!saved && categories.length === 0) return;
      finalCategories = updated;
    }

    if (finalCategories.length === 0) {
      toast.error("Please add at least one food category with options");
      return;
    }

    updateForm("foodMenu", {
      enabled: true,
      categories: finalCategories,
    });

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
            Add Food Menu
          </h1>
        </div>

        {/* Right-aligned "+ Add new menu" button below header */}
        <div className="flex items-center justify-end gap-2">
          {editingIndex !== null && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="h-9 px-3 rounded-lg border border-zinc-200 bg-white text-zinc-600 text-xs font-bold hover:bg-zinc-50 active:scale-95 transition-all cursor-pointer"
            >
              Cancel edit
            </button>
          )}
          <button
            type="button"
            onClick={handleAddNewMenu}
            className="h-9 px-3.5 rounded-lg bg-primary text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shadow-xs"
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>
              {editingIndex !== null ? "Save & add new" : "Add new menu"}
            </span>
          </button>
        </div>

        {/* Saved Food Menus List (only items not currently in the input fields) */}
        {(() => {
          const otherCategories = categories
            .map((cat, idx) => ({ cat, idx }))
            .filter(({ idx }) => idx !== editingIndex);
          if (otherCategories.length === 0) return null;
          return (
            <div className="space-y-2.5">
              <span className="text-xs font-extrabold text-primary/70 uppercase tracking-wide block">
                Saved Menus ({otherCategories.length})
              </span>
              <div className="space-y-2">
                {otherCategories.map(({ cat, idx }) => {
                  const isActive = editingIndex === idx;
                return (
                  <div
                    key={idx}
                    className={cn(
                      "p-3.5 rounded-2xl border bg-white shadow-xs transition-all space-y-2",
                      isActive
                        ? "border-primary ring-2 ring-primary/15"
                        : "border-zinc-200",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <h4 className="font-extrabold text-sm text-primary truncate">
                          {cat.title}
                        </h4>
                        {isActive && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary shrink-0">
                            Editing
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditCategory(idx)}
                          className="h-8 px-2.5 rounded-lg bg-primary/10 text-primary text-xs font-bold inline-flex items-center gap-1 hover:bg-primary/20 transition-colors cursor-pointer"
                          title={`Edit ${cat.title}`}
                        >
                          <Edit3 size={13} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(idx)}
                          className="h-8 w-8 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                          title={`Delete ${cat.title}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {cat.options.map((opt, oIdx) => (
                        <span
                          key={oIdx}
                          className="text-[11px] font-semibold text-zinc-700 bg-zinc-100 px-2.5 py-1 rounded-lg"
                        >
                          {opt.name}
                        </span>
                      ))}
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
          {/* Title Field with Quick Pills */}
          <div className="space-y-2.5">
            <label className="text-sm sm:text-base font-extrabold text-primary block">
              {editingIndex !== null ? "Edit Menu Title" : "Title"}
            </label>
            <div className="p-3 rounded-2xl bg-white border border-zinc-200 shadow-xs">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Starter"
                className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm sm:text-base font-medium text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Responsive 3-column Quick Pills */}
            <div className="grid grid-cols-3 gap-2 pt-0.5">
              {QUICK_PILLS.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setTitle(pill)}
                  className={cn(
                    "py-2 px-2 rounded-lg text-xs font-bold text-center truncate transition-all cursor-pointer",
                    title.toLowerCase() === pill.toLowerCase()
                      ? "bg-primary text-white shadow-xs ring-2 ring-primary/30"
                      : "bg-primary/90 text-white hover:bg-primary",
                  )}
                >
                  {pill}
                </button>
              ))}
            </div>
          </div>

          {/* Add Food Options Card */}
          <div className="p-4 rounded-2xl bg-white border border-zinc-200 shadow-xs space-y-3">
            <span className="text-sm font-bold text-zinc-800 block">
              Add Food Options
            </span>

            <div className="space-y-2.5">
              {options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder="e.g. Organic Avocado Toast"
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 text-sm font-medium text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                  {options.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(index)}
                      className="p-2 text-zinc-400 hover:text-red-500 transition-colors cursor-pointer shrink-0"
                      title="Remove option"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleAddOption}
                className="text-xs font-bold text-primary inline-flex items-center gap-1 hover:underline cursor-pointer"
              >
                <Plus size={14} strokeWidth={2.5} />
                <span>Add more option</span>
              </button>
            </div>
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
