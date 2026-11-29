import { cn } from "@agentkit/ui";
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { setLang, useWords } from "./words";

// The big pieces of the farmer's first screens and home: one question a
// screen, 56 px buttons with words beside every icon, 18 px text and
// colours that read in sunlight (apps/farm/docs/DESIGN.md).

type BigProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: "primary" | "secondary" | "plain";
  icon?: ReactNode;
};

/** A full-width 56 px button: the one thing to do on a screen, or its alternative. */
export function BigButton({ kind = "primary", icon, className, children, ...rest }: BigProps) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        "flex min-h-14 w-full items-center justify-center gap-3 rounded-xl px-5 text-lg font-semibold transition-colors",
        "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#3f6212]",
        "disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-6 [&_svg]:shrink-0",
        kind === "primary" && "bg-[#3f6212] text-white hover:bg-[#365314]",
        kind === "secondary" &&
          "border-2 border-[#3f6212] bg-ak-surface text-[#3f6212] hover:bg-[#3f6212]/5 dark:text-[#bef264]",
        kind === "plain" &&
          "min-h-12 text-base font-medium text-[#44403c] underline-offset-4 hover:underline dark:text-stone-300",
        className,
      )}
    >
      {icon}
      {children}
    </button>
  );
}

/** A big tappable card: the whole card is the target. */
export function BigChoice({
  className,
  children,
  selected,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        "flex min-h-16 w-full items-center gap-4 rounded-2xl border-2 bg-ak-surface p-4 text-left transition-colors",
        "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#3f6212]",
        "hover:border-[#3f6212]/60",
        selected ? "border-[#3f6212] bg-[#3f6212]/5" : "border-[#d6d3d1] dark:border-stone-700",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** English or Telugu, always in reach on the farmer's screens. */
export function LangPill() {
  const { lang } = useWords();
  const item = (l: "te" | "en", label: string) => (
    <button
      type="button"
      lang={l}
      aria-pressed={lang === l}
      onClick={() => setLang(l)}
      className={cn(
        "min-h-11 rounded-full px-4 text-base font-medium",
        lang === l ? "bg-[#3f6212] text-white" : "text-[#44403c] dark:text-stone-300",
      )}
    >
      {label}
    </button>
  );
  return (
    <div
      role="group"
      aria-label="Language"
      className="flex rounded-full border-2 border-[#d6d3d1] p-0.5 dark:border-stone-700"
    >
      {item("te", "తెలుగు")}
      {item("en", "English")}
    </div>
  );
}

/** One screen of a guided path: its question as the heading, focused when it opens. */
export function Screen({
  title,
  sub,
  back,
  children,
  footer,
}: {
  title: string;
  /** A line under the question. */
  sub?: ReactNode;
  /** Goes a screen back; the arrow is left out on the first screen. */
  back?: () => void;
  children: ReactNode;
  /** The screen's main action, kept at the bottom. */
  footer?: ReactNode;
}) {
  const { t } = useWords();
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    h.current?.focus();
  }, [title]);
  return (
    <section aria-label={title} className="mx-auto flex w-full max-w-xl flex-col gap-5 pb-6 text-lg">
      <div className="flex min-h-12 items-center justify-between gap-2">
        {back ? (
          <button
            type="button"
            onClick={back}
            className="-ml-2 flex min-h-12 items-center gap-1 rounded-lg px-2 text-base font-medium text-[#44403c] dark:text-stone-300"
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              ←
            </span>
            {t("Back")}
          </button>
        ) : (
          <span />
        )}
        <LangPill />
      </div>
      <div className="flex flex-col gap-2">
        <h1 ref={h} tabIndex={-1} className="text-[1.75rem] leading-tight font-bold outline-none">
          {title}
        </h1>
        {sub && <div className="text-lg text-[#44403c] dark:text-stone-300">{sub}</div>}
      </div>
      {children}
      {footer && <div className="mt-2 flex flex-col gap-3">{footer}</div>}
    </section>
  );
}

const cropEmoji: Record<string, string> = {
  rice: "🌾",
  wheat: "🌾",
  maize: "🌽",
  groundnut: "🥜",
  sunflower: "🌻",
  tomato: "🍅",
  chilli: "🌶️",
  onion: "🧅",
  garlic: "🧄",
  potato: "🥔",
  brinjal: "🍆",
  carrot: "🥕",
  cucumber: "🥒",
  watermelon: "🍉",
  muskmelon: "🍈",
  banana: "🍌",
  mango: "🥭",
  coconut: "🥥",
  grapes: "🍇",
  lemon: "🍋",
  sweet_lime: "🍋",
  pomegranate: "🍎",
  cotton: "🧶",
  sugarcane: "🎋",
  cabbage: "🥬",
  cauliflower: "🥦",
};
const kindEmoji: Record<string, string> = {
  cereal: "🌾",
  pulse: "🫘",
  oilseed: "🌻",
  vegetable: "🥬",
  fruit: "🌳",
  spice: "🌶️",
  fibre: "🌿",
  cash: "🌱",
};

/** A picture for a crop, so a farmer who reads little still knows it. */
export function CropPicture({ crop, kind, className }: { crop: string; kind?: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#ecfccb] text-4xl dark:bg-[#1a2e05]",
        className,
      )}
    >
      {cropEmoji[crop] ?? (kind && kindEmoji[kind]) ?? "🌱"}
    </span>
  );
}
