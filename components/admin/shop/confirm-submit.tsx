"use client";

import type { FormEvent, ReactNode } from "react";

export function ConfirmSubmit({
  children,
  message,
  action,
  className,
}: {
  children: ReactNode;
  message: string;
  action: (formData: FormData) => void | Promise<void>;
  className?: string;
}) {
  function confirmSubmit(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(message)) event.preventDefault();
  }

  return <form action={action} onSubmit={confirmSubmit} className={className}>{children}</form>;
}
