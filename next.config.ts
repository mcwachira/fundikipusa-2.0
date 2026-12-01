import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"


// Tell next-intl where the translation request configuration lives.
const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "owodmvastwndcsdrexfz.supabase.co",
                port: "",
                pathname: "/storage/v1/object/public/product-images/**",
            },
        ],
    },
};

export default withNextIntl(nextConfig);
