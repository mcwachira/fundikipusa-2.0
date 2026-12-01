
"use client";

import { Button } from "@/components/ui/button";

import { Textarea } from "@/components/ui/textarea";

import { Input } from "@/components/ui/input";

import { useState, type FormEvent } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";

export function ContactForm() {
    const t = useTranslations("home.contactForm");
    const [pending, setPending] = useState(false);
    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const form = e.currentTarget;

        if (!form.reportValidity()) return;

        setPending(true);
        setMessage("");
        setSuccess(false);

        // Frontend-only until a backend is configured.
        await new Promise((resolve) => setTimeout(resolve, 500));

        setPending(false);
        setSuccess(false);
        setMessage(
            t("notConnected")
        );
    }

    const input =
        "w-full rounded-xl border border-input bg-background px-4 py-3 text-foreground outline-none transition placeholder:text-muted-foreground focus:ring-2 focus:ring-ring";

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8"
        >
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="contact-name" className="mb-2 block text-sm font-medium">
                        {t("name")}
                    </label>
                    <Input
                        id="contact-name"
                        name="name"
                        required
                        minLength={2}
                        maxLength={100}
                        placeholder={t("namePlaceholder")}
                        className={input}
                    />
                </div>

                <div>
                    <label htmlFor="contact-email" className="mb-2 block text-sm font-medium">
                        {t("email")}
                    </label>
                    <Input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        maxLength={255}
                        placeholder={t("emailPlaceholder")}
                        className={input}
                    />
                </div>
            </div>

            <div>
                <label htmlFor="contact-subject" className="mb-2 block text-sm font-medium">
                    {t("subject")}
                </label>
                <Input
                    id="contact-subject"
                    name="subject"
                    maxLength={150}
                    placeholder={t("subjectPlaceholder")}
                    className={input}
                />
            </div>

            <div>
                <label htmlFor="contact-message" className="mb-2 block text-sm font-medium">
                    {t("message")}
                </label>
                <Textarea
                    id="contact-message"
                    name="message"
                    required
                    minLength={5}
                    maxLength={1500}
                    rows={5}
                    placeholder={t("messagePlaceholder")}
                    className={input}
                />
            </div>

            <Button
                type="submit"
                disabled={pending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
                {pending ? (
                    t("pending")
                ) : (
                    <>
                        {t("submit")}
                        <Send className="h-4 w-4" />
                    </>
                )}
            </Button>

            {message && (
                <div
                    role="status"
                    className="flex items-start gap-2 rounded-xl bg-muted p-4 text-sm text-muted-foreground"
                >
                    {success && <CheckCircle2 className="h-5 w-5" />}
                    <p>{message}</p>
                </div>
            )}
        </form>
    );
}
