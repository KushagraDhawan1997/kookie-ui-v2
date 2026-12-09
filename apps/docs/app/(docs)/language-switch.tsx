"use client";

/**
 * ONE EXAMPLE, SEVERAL LANGUAGES (2026-12-02, Kushagra: "I dont want to favour one language ...
 * an ability to select language in toolbar of that example"). Each language is its own example
 * file, so the shown code is always plain, copyable code in one language. The figure renders
 * them all and shows the chosen one; the choice lives in the figure's own toolbar.
 */
import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { LanguageSquareIcon } from "@hugeicons/core-free-icons";
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
  ToolbarButton,
  iconStroke,
} from "@kushagradhawan/kookie-ui-react";

type Language = { code: string; label: string };
const Context = React.createContext<{ languages: Language[]; lang: string; setLang: (lang: string) => void } | null>(null);

export function LanguageSwitch({ languages, children }: { languages: Language[]; children: React.ReactNode }) {
  const [lang, setLang] = React.useState(languages[0]!.code);
  const value = React.useMemo(() => ({ languages, lang, setLang }), [languages, lang]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** Shows its figure only while its language is the chosen one. */
export function LanguagePane({ code, children }: { code: string; children: React.ReactNode }) {
  const ctx = React.use(Context);
  return <div hidden={ctx?.lang !== code}>{children}</div>;
}

/** The picker, for the figure's toolbar: names each language in its own script. */
export function LanguagePicker() {
  const ctx = React.use(Context);
  if (!ctx) return null;
  return (
    <Menu>
      <MenuTrigger
        render={
          <ToolbarButton iconOnly aria-label="Language">
            <HugeiconsIcon icon={LanguageSquareIcon} strokeWidth={iconStroke} aria-hidden />
          </ToolbarButton>
        }
      />
      <MenuContent>
        <MenuRadioGroup value={ctx.lang} onValueChange={(v) => ctx.setLang(String(v))}>
          {ctx.languages.map((l) => (
            <MenuRadioItem key={l.code} value={l.code}>
              <span lang={l.code} dir="rtl">
                {l.label}
              </span>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
