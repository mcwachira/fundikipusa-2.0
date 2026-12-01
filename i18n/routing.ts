import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
    // Languages supported by the public website.
    locales: ["en", "de"],

    // English is the default language.
    defaultLocale: "en",

    // Always include the locale in public website URLs.
    localePrefix: "always",

    // Do not redirect visitors based on their browser language.
    localeDetection: false,
});