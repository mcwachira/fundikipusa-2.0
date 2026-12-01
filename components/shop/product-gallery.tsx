"use client"

import Image from "next/image"
import { useState } from "react"
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { ShopProductImage } from "@/lib/shop-data.server"

type ProductGalleryProps = {
    images: ShopProductImage[]
    productName: string
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
    const primaryImage = images.find((image) => image.is_primary) ?? images[0]
    const [selectedImageId, setSelectedImageId] = useState<string | null>(
        primaryImage?.id ?? null,
    )

    const selectedIndex = images.findIndex((image) => image.id === selectedImageId)
    const selectedImage = images[selectedIndex] ?? primaryImage

    function selectRelativeImage(direction: -1 | 1) {
        if (images.length < 2) return
        const currentIndex = selectedIndex >= 0 ? selectedIndex : 0
        const nextIndex = (currentIndex + direction + images.length) % images.length
        setSelectedImageId(images[nextIndex].id)
    }

    if (!selectedImage) {
        return (
            <div
                role="img"
                aria-label={`${productName}: no image available`}
                className="grid aspect-square place-items-center rounded-3xl bg-muted text-muted-foreground shadow-soft"
            >
                <ImageOff aria-hidden="true" className="size-12" />
            </div>
        )
    }

    return (
        <div
            role="group"
            aria-label="Product images"
            tabIndex={0}
            onKeyDown={(event) => {
                if (event.key === "ArrowLeft") {
                    event.preventDefault()
                    selectRelativeImage(-1)
                } else if (event.key === "ArrowRight") {
                    event.preventDefault()
                    selectRelativeImage(1)
                }
            }}
            className="grid gap-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:grid-cols-[4.5rem_minmax(0,1fr)]"
        >
            {images.length > 1 && (
                <div
                    role="group"
                    aria-label="Choose a product image"
                    className="order-last flex gap-2 overflow-x-auto pb-1 md:order-first md:flex-col md:overflow-x-hidden md:overflow-y-auto md:pb-0"
                >
                    {images.map((image, index) => {
                        const selected = image.id === selectedImage.id

                        return (
                            <button
                                key={image.id}
                                type="button"
                                aria-label={`Show image ${index + 1}: ${image.alt_text || productName}`}
                                aria-pressed={selected}
                                onClick={() => setSelectedImageId(image.id)}
                                className={`relative size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-muted outline-none transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                                    selected
                                        ? "border-primary"
                                        : "border-transparent hover:border-border"
                                }`}
                            >
                                <Image
                                    src={image.image_url}
                                    alt={image.alt_text || productName}
                                    fill
                                    sizes="64px"
                                    className="object-cover"
                                />
                            </button>
                        )
                    })}
                </div>
            )}

            <div className="relative order-first aspect-square overflow-hidden rounded-3xl bg-muted shadow-soft md:order-last">
                <Image
                    key={selectedImage.id}
                    src={selectedImage.image_url}
                    alt={selectedImage.alt_text || productName}
                    fill
                    preload
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                />

                {images.length > 1 && (
                    <>
                        <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            aria-label="Previous product image"
                            onClick={() => selectRelativeImage(-1)}
                            className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full shadow-md"
                        >
                            <ChevronLeft aria-hidden="true" />
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            aria-label="Next product image"
                            onClick={() => selectRelativeImage(1)}
                            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full shadow-md"
                        >
                            <ChevronRight aria-hidden="true" />
                        </Button>
                    </>
                )}
            </div>
        </div>
    )
}
