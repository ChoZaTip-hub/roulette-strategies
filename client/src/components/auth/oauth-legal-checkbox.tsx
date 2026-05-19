import { Link } from "wouter";
import { Checkbox } from "@/components/ui/checkbox";
import { useI18n } from "@/lib/i18n";

type OAuthLegalCheckboxProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id: string;
  testId?: string;
};

export function OAuthLegalCheckbox({
  checked,
  onCheckedChange,
  id,
  testId,
}: OAuthLegalCheckboxProps) {
  const { t } = useI18n();
  return (
    <div className="flex items-start gap-2">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(c) => onCheckedChange(c === true)}
        data-testid={testId}
      />
      <label htmlFor={id} className="text-xs leading-snug text-muted-foreground cursor-pointer">
        {t.auth.acceptLegalPrefix}{" "}
        <Link href="/legal/privacy" className="text-primary underline underline-offset-2">
          {t.auth.privacyPolicy}
        </Link>
        {", "}
        <Link href="/legal/terms" className="text-primary underline underline-offset-2">
          {t.auth.publicOffer}
        </Link>{" "}
        {t.auth.andWord}{" "}
        <Link href="/legal/disclaimer" className="text-primary underline underline-offset-2">
          {t.auth.disclaimerDoc}
        </Link>
        .
      </label>
    </div>
  );
}
