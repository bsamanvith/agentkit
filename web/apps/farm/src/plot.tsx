import { Button } from "@agentkit/ui/components/button";
import {
  ArrowLeft,
  CloudSun,
  Download,
  IndianRupee,
  Lightbulb,
  ListChecks,
  Map as MapIcon,
  Mountain,
  Pencil,
  Sprout,
  Sun as SunIcon,
  Trash2,
  ChevronRight,
} from "lucide-react";
import { lazy, Suspense, useState, type ReactNode } from "react";
import { api } from "./api";
import { place, shortPlace } from "./coords";
import { designShapes } from "./landview";
import type { ZoneShape } from "./map";
import { ReportView } from "./report";
import { useWords } from "./words";
import { withHolding } from "./session";
import { units, type Farm, type Group } from "./types";

// The plot page, its tab bar and their icons: a lazy chunk, so the first
// screen (the overview, or the first run) loads without them. The tabs'
// own pages load when first opened.
const FarmMap = lazy(() => import("./map").then((m) => ({ default: m.FarmMap })));
const Planning = lazy(() => import("./planning").then((m) => ({ default: m.Planning })));
const Land = lazy(() => import("./land").then((m) => ({ default: m.Land })));
const Seasons = lazy(() => import("./seasons").then((m) => ({ default: m.Seasons })));
const Prices = lazy(() => import("./prices").then((m) => ({ default: m.Prices })));
const Roadmap = lazy(() => import("./roadmap").then((m) => ({ default: m.Roadmap })));
const Cycles = lazy(() => import("./cycles"));
const Ideas = lazy(() => import("./ideas"));
const Care = lazy(() => import("./alerts").then((m) => ({ default: m.Care })));

function message(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

export type Tab = "map" | "cycles" | "roadmap" | "care" | "land" | "sun" | "plan" | "prices" | "ideas" | "edit";

/** A plot: its map and checks, and a tab per feature that is on. */
export default function FarmDetail({
  farm,
  tab: initial,
  others,
  group,
  planner,
  cycles,
  surveyor,
  weather,
  automations,
  prices,
  ideas,
  roadmap,
  onChanged,
  onEdit,
  onOpenGroup,
  onDeleted,
}: {
  farm: Farm;
  tab?: Tab;
  others: Farm[];
  group?: Group;
  planner: boolean;
  /** Crop cycles are served: the Cycles tab. */
  cycles: boolean;
  surveyor: boolean;
  weather: boolean;
  automations: boolean;
  prices: boolean;
  /** The idea check is served: the Ideas tab. */
  ideas: boolean;
  roadmap: boolean;
  onChanged: (f: Farm) => void;
  onEdit: () => void;
  onOpenGroup: (id: string) => void;
  onDeleted: () => void;
}) {
  const { t } = useWords();
  const [confirm, setConfirm] = useState(false);
  const [zones, setZones] = useState<ZoneShape[]>([]);
  const planned = (farm.plan?.zones.length ?? 0) > 0;
  // The field's home is its crop: what grows, its dates and this week's
  // work (basics first). Everything else is one row away under "More
  // about this field", each a page of its own with a way back.
  const home: Tab = cycles ? "cycles" : "map";
  const [tab, setTabState] = useState<Tab>(initial ?? home);
  const setTab = (x: Tab) => {
    setTabState(x);
    document.getElementById("main")?.scrollTo({ top: 0 });
  };
  const [error, setError] = useState("");
  const outlines = others
    .filter((o) => o.id !== farm.id)
    .map((o) => ({ id: o.id, name: o.name, corners: o.boundary.corners }));
  const pages: { id: Tab; label: string; icon: ReactNode; on: boolean }[] = [
    { id: "care", label: t("Weather"), icon: <CloudSun />, on: weather || (planner && automations) },
    { id: "roadmap", label: t("All the season's work"), icon: <ListChecks />, on: roadmap && planned },
    { id: "prices", label: t("Market prices"), icon: <IndianRupee />, on: prices },
    { id: "map", label: t("Map of the field"), icon: <MapIcon />, on: home !== "map" },
    { id: "plan", label: t("Season plan"), icon: <Sprout />, on: planner },
    { id: "ideas", label: t("Other crops to try"), icon: <Lightbulb />, on: ideas },
    { id: "land", label: t("Land and layout"), icon: <Mountain />, on: surveyor },
    { id: "sun", label: t("Sun and seasons"), icon: <SunIcon />, on: planner },
    { id: "edit", label: t("Edit field"), icon: <Pencil />, on: true },
  ];
  const page = pages.find((x) => x.id === tab);
  return (
    <div className={`mx-auto flex w-full flex-col gap-5 ${tab === home && home === "cycles" ? "max-w-3xl" : ""}`}>
      {tab === home ? (
        <div className="flex min-w-0 flex-col gap-1">
          {group && (
            <button
              className="flex min-h-10 items-center gap-1 self-start text-base font-medium text-muted-foreground hover:text-foreground"
              onClick={() => onOpenGroup(group.id)}
            >
              <ArrowLeft className="size-4" aria-hidden="true" /> {group.name}
            </button>
          )}
          <h1 className="text-[1.75rem] leading-tight font-bold">{farm.name}</h1>
          <p className="text-lg text-[#44403c] dark:text-stone-300">
            {farm.report.measures?.acres_text}
            {shortPlace(farm.report.location) ? ` · ${shortPlace(farm.report.location)}` : ""}
          </p>
        </div>
      ) : (
        <div className="flex min-w-0 flex-col gap-1">
          <button
            className="-ml-2 flex min-h-12 items-center gap-1 self-start rounded-lg px-2 text-base font-medium text-[#44403c] hover:bg-ak-hover dark:text-stone-300"
            onClick={() => setTab(home)}
          >
            <ArrowLeft className="size-5" aria-hidden="true" /> {farm.name}
          </button>
          <h1 className="text-[1.75rem] leading-tight font-bold">{page?.label}</h1>
        </div>
      )}
      {error && (
        <p role="alert" className="text-base text-ak-bad">
          {error}
        </p>
      )}
      {tab === "edit" && (
        <div className="flex flex-col gap-3">
          <p className="text-lg">
            {farm.report.measures?.acres_text}
            {place(farm.report.location) ? ` · ${place(farm.report.location)}` : ""}
          </p>
          <Button variant="outline" className="h-12 justify-start text-base" onClick={onEdit}>
            <Pencil /> Rename or redraw the field
          </Button>
          <Button variant="outline" className="h-12 justify-start text-base" asChild>
            <a href={withHolding(`/api/farms/${encodeURIComponent(farm.id)}/geojson`)} download>
              <Download /> Download the boundary (GeoJSON)
            </a>
          </Button>
          {confirm ? (
            <div
              role="group"
              aria-label="Delete the field?"
              className="flex flex-col gap-2 rounded-xl border-2 border-[#b91c1c] p-4"
            >
              <p className="text-lg">Delete “{farm.name}” and all its plans? This cannot be undone.</p>
              <Button
                variant="destructive"
                className="h-12 text-base"
                onClick={() => api.remove(farm.id).then(onDeleted, (e: unknown) => setError(message(e)))}
              >
                Delete “{farm.name}” for good
              </Button>
              <Button variant="ghost" className="h-12 text-base" onClick={() => setConfirm(false)}>
                Keep it
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              className="h-12 justify-start text-base text-ak-bad"
              onClick={() => setConfirm(true)}
            >
              <Trash2 /> Delete this field
            </Button>
          )}
        </div>
      )}
      {/* A tab's page loads when first opened; the tab bar stays meanwhile. */}
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
        {tab === "care" && <Care farm={farm} weather={weather} automations={automations} />}
        {tab === "land" && <Land farm={farm} onFarm={onChanged} />}
        {tab === "sun" && <Seasons farm={farm} />}
        {tab === "prices" && <Prices farm={farm} />}
        {tab === "ideas" && <Ideas farm={farm} />}
        {tab === "roadmap" && <Roadmap farm={farm} />}
        {tab === "cycles" && <Cycles farm={farm} onFarm={onChanged} />}
        <div className={tab === "map" ? "grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]" : "hidden"}>
          <FarmMap
            corners={farm.boundary.corners}
            others={outlines}
            zones={[...zones, ...designShapes(farm.design)]}
            flagged={farm.report.checks.flatMap((c) => (c.severity === "info" ? [] : (c.corners ?? [])))}
            fit={1}
            className="h-[55vh] min-h-72 w-full overflow-hidden rounded-xl border shadow-sm lg:h-[70vh]"
          />
          <div className="rounded-xl border bg-ak-surface p-4 shadow-sm">
            <ReportView report={farm.report} />
            {farm.declared && (
              <p className="mt-3 text-sm text-muted-foreground">
                On papers: {farm.declared.value}{" "}
                {units.find((u) => u.id === farm.declared?.unit)?.label ?? farm.declared.unit}
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              Checked {new Date(farm.report.checked_at).toLocaleString()}
            </p>
          </div>
        </div>
        {planner && (
          <div className={tab === "plan" ? "" : "hidden"}>
            <Planning farm={farm} onFarm={onChanged} onZones={setZones} onShowMap={() => setTab("map")} />
          </div>
        )}
      </Suspense>
      {tab === home && (
        <section aria-labelledby="more-title" className="flex flex-col gap-2">
          <h2 id="more-title" className="mt-2 text-xl font-semibold">
            {t("More about this field")}
          </h2>
          <ul className="flex flex-col overflow-hidden rounded-2xl border-2 bg-ak-surface">
            {pages
              .filter((x) => x.on)
              .map((x) => (
                <li key={x.id} className="border-b last:border-b-0">
                  <button
                    onClick={() => setTab(x.id)}
                    className="flex min-h-14 w-full items-center gap-4 px-4 text-left text-lg hover:bg-ak-hover [&_svg]:size-6 [&_svg]:shrink-0 [&_svg]:text-[#3f6212] dark:[&_svg]:text-[#bef264]"
                  >
                    {x.icon}
                    <span className="flex-1">{x.label}</span>
                    <ChevronRight className="text-muted-foreground" aria-hidden="true" />
                  </button>
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}
