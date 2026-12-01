
export type ProductOption = {
    name: string;
    values: string[];
};

export type ShopVariant = {
    id: string;
    name: string;
    sku: string | null;
    attributes: Record<string, string>;
    price: number | null;
    is_active: boolean;
    stock: number;
};

export type Product = {
    id: string;
    slug: string;
    name: string;
    description: string;
    price_kes: number;
    currency: string;
    image: string;
    stock: number;
    category: string;
    options: ProductOption[];
    variants?: ShopVariant[];
    created_at: string;
};

export type Category = {
    id: string;
    name: string;
    slug: string;
};

export const categories: Category[] = [
    { id: "1", name: "Watches", slug: "watches" },
    { id: "2", name: "Handmade Products", slug: "handmade-products" },
    { id: "3", name: "Accessories", slug: "accessories" },
];

export const products: Product[] = [
    {
        id: "product-001",
        slug: "driftwood-watch",
        name: "Driftwood Watch",
        description:
            "A distinctive handcrafted watch inspired by the natural beauty of the Kenyan coast. Each piece celebrates creativity, craftsmanship and sustainable design.",
        price_kes: 3500,
        currency: "KES",
        image: "/images/watch-driftwood.webp",
        stock: 10,
        category: "Watches",
        options: [
            { name: "Strap", values: ["Small", "Medium", "Large"] },
        ],
        created_at: "2026-11-20",
    },
    {
        id: "product-002",
        slug: "coral-watch",
        name: "Coral Watch",
        description:
            "A handcrafted accessory inspired by coastal colours and natural materials.",
        price_kes: 3500,
        currency: "KES",
        image: "/images/watch-coral.webp",
        stock: 8,
        category: "Watches",
        options: [
            { name: "Strap", values: ["Small", "Medium", "Large"] },
        ],
        created_at: "2026-11-19",
    },
    {
        id: "product-003",
        slug: "beadwork-watch",
        name: "Beadwork Watch",
        description:
            "A unique watch celebrating detailed beadwork and creative craftsmanship.",
        price_kes: 4200,
        currency: "KES",
        image: "/images/watch-beadwork.webp",
        stock: 6,
        category: "Handmade Products",
        options: [
            { name: "Style", values: ["Classic", "Colourful"] },
        ],
        created_at: "2026-11-18",
    },
    {
        id: "product-004",
        slug: "solar-watch",
        name: "Solar Watch",
        description:
            "A contemporary design inspired by the sun and the vibrant Kenyan coast.",
        price_kes: 5000,
        currency: "KES",
        image: "/images/watch-solar.webp",
        stock: 0,
        category: "Accessories",
        options: [],
        created_at: "2026-11-17",
    },
];

export const getProduct = (slug: string) =>
    products.find((product) => product.slug === slug) ?? null;

export const getCategory = (slug: string) =>
    categories.find((category) => category.slug === slug) ?? null;

export const kes = (amount: number) =>
    `KES ${amount.toLocaleString("en-KE")}`;

export const formatCurrency = (amount: number, currency = "KES", locale = "en-KE") => {
    try {
        return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);
    } catch {
        return `${currency} ${amount.toLocaleString(locale)}`;
    }
};

export const imageFor = (image: string) => image;
