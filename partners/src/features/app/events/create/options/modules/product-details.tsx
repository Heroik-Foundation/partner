import React, { useState } from "react";
import { ChevronLeft, Edit3, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  useEventFormStore,
  ProductState,
} from "@/features/app/global/hooks/logic";
import { UploadPhotoBox } from "@/modules/units/form/upload-photo-box";
import { useCurrencyStore } from "@/stores/currency";
import { sanitizeNumericInput } from "@/helpers/input";
import { decimalFormatter } from "@/helpers/text";
import { fileToDataUrl } from "@/helpers/file";
import { cn } from "@/lib/utils";

interface ProductDetailsProps {
  onBack: () => void;
  onSubmit: () => void;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({
  onBack,
  onSubmit,
}) => {
  const { formState, updateForm } = useEventFormStore();
  const { selectedCurrency } = useCurrencyStore();

  const initialProducts =
    formState.products && formState.products.length > 0
      ? formState.products
      : [];
  const lastProductIndex =
    initialProducts.length > 0 ? initialProducts.length - 1 : null;
  const lastProduct =
    lastProductIndex !== null ? initialProducts[lastProductIndex] : undefined;

  const [products, setProducts] = useState<ProductState[]>(initialProducts);

  // Track which saved product is currently being edited (null = creating new)
  const [editingIndex, setEditingIndex] = useState<number | null>(
    lastProductIndex,
  );
  const [photo, setPhoto] = useState<File | string | undefined>(
    lastProduct?.image,
  );
  const [title, setTitle] = useState(lastProduct?.title || "");
  const [price, setPrice] = useState(
    lastProduct?.price !== undefined ? String(lastProduct.price) : "",
  );
  const [description, setDescription] = useState(
    lastProduct?.description || "",
  );

  const resetDraft = () => {
    setEditingIndex(null);
    setTitle("");
    setPrice("");
    setDescription("");
    setPhoto(undefined);
  };

  const saveCurrentProduct = (
    showToast = true,
  ): { saved: boolean; updated: ProductState[] } => {
    const validTitle = title.trim();
    const numPrice = Number(price);

    if (!validTitle && !price && !description.trim() && !photo) {
      return { saved: false, updated: products };
    }

    if (!validTitle) {
      if (showToast) toast.error("Please enter a product title");
      return { saved: false, updated: products };
    }

    if (price.trim() === "" || isNaN(numPrice) || numPrice < 0) {
      if (showToast) toast.error("Please enter a valid price for the product");
      return { saved: false, updated: products };
    }

    const newProduct: ProductState = {
      title: validTitle,
      price: numPrice,
      description: description.trim(),
      ...(photo ? { image: photo } : {}),
    };

    let updated: ProductState[];
    if (
      editingIndex !== null &&
      editingIndex >= 0 &&
      editingIndex < products.length
    ) {
      updated = [...products];
      updated[editingIndex] = newProduct;
    } else {
      updated = [...products, newProduct];
    }

    setProducts(updated);
    updateForm("products", updated);

    return { saved: true, updated };
  };

  const handleAddNewProduct = () => {
    const { saved } = saveCurrentProduct(true);
    if (!saved) return;

    toast.success(
      editingIndex !== null
        ? "Product updated! You can add another product."
        : "Product saved! You can add another one.",
    );
    resetDraft();
  };

  const handleEditProduct = (index: number) => {
    const prod = products[index];
    if (!prod) return;
    setEditingIndex(index);
    setTitle(prod.title || "");
    setPrice(prod.price !== undefined ? String(prod.price) : "");
    setDescription(prod.description || "");
    setPhoto(prod.image);
  };

  const handleDeleteProduct = (index: number) => {
    const removed = products[index];
    const updated = products.filter((_, i) => i !== index);
    setProducts(updated);
    updateForm("products", updated);

    if (editingIndex === index) {
      resetDraft();
    } else if (editingIndex !== null && index < editingIndex) {
      setEditingIndex(editingIndex - 1);
    }

    if (removed) {
      toast.info(`Removed ${removed.title}`);
    }
  };

  const handlePriceChange = (val: string) => {
    const cleaned = sanitizeNumericInput(val);
    setPrice(cleaned);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let finalProducts = products;
    if (title.trim() || price || description.trim() || photo) {
      const { saved, updated } = saveCurrentProduct(true);
      if (!saved) return;
      finalProducts = updated;
    }

    if (finalProducts.length === 0) {
      toast.error("Please enter product details");
      return;
    }

    updateForm("products", finalProducts);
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
            Product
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
            onClick={handleAddNewProduct}
            className="h-9 px-3.5 rounded-lg bg-primary text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-primary/90 active:scale-95 transition-all cursor-pointer shadow-xs"
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>
              {editingIndex !== null ? "Save & add new" : "Add new product"}
            </span>
          </button>
        </div>

        {/* Saved Products List (only items not currently in the input fields) */}
        {(() => {
          const otherProducts = products
            .map((prod, idx) => ({ prod, idx }))
            .filter(({ idx }) => idx !== editingIndex);
          if (otherProducts.length === 0) return null;
          return (
            <div className="space-y-2.5">
              <span className="text-xs font-extrabold text-primary/70 uppercase tracking-wide block">
                Saved Products ({otherProducts.length})
              </span>
              <div className="space-y-2">
                {otherProducts.map(({ prod, idx }) => {
                  const isActive = editingIndex === idx;
                const thumbUrl =
                  prod.image instanceof Blob
                    ? URL.createObjectURL(prod.image)
                    : typeof prod.image === "string" && prod.image
                      ? prod.image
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
                          alt={prod.title}
                          className="w-11 h-11 rounded-xl object-cover shrink-0 bg-zinc-100 border border-zinc-100"
                        />
                      )}
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-sm text-primary truncate">
                            {prod.title}
                          </h4>
                          {isActive && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary shrink-0">
                              Editing
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-zinc-600">
                          {selectedCurrency.symbol}
                          {decimalFormatter.format(prod.price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditProduct(idx)}
                        className="h-8 px-2.5 rounded-lg bg-primary/10 text-primary text-xs font-bold inline-flex items-center gap-1 hover:bg-primary/20 transition-colors cursor-pointer"
                        title={`Edit ${prod.title}`}
                      >
                        <Edit3 size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(idx)}
                        className="h-8 w-8 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                        title={`Delete ${prod.title}`}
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
                Editing Product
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
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Official T-Shirt"
              className="w-full h-12 px-4 rounded-xl border border-zinc-200 bg-white text-sm sm:text-base font-medium text-zinc-800 placeholder-zinc-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-primary block">
              Price
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 font-bold text-primary text-base select-none pointer-events-none">
                {selectedCurrency.symbol}
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={price}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="50.00"
                className="w-full h-12 pl-10 pr-4 rounded-xl border border-zinc-200 bg-white text-sm sm:text-base font-bold text-zinc-900 placeholder-zinc-400 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-primary block">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter product description"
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
