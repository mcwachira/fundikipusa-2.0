
import NextLink from "next/link";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import {
    Mail,
    Phone,
    MapPin,
    ArrowRight,
} from "lucide-react";

import { Link } from "@/i18n/navigation";
import { Container } from "./container";
import { contact } from "@/lib/site-data";

export async function Footer() {
    const t = await getTranslations("footer");

    const footerNavigation = [
        { href: "/about", label: t("about") },
        { href: "/projects", label: t("projects") },
        { href: "/shop", label: t("shop") },
        { href: "/health-services", label: t("healthServices") },
        { href: "/portal", label: t("portal") },
        { href: "/gallery", label: t("gallery") },
        { href: "/defa-token", label: t("defaToken") },
        { href: "/contact", label: t("contact") },
    ] as const;

    return (
        <footer className="bg-navy text-navy-foreground">
            <Container className="py-14">
                <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Brand */}
                    <div>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-3"
                        >
                            <Image
                                src="/images/logo.png"
                                alt=""
                                width={100}
                                height={84}
                                className="h-11 w-auto"
                            />

                            <span className="font-display text-xl font-extrabold">
                                FUNDI KIPUSA
                            </span>
                        </Link>

                        <p className="mt-5 max-w-xs text-sm leading-7 opacity-80">
                            {t("description")}
                        </p>

                        <Link
                            href="/about"
                            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-cyan hover:underline"
                        >
                            {t("discoverMission")}
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>

                    {/* Navigation */}
                    <div>
                        <h3 className="font-display text-lg font-bold">
                            {t("explore")}
                        </h3>

                        <ul className="mt-5 space-y-3 text-sm">
                            {footerNavigation.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="opacity-80 transition hover:opacity-100 hover:text-brand-cyan"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h3 className="font-display text-lg font-bold">
                            {t("resources")}
                        </h3>

                        <ul className="mt-5 space-y-3 text-sm">
                            <li>
                                <Link
                                    href="/donate"
                                    className="opacity-80 transition hover:opacity-100 hover:text-brand-cyan"
                                >
                                    {t("donate")}
                                </Link>
                            </li>

                            {/* Account is a private, unprefixed route. */}
                            <li>
                                <NextLink
                                    href="/account"
                                    className="opacity-80 transition hover:opacity-100 hover:text-brand-cyan"
                                >
                                    {t("myOrders")}
                                </NextLink>
                            </li>
                            <li>
                                <Link href="/privacy" className="opacity-80 transition hover:opacity-100 hover:text-brand-cyan">
                                    {t("privacy")}
                                </Link>
                            </li>
                            <li>
                                <Link href="/cookies" className="opacity-80 transition hover:opacity-100 hover:text-brand-cyan">
                                    {t("cookies")}
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="font-display text-lg font-bold">
                            {t("getInTouch")}
                        </h3>

                        <ul className="mt-5 space-y-5 text-sm">
                            <li className="flex items-start gap-3">
                                <Mail className="mt-1 h-4 w-4 shrink-0 text-brand-cyan" />
                                <a
                                    href={`mailto:${contact.email}`}
                                    className="break-all opacity-80 hover:opacity-100"
                                >
                                    {contact.email}
                                </a>
                            </li>

                            <li className="flex items-start gap-3">
                                <Phone className="mt-1 h-4 w-4 shrink-0 text-brand-cyan" />
                                <span className="opacity-80">
                                    {contact.phone}
                                </span>
                            </li>

                            <li className="flex items-start gap-3">
                                <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-cyan" />
                                <span className="opacity-80">
                                    {contact.address}
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Copyright */}
                <div className="mt-14 border-t border-navy-foreground/15 pt-7 text-center text-xs opacity-70">
                    © {new Date().getFullYear()} Fundi Kipusa CBO.{" "}
                    {t("copyright")}
                </div>
            </Container>
        </footer>
    );
}
