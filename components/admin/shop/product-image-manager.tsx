
"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import {
    ArrowDown,
    ArrowUp,
    ImagePlus,
    Loader2,
    Star,
    Trash2,
    Upload,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import {
    deleteProductImage,
    reorderProductImages,
    saveProductImage,
    setProductImagePrimary,
} from "@/app/(private)/(dashboard)/admin/shop/products/actions";
import type { Database } from "@/lib/supabase/database.types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProductImage =
    Database["public"]["Tables"]["product_images"]["Row"];

type Props = {
    productId: string;
    productName: string;
    images: ProductImage[];
};

const MAX_UPLOAD_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
];

function formatSize(bytes: number) {
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function ProductImageManager({
                                        productId,
                                        productName,
                                        images,
                                    }: Props) {
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);

    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [savingImages, setSavingImages] = useState(false);
    const [managementError, setManagementError] = useState("");
    const [managementMessage, setManagementMessage] = useState("");

    function handleFileChange(files: FileList | null) {
        setSelectedFiles(files ? Array.from(files) : []);
        setError("");
        setSuccess("");
        setProgress(0);
        setStatus("");
    }

    async function handleUpload() {
        if (selectedFiles.length === 0) {
            setError("Select at least one image.");
            return;
        }

        setUploading(true);
        setError("");
        setSuccess("");
        setProgress(0);

        const supabase = createClient();
        let uploadedCount = 0;

        try {
            for (const [index, file] of selectedFiles.entries()) {
                if (!ALLOWED_TYPES.includes(file.type)) {
                    throw new Error(
                        `${file.name} has an unsupported format.`,
                    );
                }

                if (file.size === 0) {
                    throw new Error(`${file.name} is empty.`);
                }

                setStatus(
                    `Compressing image ${index + 1} of ${selectedFiles.length}: ${file.name}`,
                );

                const compressed = await imageCompression(file, {
                    maxSizeMB: 1,
                    maxWidthOrHeight: 1920,
                    useWebWorker: true,
                    fileType: "image/webp",
                    initialQuality: 0.82,
                    maxIteration: 10,
                    onProgress: (value) => {
                        setProgress(Math.round(value));
                    },
                });

                if (compressed.size > MAX_UPLOAD_SIZE) {
                    throw new Error(
                        `${file.name} is still larger than 5 MiB after compression.`,
                    );
                }

                const storagePath =
                    `products/${productId}/${crypto.randomUUID()}.webp`;

                setStatus(
                    `Uploading image ${index + 1} of ${selectedFiles.length}`,
                );
                setProgress(0);

                const { error: uploadError } = await supabase.storage
                    .from("product-images")
                    .upload(storagePath, compressed, {
                        contentType: "image/webp",
                        cacheControl: "3600",
                        upsert: false,
                    });

                if (uploadError) {
                    throw new Error(
                        `Could not upload ${file.name}: ${uploadError.message}`,
                    );
                }

                try {
                    await saveProductImage(
                        productId,
                        storagePath,
                        `${productName} - ${file.name.replace(/\.[^.]+$/, "")}`,
                    );
                } catch (saveError) {
                    await supabase.storage
                        .from("product-images")
                        .remove([storagePath]);

                    throw saveError;
                }

                uploadedCount++;

                setProgress(100);
                setStatus(
                    `Uploaded ${uploadedCount} of ${selectedFiles.length} images`,
                );
            }

            setSuccess(
                `${uploadedCount} image${uploadedCount === 1 ? "" : "s"} uploaded successfully.`,
            );

            setSelectedFiles([]);
            setProgress(0);

            if (inputRef.current) {
                inputRef.current.value = "";
            }

            router.refresh();
        } catch (uploadError) {
            setError(
                uploadError instanceof Error
                    ? uploadError.message
                    : "An unexpected error occurred during image upload.",
            );
        } finally {
            setUploading(false);
            setStatus("");
        }
    }

    async function handleSetPrimary(imageId: string) {
        setSavingImages(true);
        setManagementError("");
        setManagementMessage("");

        try {
            await setProductImagePrimary(productId, imageId);
            setManagementMessage("Primary image updated.");
            router.refresh();
        } catch (mutationError) {
            setManagementError(
                mutationError instanceof Error
                    ? mutationError.message
                    : "Could not update the primary image.",
            );
        } finally {
            setSavingImages(false);
        }
    }

    async function handleMoveImage(index: number, direction: -1 | 1) {
        const nextIndex = index + direction;
        if (nextIndex < 0 || nextIndex >= images.length) return;

        const imageIds = images.map((image) => image.id);
        [imageIds[index], imageIds[nextIndex]] = [
            imageIds[nextIndex],
            imageIds[index],
        ];

        setSavingImages(true);
        setManagementError("");
        setManagementMessage("");

        try {
            await reorderProductImages(productId, imageIds);
            setManagementMessage("Image order saved.");
            router.refresh();
        } catch (mutationError) {
            setManagementError(
                mutationError instanceof Error
                    ? mutationError.message
                    : "Could not save the image order.",
            );
        } finally {
            setSavingImages(false);
        }
    }

    async function handleDeleteImage(imageId: string) {
        if (!window.confirm(`Delete this image from ${productName}?`)) return;

        setSavingImages(true);
        setManagementError("");
        setManagementMessage("");

        try {
            const result = await deleteProductImage(productId, imageId);
            setManagementMessage(
                result.warning ?? "Product image deleted.",
            );
            router.refresh();
        } catch (mutationError) {
            setManagementError(
                mutationError instanceof Error
                    ? mutationError.message
                    : "Could not delete the product image.",
            );
        } finally {
            setSavingImages(false);
        }
    }

    return (
        <section className="space-y-5 rounded-xl border bg-card p-6">
            <div>
                <h2 className="font-semibold">Product images</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Upload and manage the images displayed in your shop.
                </p>
            </div>

            {images.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {images.map((image, index) => (
                        <div
                            key={image.id}
                            className="overflow-hidden rounded-lg border"
                        >
                            <div className="relative aspect-square bg-muted">
                                <Image
                                    src={image.image_url}
                                    alt={image.alt_text || productName}
                                    fill
                                    unoptimized
                                    sizes="(max-width: 640px) 50vw, 200px"
                                    className="object-cover"
                                />
                            </div>

                            <div className="flex items-center justify-between gap-2 p-3">
                                <span className="truncate text-xs text-muted-foreground">
                                    {image.alt_text || productName}
                                </span>

                                {image.is_primary && (
                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                                        <Star aria-hidden="true" className="size-3" />
                                        Primary
                                    </span>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t p-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={image.is_primary ? "secondary" : "outline"}
                                    aria-pressed={image.is_primary}
                                    disabled={savingImages || uploading || image.is_primary}
                                    onClick={() => handleSetPrimary(image.id)}
                                >
                                    <Star aria-hidden="true" />
                                    {image.is_primary ? "Primary" : "Set primary"}
                                </Button>

                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        size="icon-sm"
                                        variant="ghost"
                                        aria-label={`Move ${image.alt_text || productName} earlier`}
                                        disabled={savingImages || uploading || index === 0}
                                        onClick={() => handleMoveImage(index, -1)}
                                    >
                                        <ArrowUp aria-hidden="true" />
                                    </Button>
                                    <Button
                                        type="button"
                                        size="icon-sm"
                                        variant="ghost"
                                        aria-label={`Move ${image.alt_text || productName} later`}
                                        disabled={savingImages || uploading || index === images.length - 1}
                                        onClick={() => handleMoveImage(index, 1)}
                                    >
                                        <ArrowDown aria-hidden="true" />
                                    </Button>
                                    <Button
                                        type="button"
                                        size="icon-sm"
                                        variant="destructive"
                                        aria-label={`Delete ${image.alt_text || productName}`}
                                        disabled={savingImages || uploading}
                                        onClick={() => handleDeleteImage(image.id)}
                                    >
                                        <Trash2 aria-hidden="true" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-10 text-center">
                    <ImagePlus className="mb-3 size-8 text-muted-foreground" />
                    <p className="text-sm font-medium">
                        No product images yet
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Upload images to display them in the shop.
                    </p>
                </div>
            )}

            {managementError && (
                <p role="alert" className="text-sm text-destructive">
                    {managementError}
                </p>
            )}

            {managementMessage && (
                <p role="status" className="text-sm text-muted-foreground">
                    {managementMessage}
                </p>
            )}

            <div className="space-y-4 border-t pt-5">
                <div className="space-y-2">
                    <Label htmlFor="product-images">
                        Select product images
                    </Label>

                    <Input
                        ref={inputRef}
                        id="product-images"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        multiple
                        disabled={uploading}
                        onChange={(event) =>
                            handleFileChange(event.target.files)
                        }
                    />

                    <p className="text-xs text-muted-foreground">
                        JPEG, PNG, WebP or AVIF. Images are converted to WebP
                        and compressed before upload.
                    </p>
                </div>

                {selectedFiles.length > 0 && (
                    <div className="space-y-2 rounded-lg bg-muted/50 p-3">
                        <p className="text-sm font-medium">
                            Selected images ({selectedFiles.length})
                        </p>

                        {selectedFiles.map((file, index) => (
                            <div
                                key={`${file.name}-${index}`}
                                className="flex justify-between gap-3 text-xs text-muted-foreground"
                            >
                                <span className="truncate">{file.name}</span>
                                <span className="shrink-0">
                                    {formatSize(file.size)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {uploading && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Loader2 className="size-4 animate-spin" />
                            {status}
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                            <div
                                className="h-full rounded-full bg-primary transition-all"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>
                )}

                {error && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="text-sm text-green-700 dark:text-green-400">
                        {success}
                    </p>
                )}

                <Button
                    type="button"
                    onClick={handleUpload}
                    disabled={uploading || savingImages || selectedFiles.length === 0}
                >
                    {uploading ? (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                    ) : (
                        <Upload className="mr-2 size-4" />
                    )}
                    {uploading ? "Uploading..." : "Compress and upload"}
                </Button>
            </div>
        </section>
    );
}

