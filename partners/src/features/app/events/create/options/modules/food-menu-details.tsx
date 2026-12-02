import React, { useState } from "react";
import { ChevronLeft, Plus, Trash2, X } from "lucide-react";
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

  const [categories, setCategories] = useState<FoodMenuCategoryState[]>(() => {
    return formState.foodMenu?.categories && formState.foodMenu.categories.length > 0
      ? formState.foodMenu.categories
      : [];
  });

  // Current draft category
  const [title, setTitle] = useState("Starter");
  const [options, setOptions] = useState<string[]>([""]);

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

  const saveCurrentCategory = (showToast = true): FoodMenuCategoryState[] => {
    const validTitle = title.trim();
    const validOptions = options
      .map((opt) => opt.trim())
      .filter((opt) => opt.length > 0);

    if (!validTitle && validOptions.length === 0) {
      return categories;
    }

    if (!validTitle) {
      if (showToast) toast.error("Please enter a category title (e.g. Starter)");
      return categories;
    }

    if (validOptions.length === 0) {
      if (showToast) toast.error("Please add at least one food option");
      return categories;
    }

    const newCategory: FoodMenuCategoryState = {
      title: validTitle,
      options: validOptions.map((name) => ({ name })),
    };

    // Check if category title already exists, update or append
    const existingIndex = categories.findIndex(
      (c) => c.title.toLowerCase() === validTitle.toLowerCase(),
    );

    let updated: FoodMenuCategoryState[];
    if (existingIndex >= 0) {
      updated = [...categories];
      updated[existingIndex] = newCategory;
    } else {
      updated = [...categories, newCategory];
    }

    setCategories(updated);
    updateForm("foodMenu", {
      enabled: true,
      categories: updated,
    });

    return updated;
  };

  const handleAddNewMenu = () => {
    const updated = saveCurrentCategory(true);
    // Find next suggested pill title
    const usedTitles = updated.map((c) => c.title.toLowerCase());
    const nextSuggested =
      QUICK_PILLS.find((p) => !usedTitles.includes(p.toLowerCase())) || "";

    setTitle(nextSuggested);
    setOptions([""]);
    toast.success("Menu category saved. You can add another one!");
  };

  const handleEditCategory = (cat: FoodMenuCategoryState) => {
    setTitle(cat.title);
    setOptions(cat.options.map((o) => o.name));
  };

  const handleDeleteCategory = (catTitle: string) => {
    const updated = categories.filter((c) => c.title !== catTitle);
    setCategories(updated);
    updateForm("foodMenu", {
      enabled: updated.length > 0,
      categories: updated,
    });
    toast.info(`Removed ${catTitle}`);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let finalCategories = categories;

    // If user filled in the form inputs, save them
    if (title.trim() || options.some((o) => o.trim().length > 0)) {
      finalCategories = saveCurrentCategory(false);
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
    <div className="w-full max-w-xl mx-auto flex flex-col justify-between min-h-[560px] pb-6">
      <div className="space-y-6">
        {/* Custom Header matching Image 3 */}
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
            Add Food Menu
          </h1>

          <button
            type="button"
            onClick={handleAddNewMenu}
            className="h-9 px-3.5 rounded-lg bg-primary text-white text-xs font-bold flex items-center gap-1.5 hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shadow-xs"
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>Add new menu</span>
          </button>
        </div>

        {/* Existing categories list (if any) */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {categories.map((cat, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all",
                  cat.title.toLowerCase() === title.toLowerCase()
                    ? "bg-primary text-white border-primary"
                    : "bg-primary/5 text-primary border-primary/20",
                )}
              >
                <button
                  type="button"
                  onClick={() => handleEditCategory(cat)}
                  className="cursor-pointer"
                >
                  {cat.title} ({cat.options.length})
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.title)}
                  className="opacity-70 hover:opacity-100 cursor-pointer ml-1"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Form Content */}
        <div className="space-y-4">
          {/* Title Field with Quick Pills matching Image 3 */}
          <div className="space-y-2">
            <label className="text-base font-extrabold text-primary">
              Title
            </label>
            <div className="p-3 rounded-2xl bg-white border border-zinc-200 shadow-xs">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Starter"
                className="w-full text-base font-medium text-zinc-800 placeholder-zinc-400 focus:outline-hidden"
              />
            </div>

            {/* Quick Pills */}
            <div className="flex items-center gap-2 pt-1">
              {QUICK_PILLS.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setTitle(pill)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer",
                    title.toLowerCase() === pill.toLowerCase()
                      ? "bg-primary text-white shadow-xs"
                      : "bg-primary/90 text-white hover:bg-primary",
                  )}
                >
                  {pill}
                </button>
              ))}
            </div>
          </div>

          {/* Add Food Options Card matching Image 3 */}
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
                      className="p-2 text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                      title="Remove option"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleAddOption}
              className="text-xs font-bold text-primary flex items-center gap-1 pt-1 hover:underline cursor-pointer"
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Add more option</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Submit Button matching Image 3 */}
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
