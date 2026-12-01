
"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import {
  Menu,
  Moon,
  Sun,
  X,
  ShoppingBag,
  Heart,
} from "lucide-react";

import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { Container } from "./container";
import { useCart } from "@/lib/cart";

const nav = [
  { href: "/", key: "home" },
  { href: "/about", key: "about" },
  { href: "/projects", key: "projects" },
  { href: "/shop", key: "shop" },
  { href: "/health-services", key: "healthServices" },
  { href: "/portal", key: "portal" },
  { href: "/gallery", key: "gallery" },
  { href: "/defa-token", key: "defaToken" },
  { href: "/contact", key: "contact" },
] as const;

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("common");
  const dark = resolvedTheme === "dark";

  return (
      <button
          type="button"
          aria-label={dark ? t("switchToLight") : t("switchToDark")}
          onClick={() => setTheme(dark ? "light" : "dark")}
          className="grid h-10 w-10 place-items-center rounded-full border border-border text-foreground transition hover:bg-muted"
      >
        {dark ? (
            <Sun className="h-4 w-4" />
        ) : (
            <Moon className="h-4 w-4" />
        )}
      </button>
  );
}

function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("common");

  const nextLocale = locale === "en" ? "de" : "en";

  function switchLanguage() {
    router.replace(pathname, { locale: nextLocale });
  }

  return (
      <button
          type="button"
          onClick={switchLanguage}
          aria-label={t("switchLanguage")}
          title={t("switchLanguage")}
          className="h-10 min-w-10 rounded-full border border-border px-3 text-xs font-bold uppercase tracking-wide text-foreground transition hover:bg-muted"
      >
        {nextLocale}
      </button>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const cart = useCart();
  const t = useTranslations("navigation");
  const common = useTranslations("common");

  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;

  function isActive(href: string) {
    return href === "/"
        ? pathname === "/"
        : pathname === href || pathname.startsWith(`${href}/`);
  }

  function closeMobileMenu() {
    setOpenPath(null);
  }

  return (
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl">
        <Container className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link
              href="/"
              onClick={closeMobileMenu}
              className="flex shrink-0 items-center gap-2"
              aria-label={common("home")}
          >
            <Image
                src="/images/logo.png"
                alt=""
                width={100}
                height={84}
                className="h-9 w-auto object-contain"
            />

            <span className="hidden font-display text-lg font-extrabold tracking-tight text-foreground min-[400px]:inline">
                        FUNDI KIPUSA
                    </span>
          </Link>

          {/* Desktop navigation */}
          <nav
              aria-label={common("mainNavigation")}
              className="hidden items-center gap-1 xl:flex"
          >
            {nav.map((item) => {
              const active = isActive(item.href);

              return (
                  <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`rounded-full px-3 py-2 text-sm font-medium transition ${
                          active
                              ? "bg-muted text-foreground"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                  >
                    {t(item.key)}
                  </Link>
              );
            })}
          </nav>

          {/* Header actions */}
          <div className="flex shrink-0 items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />

            <Link
                href="/cart"
                aria-label={
                  cart.hydrated
                      ? common("cartWithCount", {
                        count: cart.count,
                        itemLabel:
                            cart.count === 1
                                ? common("item")
                                : common("items"),
                      })
                      : common("cart")
                }
                className="relative grid h-10 w-10 place-items-center rounded-full border border-border text-foreground transition hover:bg-muted"
            >
              <ShoppingBag className="h-4 w-4" />

              {cart.hydrated && cart.count > 0 && (
                  <span
                      aria-hidden="true"
                      className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
                  >
                                {cart.count}
                            </span>
              )}
            </Link>

            <Link
                href="/donate"
                className="hidden items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:inline-flex"
            >
              <Heart className="h-4 w-4" />
              {common("donate")}
            </Link>

            {/* Mobile menu button */}
            <button
                type="button"
                aria-label={
                  open
                      ? common("closeNavigation")
                      : common("openNavigation")
                }
                aria-expanded={open}
                aria-controls="mobile-navigation"
                onClick={() =>
                    setOpenPath(open ? null : pathname)
                }
                className="grid h-10 w-10 place-items-center rounded-full border border-border text-foreground xl:hidden"
            >
              {open ? (
                  <X className="h-5 w-5" />
              ) : (
                  <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </Container>

        {/* Mobile navigation */}
        {open && (
            <nav
                id="mobile-navigation"
                aria-label={common("mobileNavigation")}
                className="border-t border-border bg-background px-4 py-4 shadow-soft xl:hidden"
            >
              <div className="mx-auto max-w-7xl space-y-1">
                {nav.map((item) => {
                  const active = isActive(item.href);

                  return (
                      <Link
                          key={item.href}
                          href={item.href}
                          onClick={closeMobileMenu}
                          aria-current={
                            active ? "page" : undefined
                          }
                          className={`block rounded-xl px-4 py-3 text-sm font-medium transition ${
                              active
                                  ? "bg-muted text-primary"
                                  : "text-foreground hover:bg-muted"
                          }`}
                      >
                        {t(item.key)}
                      </Link>
                  );
                })}

                <Link
                    href="/donate"
                    onClick={closeMobileMenu}
                    className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground"
                >
                  <Heart className="h-4 w-4" />
                  {common("donate")}
                </Link>
              </div>
            </nav>
        )}
      </header>
  );
}
