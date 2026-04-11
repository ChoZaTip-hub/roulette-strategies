import { lazy, Suspense, type ComponentProps } from "react";

type PhoneNumberInputDefault = typeof import("@/components/phone-number-input").default;

const PhoneNumberInput = lazy(() => import("@/components/phone-number-input"));

export type LazyPhoneNumberInputProps = ComponentProps<PhoneNumberInputDefault>;

export function LazyPhoneNumberInput(props: LazyPhoneNumberInputProps) {
  return (
    <Suspense
      fallback={
        <div
          className="h-11 w-full rounded-md border border-border/60 bg-muted/40 animate-pulse"
          aria-hidden
        />
      }
    >
      <PhoneNumberInput {...props} />
    </Suspense>
  );
}
