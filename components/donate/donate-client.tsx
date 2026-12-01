"use client";

import { useState, type FormEvent } from "react";
import { kes } from "@/lib/shop-data";
import { useTranslations } from "next-intl";

const presets = [500, 1000, 2500, 5000];

export default function DonateClient() {
    const t = useTranslations("donate.form");
    const [amount, setAmount] = useState(1000);
    const [method, setMethod] = useState<"mpesa" | "card">("mpesa");
    const [monthly, setMonthly] = useState(false);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
    }

    return (
        <div className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8">
            <div className="mb-7">
                <h2 className="text-2xl font-bold">{t("title")}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {t("description")}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <fieldset>
                    <legend className="mb-3 text-sm font-semibold">
                        {t("selectAmount")}
                    </legend>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {presets.map((preset) => (
                            <button
                                key={preset}
                                type="button"
                                onClick={() => setAmount(preset)}
                                aria-pressed={amount === preset}
                                className={`rounded-full border px-3 py-3 text-sm font-semibold transition-colors ${
                                    amount === preset
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-border bg-background hover:border-primary"
                                }`}
                            >
                                {kes(preset)}
                            </button>
                        ))}
                    </div>
                </fieldset>

                <div>
                    <label htmlFor="donation-amount" className="mb-2 block text-sm font-semibold">
                        {t("customAmount")}
                    </label>

                    <input
                        id="donation-amount"
                        type="number"
                        min={10}
                        max={1000000}
                        step={1}
                        required
                        value={amount}
                        onChange={(event) =>
                            setAmount(
                                Math.min(
                                    1000000,
                                    Math.max(0, Number(event.target.value) || 0),
                                ),
                            )
                        }
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="donor-name" className="mb-2 block text-sm font-semibold">
                            {t("fullName")}
                        </label>
                        <input
                            id="donor-name"
                            name="name"
                            type="text"
                            maxLength={100}
                            autoComplete="name"
                            required
                            placeholder={t("fullNamePlaceholder")}
                            className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    <div>
                        <label htmlFor="donor-email" className="mb-2 block text-sm font-semibold">
                            {t("email")}
                        </label>
                        <input
                            id="donor-email"
                            name="email"
                            type="email"
                            maxLength={255}
                            autoComplete="email"
                            required
                            placeholder={t("emailPlaceholder")}
                            className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="donor-phone" className="mb-2 block text-sm font-semibold">
                        {t("phone")}
                    </label>
                    <input
                        id="donor-phone"
                        name="phone"
                        type="tel"
                        maxLength={15}
                        autoComplete="tel"
                        placeholder={t("phonePlaceholder")}
                        required
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                </div>

                <fieldset>
                    <legend className="mb-3 text-sm font-semibold">
                        {t("paymentMethod")}
                    </legend>

                    <div className="grid grid-cols-2 gap-3">
                        <label
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
                                method === "mpesa"
                                    ? "border-primary bg-primary/5"
                                    : "border-border"
                            }`}
                        >
                            <input
                                type="radio"
                                name="payment-method"
                                value="mpesa"
                                checked={method === "mpesa"}
                                onChange={() => setMethod("mpesa")}
                                className="accent-primary"
                            />
                            <span className="font-semibold">M-Pesa</span>
                        </label>

                        <label
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
                                method === "card"
                                    ? "border-primary bg-primary/5"
                                    : "border-border"
                            }`}
                        >
                            <input
                                type="radio"
                                name="payment-method"
                                value="card"
                                checked={method === "card"}
                                onChange={() => {
                                    setMethod("card");
                                    setMonthly(false);
                                }}
                                className="accent-primary"
                            />
                            <span className="font-semibold">{t("card")}</span>
                        </label>
                    </div>
                </fieldset>

                {method === "mpesa" && (
                    <label className="flex items-start gap-3 rounded-xl border border-border p-4 text-sm leading-6">
                        <input
                            type="checkbox"
                            checked={monthly}
                            onChange={(event) => setMonthly(event.target.checked)}
                            className="mt-1 accent-primary"
                        />
                        <span>
              <strong>{t("monthlyContribution")}</strong>
              <span className="mt-1 block text-muted-foreground">
                {t("monthlyNotice")}
              </span>
            </span>
                    </label>
                )}

                <div className="rounded-xl border border-border bg-muted p-4 text-sm leading-6 text-muted-foreground">
                    {t("unavailableNotice")}
                </div>

                <button
                    type="submit"
                    disabled
                    className="w-full rounded-full bg-primary py-3.5 font-semibold text-primary-foreground opacity-60"
                >
                    {t("submit", {
                        amount: kes(amount),
                        monthly: monthly && method === "mpesa" ? ` ${t("monthly")}` : "",
                        comingSoon: t("comingSoon"),
                    })}
                </button>
            </form>
        </div>
    );
}
