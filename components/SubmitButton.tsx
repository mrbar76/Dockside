"use client";
// The submit button for every form. While the form is being sent every submit
// button in it is disabled, so a second tap cannot send it twice, and the one
// that was pressed says so.
import { useState, type ComponentProps } from "react";
import { useFormStatus } from "react-dom";

type Props = Omit<ComponentProps<"button">, "type" | "disabled"> & { busy?: string };

export function SubmitButton({ busy = "Saving…", children, onClick, ...rest }: Props) {
  const { pending } = useFormStatus();
  const [pressed, setPressed] = useState(false);
  const [wasPending, setWasPending] = useState(false);
  if (pending !== wasPending) {
    setWasPending(pending);
    if (!pending) setPressed(false);
  }
  const mine = pending && pressed;
  return (
    <button
      {...rest}
      type="submit"
      disabled={pending}
      aria-busy={mine || undefined}
      onClick={(e) => {
        onClick?.(e);
        // Enter in a field clicks the form's first submit button, so this sees
        // that too. A tap the browser stops for a missing field is not a send.
        const form = e.currentTarget.form;
        setPressed(!form || form.noValidate || e.currentTarget.formNoValidate || form.checkValidity());
      }}
    >
      {mine ? busy : children}
    </button>
  );
}
