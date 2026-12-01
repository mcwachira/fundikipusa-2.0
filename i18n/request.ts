
import * as rootParams from "next/root-params";
import { notFound } from "next/navigation";
import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";

import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
    // Use an explicitly provided locale when available.
    // Otherwise, read it from the root [locale] route parameter.
    const resolvedLocale = locale ?? await rootParams.locale();

    // Reject unsupported locales.
    if (!hasLocale(routing.locales, resolvedLocale)) {
        notFound();
    }

    return {
        locale: resolvedLocale,
        messages: (
            await import(`../messages/${resolvedLocale}.json`)
        ).default,
    };
});
