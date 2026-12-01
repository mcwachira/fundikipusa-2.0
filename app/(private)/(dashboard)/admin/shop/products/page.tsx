import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import Link from "next/link";
import { Package, Plus, Tags, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";

import { requireRole } from "@/lib/auth/session";
import { getAdminShopData } from "@/lib/admin/shop-data.server";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

function formatPrice(price: number, currency: string) {
    return new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
    }).format(price);
}

function getStatusVariant(status: string): "default" | "secondary" | "outline" {
    switch (status.toLowerCase()) {
        case "active":
            return "default";
        case "draft":
            return "secondary";
        default:
            return "outline";
    }
}

export default async function AdminProductsPage() {
    await requireRole(["admin"]);

    const { products, categories } = await getAdminShopData();

    const activeProducts = products.filter(
        (product) => product.status === "active",
    ).length;

    const draftProducts = products.filter(
        (product) => product.status === "draft",
    ).length;

    return (
        <div className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">
                        Administration / Shop
                    </p>

                    <h1 className="mt-1 text-2xl font-bold tracking-tight">
                        Products
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Manage the Fundi Kipusa shop catalogue.
                    </p>
                </div>

                <Link
                    href="/admin/shop/products/new"
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                    <Plus className="size-4" />
                    Add Product
                </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Products
                        </CardTitle>
                        <Package className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold tabular-nums">
                            {products.length}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            All catalogue records
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">
                            Active Products
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold tabular-nums">
                            {activeProducts}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Currently published
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">
                            Draft Products
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold tabular-nums">
                            {draftProducts}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Not published
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Categories
                        </CardTitle>
                        <Tags className="size-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold tabular-nums">
                            {categories.length}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Active and inactive categories
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Product Catalogue</CardTitle>
                    <p className="text-sm text-muted-foreground">
                        All products registered in the database, regardless
                        of publication status.
                    </p>
                </CardHeader>

                <CardContent>
                    {products.length === 0 ? (
                        <div className="rounded-lg border border-dashed p-10 text-center">
                            <Package className="mx-auto size-8 text-muted-foreground" />
                            <h2 className="mt-3 font-semibold">
                                No products found
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Products added to the catalogue will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table className="w-full min-w-[950px] text-left text-sm">
                                <TableHeader>
                                <TableRow className="border-b text-muted-foreground">
                                    <TableHead className="px-3 py-3 font-medium">
                                        Product
                                    </TableHead>
                                    <TableHead className="px-3 py-3 font-medium">
                                        SKU
                                    </TableHead>
                                    <TableHead className="px-3 py-3 font-medium">
                                        Category
                                    </TableHead>
                                    <TableHead className="px-3 py-3 font-medium">
                                        Price
                                    </TableHead>
                                    <TableHead className="px-3 py-3 font-medium">
                                        Variants
                                    </TableHead>
                                    <TableHead className="px-3 py-3 font-medium">
                                        Stock
                                    </TableHead>
                                    <TableHead className="px-3 py-3 font-medium">
                                        Status
                                    </TableHead>

                                    <TableHead className="px-3 py-3 text-right font-medium">
                                        Actions
                                    </TableHead>
                                </TableRow>
                                </TableHeader>

                                <TableBody>
                                {products.map((product) => (
                                    <TableRow
                                        key={product.id}
                                        className="border-b last:border-0"
                                    >
                                        <TableCell className="px-3 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                                                    {product.primaryImage ? (
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img
                                                            src={product.primaryImage.image_url}
                                                            alt={
                                                                product.primaryImage.alt_text ??
                                                                product.name
                                                            }
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        <Package className="size-5 text-muted-foreground" />
                                                    )}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="font-medium">
                                                        {product.name}
                                                    </p>
                                                    <p className="max-w-[220px] truncate text-xs text-muted-foreground">
                                                        {product.slug}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell className="px-3 py-4 text-muted-foreground">
                                            {product.sku ?? "Not assigned"}
                                        </TableCell>

                                        <TableCell className="px-3 py-4">
                                            {product.category?.name ??
                                                "Uncategorised"}
                                        </TableCell>

                                        <TableCell className="px-3 py-4 font-medium">
                                            {formatPrice(
                                                product.price,
                                                product.currency,
                                            )}
                                        </TableCell>

                                        <TableCell className="px-3 py-4">
                                            {product.variants.length}
                                        </TableCell>

                                        <TableCell className="px-3 py-4">
                                            {product.totalStock.toLocaleString(
                                                "en-KE",
                                            )}
                                        </TableCell>

                                        <TableCell className="px-3 py-4">
                                                <Badge variant={getStatusVariant(product.status)}>
                                                    {product.status}
                                                </Badge>
                                        </TableCell>

                                        <TableCell className="px-3 py-4 text-right">
                                            <Link
                                                href={`/admin/shop/products/${product.id}/edit`}
                                                className="inline-flex h-8 items-center justify-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"
                                            >
                                                <Pencil className="size-4" />
                                                Edit
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}