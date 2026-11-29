import { Button } from "@agentkit/ui/components/button";
import {
  Bell,
  ChevronRight,
  CircleUser,
  FolderPlus,
  Globe,
  LayoutGrid,
  Menu,
  MessageCircle,
  Plus,
  Sprout,
  X,
} from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { LangPill } from "./big";
import { useWords } from "./words";
import { api } from "./api";
import { shortPlace } from "./coords";
import { acresOf, plantColor, plantColors, plotsOf } from "./distribution";
import { PlotShape } from "./shape";
import type { Config, Farm, Group } from "./types";
import { openFarm } from "./session";
import type { Tab } from "./plot";
import type { Lane, Me } from "./account-api";

// The map (Leaflet), the plot page, the group pages and the assistant load
// when first needed: the overview comes up first on a slow connection.
const Editor = lazy(() => import("./editor").then((m) => ({ default: m.Editor })));
const FarmDetail = lazy(() => import("./plot"));
const GroupPage = lazy(() => import("./groups").then((m) => ({ default: m.GroupPage })));
const GroupForm = lazy(() => import("./groups").then((m) => ({ default: m.GroupForm })));
const ResearchSettings = lazy(() => import("./research").then((m) => ({ default: m.ResearchSettings })));
const Assistant = lazy(() => import("./assistant").then((m) => ({ default: m.Assistant })));
const AlertsPage = lazy(() => import("./alerts").then((m) => ({ default: m.AlertsPage })));
const MessagesPage = lazy(() => import("./messages").then((m) => ({ default: m.MessagesPage })));
const AccountPage = lazy(() => import("./account").then((m) => ({ default: m.AccountPage })));
const FirstRun = lazy(() => import("./firstrun").then((m) => ({ default: m.FirstRun })));

const loading = <p className="text-sm text-muted-foreground">Loading…</p>;

type View =
  | { kind: "home" }
  | { kind: "edit"; farm?: Farm }
  | { kind: "farm"; id: string; tab?: Tab }
  | { kind: "group"; id: string }
  | { kind: "group-form"; group?: Group }
  | { kind: "alerts" }
  | { kind: "messages" }
  | { kind: "account" };

/** The signed-in account, when the server has sign-in. */
export interface SignedIn {
  me: Me;
  lanes: Lane[];
  /** Reads the account again (after a rename or a new farm). */
  reload: () => void;
}

function message(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** A group's colour on the overview: by its place in the list. */
function groupColor(groups: Group[], id: string): string {
  return (
    plantColors[
      Math.max(
        0,
        groups.findIndex((g) => g.id === id),
      ) % plantColors.length
    ] ?? "#4d7c0f"
  );
}

export function App({ account }: { account?: SignedIn } = {}) {
  const [farms, setFarms] = useState<Farm[]>();
  const [groups, setGroups] = useState<Group[]>([]);
  const [config, setConfig] = useState<Config>();
  // A push or a message links to a plot as /?farm=<id> (the service
  // worker opens it).
  const [view, setView] = useState<View>(() => {
    const id = new URLSearchParams(window.location.search).get("farm");
    return id ? { kind: "farm", id } : { kind: "home" };
  });
  const { t } = useWords();
  const [chat, setChat] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [webSettings, setWebSettings] = useState(false);
  const [error, setError] = useState("");
  const [unread, setUnread] = useState(0);

  // The first run stays on screen while it runs, though its plot is saved
  // (and listed in the sidebar) before its last step.
  const [guide, setGuide] = useState(false);
  // A farmer with one field opens straight onto it: their crop and this
  // week's work, not a list of one. Only on the first load.
  const opened = useRef(false);
  const load = useCallback(() => {
    api.farms().then(
      (fs) => {
        setFarms(fs);
        if (fs.length === 0) setGuide(true);
        const [only] = fs;
        if (!opened.current && fs.length === 1 && only)
          setView((v) => (v.kind === "home" ? { kind: "farm", id: only.id } : v));
        opened.current = true;
      },
      (e: unknown) => setError(message(e)),
    );
    api.groups().then(setGroups, () => setGroups([]));
  }, []);
  const count = useCallback(() => {
    api.unread().then(
      (r) => setUnread(r.unread),
      () => setUnread(0),
    );
  }, []);
  useEffect(() => {
    if (config?.automations) count();
  }, [config?.automations, count, view]);
  useEffect(() => {
    load();
    api.config().then(setConfig, () => setConfig({ assistant: false, country: "" }));
  }, [load]);

  const go = (v: View) => {
    if (window.location.search) window.history.replaceState(null, "", "/");
    setGuide(false);
    setView(v);
    setDrawer(false);
    document.getElementById("main")?.scrollTo({ top: 0 });
  };
  const current = view.kind === "farm" ? farms?.find((f) => f.id === view.id) : undefined;
  // A link to a plot that is gone (or not this person's) shows the overview.
  const missing = view.kind === "farm" && farms !== undefined && !current;
  const group = view.kind === "group" ? groups.find((g) => g.id === view.id) : undefined;
  const setGroup = (g: Group) =>
    setGroups((gs) => (gs.some((x) => x.id === g.id) ? gs.map((x) => (x.id === g.id ? g : x)) : [...gs, g]));

  const nav = (
    <Sidebar
      farms={farms ?? []}
      groups={groups}
      view={view}
      onGo={go}
      onClose={drawer ? () => setDrawer(false) : undefined}
      onResearch={config?.research ? () => setWebSettings(true) : undefined}
      account={account ? account.me.holding.name : undefined}
    />
  );

  // The first run is the whole screen: one question, nothing around it.
  if ((view.kind === "home" || missing) && farms && (guide || farms.length === 0) && config)
    return (
      <main id="main" className="min-h-dvh bg-ak-bg px-4 py-3">
        <Suspense fallback={loading}>
          <FirstRun
            planner={!!config.planner}
            cycles={!!config.cycles}
            onSaved={(f) => setFarms((fs) => [...(fs ?? []).filter((x) => x.id !== f.id), f])}
            onDone={(f, tab) => {
              setFarms((fs) => [...(fs ?? []).filter((x) => x.id !== f.id), f]);
              go({ kind: "farm", id: f.id, tab });
            }}
          />
        </Suspense>
      </main>
    );

  return (
    <div className="flex h-dvh bg-ak-bg">
      <div className="hidden w-72 shrink-0 border-r bg-ak-surface lg:flex">{nav}</div>
      {drawer && (
        <div className="fixed inset-0 z-[1100] flex lg:hidden">
          <div className="w-80 max-w-[85vw] bg-ak-surface shadow-xl">{nav}</div>
          <button className="flex-1 bg-black/40" aria-label="Close the menu" onClick={() => setDrawer(false)} />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-1 border-b bg-ak-surface/95 px-2 py-1 backdrop-blur lg:px-6 lg:py-2">
          <HeadButton label={t("Menu")} className="lg:hidden" onClick={() => setDrawer(true)}>
            <Menu />
          </HeadButton>
          <button
            className="flex min-h-12 min-w-0 items-center gap-2 px-1 text-lg font-semibold lg:hidden"
            onClick={() => go({ kind: "home" })}
          >
            <Sprout className="size-6 shrink-0 text-ak-ok" aria-hidden="true" />
            <span className="truncate">{t("My fields")}</span>
          </button>
          <Crumbs view={missing ? { kind: "home" } : view} farms={farms ?? []} groups={groups} onGo={go} />
          <div className="ml-auto flex gap-1">
            {config?.automations && (
              <HeadButton
                label={t("Alerts")}
                aria-label={`Alerts, ${unread} unread`}
                onClick={() => go({ kind: "alerts" })}
              >
                <span className="relative">
                  <Bell />
                  {unread > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 rounded-full bg-ak-bad px-1.5 text-xs text-white tabular-nums">
                      {unread}
                    </span>
                  )}
                </span>
              </HeadButton>
            )}
            {config?.assistant && (
              <HeadButton
                label={t("Ask")}
                aria-label="Assistant"
                aria-pressed={chat}
                onClick={() => setChat((c) => !c)}
              >
                <MessageCircle />
              </HeadButton>
            )}
          </div>
        </header>
        <main id="main" className="flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 p-4 lg:p-6">
            <Suspense fallback={loading}>
              {error && (
                <p role="alert" className="text-sm text-ak-bad">
                  {error}
                </p>
              )}
              {(view.kind === "home" || missing) && (
                <Overview
                  farms={farms}
                  groups={groups}
                  onOpen={(id) => go({ kind: "farm", id })}
                  onOpenGroup={(id) => go({ kind: "group", id })}
                  onAdd={() => go({ kind: "edit" })}
                />
              )}
              {view.kind === "edit" && (
                <>
                  <h1 className="text-2xl font-semibold">{view.farm ? `Edit ${view.farm.name}` : "Add a plot"}</h1>
                  <Editor
                    farm={view.farm}
                    others={farms ?? []}
                    onCancel={() => go(view.farm ? { kind: "farm", id: view.farm.id } : { kind: "home" })}
                    onSaved={(f) => {
                      setFarms((fs) => [...(fs ?? []).filter((x) => x.id !== f.id), f]);
                      go({ kind: "farm", id: f.id });
                    }}
                  />
                </>
              )}
              {view.kind === "group-form" && (
                <>
                  <h1 className="text-2xl font-semibold">
                    {view.group ? `${view.group.name}: name and plots` : "New plot group"}
                  </h1>
                  {!view.group && (
                    <p className="-mt-3 max-w-2xl text-sm text-muted-foreground">
                      Keep plots you farm together in a group: the home farm, the fields by the river. Each group has
                      its own plant groups and the way they are spread over its plots.
                    </p>
                  )}
                  <GroupForm
                    group={view.group}
                    farms={farms ?? []}
                    groups={groups}
                    onCancel={() => go(view.group ? { kind: "group", id: view.group.id } : { kind: "home" })}
                    onSaved={(g) => {
                      setGroup(g);
                      go({ kind: "group", id: g.id });
                    }}
                  />
                </>
              )}
              {view.kind === "alerts" && (
                <AlertsPage
                  farms={farms ?? []}
                  onRead={count}
                  onMessages={
                    // With sign-in, who gets messages is an admin's to set.
                    config?.messages && (!account || account.me.account.roles?.includes("admin"))
                      ? () => go({ kind: "messages" })
                      : undefined
                  }
                />
              )}
              {view.kind === "messages" && <MessagesPage farms={farms ?? []} />}
              {view.kind === "account" && account && (
                <AccountPage me={account.me} lanes={account.lanes} onChanged={account.reload} onSwitch={openFarm} />
              )}
              {view.kind === "group" && group && (
                <GroupPage
                  key={group.id}
                  group={group}
                  farms={farms ?? []}
                  planner={config?.planner ?? false}
                  onGroup={setGroup}
                  onEdit={() => go({ kind: "group-form", group })}
                  onOpenPlot={(id) => go({ kind: "farm", id })}
                  onDeleted={() => {
                    setGroups((gs) => gs.filter((g) => g.id !== group.id));
                    go({ kind: "home" });
                  }}
                />
              )}
              {view.kind === "farm" && current && (
                <FarmDetail
                  key={current.id}
                  farm={current}
                  tab={view.tab}
                  others={farms ?? []}
                  group={groups.find((g) => g.plots.includes(current.id))}
                  planner={config?.planner ?? false}
                  cycles={config?.cycles ?? false}
                  surveyor={config?.surveyor ?? false}
                  weather={config?.weather ?? false}
                  automations={config?.automations ?? false}
                  prices={config?.prices ?? false}
                  ideas={config?.ideas ?? false}
                  roadmap={config?.roadmap ?? false}
                  onChanged={(f) => setFarms((fs) => fs?.map((x) => (x.id === f.id ? f : x)))}
                  onEdit={() => go({ kind: "edit", farm: current })}
                  onOpenGroup={(id) => go({ kind: "group", id })}
                  onDeleted={() => {
                    setFarms((fs) => fs?.filter((x) => x.id !== current.id));
                    setGroups((gs) => gs.map((g) => ({ ...g, plots: g.plots.filter((p) => p !== current.id) })));
                    go({ kind: "home" });
                  }}
                />
              )}
            </Suspense>
          </div>
        </main>
      </div>
      {webSettings && (
        <Suspense fallback={null}>
          <ResearchSettings onClose={() => setWebSettings(false)} />
        </Suspense>
      )}
      {chat && (
        <div className="fixed inset-0 z-[1000] sm:static sm:z-auto sm:w-96 sm:border-l">
          <Suspense fallback={loading}>
            <Assistant
              onClose={() => {
                setChat(false);
                load(); // the assistant may have saved a group or a layout
              }}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}

function Crumbs({
  view,
  farms,
  groups,
  onGo,
}: {
  view: View;
  farms: Farm[];
  groups: Group[];
  onGo: (v: View) => void;
}) {
  const items: { label: string; to?: View }[] = [{ label: "My fields", to: { kind: "home" } }];
  if (view.kind === "farm") {
    const f = farms.find((x) => x.id === view.id);
    const g = groups.find((x) => x.plots.includes(view.id));
    if (g) items.push({ label: g.name, to: { kind: "group", id: g.id } });
    items.push({ label: f?.name ?? "Plot" });
  }
  if (view.kind === "group") items.push({ label: groups.find((x) => x.id === view.id)?.name ?? "Group" });
  if (view.kind === "group-form") items.push({ label: view.group ? view.group.name : "New group" });
  if (view.kind === "edit") items.push({ label: view.farm ? view.farm.name : "New plot" });
  if (view.kind === "alerts") items.push({ label: "Alerts" });
  if (view.kind === "messages") items.push({ label: "Messages" });
  if (view.kind === "account") items.push({ label: "Account" });
  if (items.length === 1) return null;
  return (
    <nav aria-label="Where you are" className="hidden min-w-0 items-center gap-1 text-sm sm:flex">
      {items.map((it, i) => (
        <span key={i} className="flex min-w-0 items-center gap-1">
          {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />}
          {it.to && i < items.length - 1 ? (
            <button
              className="truncate text-muted-foreground hover:text-foreground"
              onClick={() => it.to && onGo(it.to)}
            >
              {it.label}
            </button>
          ) : (
            <span className="truncate font-medium">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/** A header button with its word under the icon: no icon stands alone. */
function HeadButton({
  label,
  className,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      {...rest}
      className={
        "flex min-h-12 min-w-14 flex-col items-center justify-center gap-0.5 rounded-lg px-2 text-xs font-medium text-[#44403c] hover:bg-ak-hover aria-pressed:bg-ak-select dark:text-stone-300 [&_svg]:size-6 " +
        (className ?? "")
      }
    >
      {children}
      <span>{label}</span>
    </button>
  );
}

function Sidebar({
  farms,
  groups,
  view,
  onGo,
  onClose,
  onResearch,
  account,
}: {
  farms: Farm[];
  groups: Group[];
  view: View;
  onGo: (v: View) => void;
  onClose?: () => void;
  /** Opens the web research keys, when research is on. */
  onResearch?: () => void;
  /** The farm's name, when signed in: the account page. */
  account?: string;
}) {
  const { t } = useWords();
  const grouped = new Set(groups.flatMap((g) => g.plots));
  const loose = farms.filter((f) => !grouped.has(f.id));
  const at = (v: View) =>
    v.kind === view.kind && ("id" in v && "id" in view ? v.id === view.id : !("id" in v)) ? "page" : undefined;
  const item =
    "flex min-h-12 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-base hover:bg-ak-hover aria-[current=page]:bg-ak-select aria-[current=page]:font-semibold";
  const plotItem = (f: Farm, color: string) => (
    <li key={f.id}>
      <button
        className={item}
        aria-current={at({ kind: "farm", id: f.id })}
        onClick={() => onGo({ kind: "farm", id: f.id })}
      >
        <PlotShape farms={[f]} color={color} className="size-6 shrink-0" />
        <span className="truncate">{f.name}</span>
        <span className="ml-auto shrink-0 text-sm text-muted-foreground tabular-nums">
          {f.report.measures?.acres.toFixed(1)} ac
        </span>
      </button>
    </li>
  );
  return (
    <nav aria-label="Your land" className="flex w-full flex-col">
      <div className="flex items-center justify-between px-4 py-3">
        <button
          className="flex min-h-12 items-center gap-2 text-lg font-semibold"
          onClick={() => onGo({ kind: "home" })}
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#3f6212] text-white">
            <Sprout className="size-5" aria-hidden="true" />
          </span>
          {t("My fields")}
        </button>
        {onClose && (
          <Button variant="ghost" className="size-12" aria-label="Close the menu" onClick={onClose}>
            <X className="size-6" />
          </Button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        <button className={item} aria-current={at({ kind: "home" })} onClick={() => onGo({ kind: "home" })}>
          <LayoutGrid className="size-5 text-muted-foreground" aria-hidden="true" /> {t("My fields")}
        </button>
        {groups.length > 0 && (
          <ul className="mt-2 flex flex-col gap-0.5">
            {groups.map((g) => {
              const color = groupColor(groups, g.id);
              return (
                <li key={g.id}>
                  <button
                    className={item}
                    aria-current={at({ kind: "group", id: g.id })}
                    onClick={() => onGo({ kind: "group", id: g.id })}
                  >
                    <span className="size-3 shrink-0 rounded-full" style={{ background: color }} aria-hidden="true" />
                    <span className="truncate">{g.name}</span>
                    <span className="ml-auto text-sm text-muted-foreground">{g.plots.length}</span>
                  </button>
                  {g.plots.length > 0 && (
                    <ul className="ml-4 border-l pl-1">{plotsOf(g, farms).map((f) => plotItem(f, color))}</ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {loose.length > 0 && <ul className="mt-2 flex flex-col gap-0.5">{loose.map((f) => plotItem(f, "#57534e"))}</ul>}
        <div className="mt-4 flex flex-col gap-0.5 border-t pt-3">
          <button className={item} onClick={() => onGo({ kind: "group-form" })}>
            <FolderPlus className="size-5 text-muted-foreground" aria-hidden="true" /> New group of fields
          </button>
          {onResearch && (
            <button className={item} onClick={onResearch}>
              <Globe className="size-5 text-muted-foreground" aria-hidden="true" /> Web research
            </button>
          )}
          {account && (
            <button className={item} aria-current={at({ kind: "account" })} onClick={() => onGo({ kind: "account" })}>
              <CircleUser className="size-5 text-muted-foreground" aria-hidden="true" />
              <span className="truncate">{account}</span>
            </button>
          )}
          <div className="px-3 py-2">
            <LangPill />
          </div>
        </div>
      </div>
      <div className="border-t p-3">
        <Button className="h-12 w-full text-base" onClick={() => onGo({ kind: "edit" })}>
          <Plus /> {t("Add a field")}
        </Button>
      </div>
    </nav>
  );
}

function Overview({
  farms,
  groups,
  onOpen,
  onOpenGroup,
  onAdd,
}: {
  farms?: Farm[];
  groups: Group[];
  onOpen: (id: string) => void;
  onOpenGroup: (id: string) => void;
  onAdd: () => void;
}) {
  const { t } = useWords();
  if (!farms) return loading;
  const grouped = new Set(groups.flatMap((g) => g.plots));
  const loose = farms.filter((f) => !grouped.has(f.id));
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[1.75rem] font-bold">{t("My fields")}</h1>
        <span className="text-lg text-muted-foreground">
          {farms.length} · {acresOf(farms).toFixed(1)} acres
        </span>
      </div>
      {groups.length > 0 && (
        <ul aria-label="Groups" className="grid gap-3 sm:grid-cols-2">
          {groups.map((g) => {
            const plots = plotsOf(g, farms);
            const color = groupColor(groups, g.id);
            return (
              <li key={g.id}>
                <button
                  onClick={() => onOpenGroup(g.id)}
                  className="flex min-h-20 w-full items-center gap-4 rounded-2xl border-2 bg-ak-surface p-4 text-left hover:border-[#3f6212]/60"
                >
                  <PlotShape farms={plots} color={color} className="size-16 shrink-0" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-xl font-semibold">{g.name}</span>
                    <span className="text-base text-muted-foreground">
                      {plots.length} · {acresOf(plots).toFixed(1)} acres
                    </span>
                    {g.distribution && (
                      <span className="flex flex-wrap gap-1.5 pt-1">
                        {g.distribution.plants.map((p) => (
                          <span key={p.id} className="flex items-center gap-1 text-sm">
                            <span
                              className="size-2.5 rounded-full"
                              style={{ background: plantColor(g.distribution, p.id) }}
                              aria-hidden="true"
                            />
                            {p.name}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                  <ChevronRight className="size-6 shrink-0 text-muted-foreground" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <ul aria-label="Plots" className="grid gap-3 sm:grid-cols-2">
        {(groups.length > 0 ? loose : farms).map((f) => (
          <li key={f.id}>
            <FarmCard farm={f} onOpen={() => onOpen(f.id)} />
          </li>
        ))}
      </ul>
      <button
        onClick={onAdd}
        className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#3f6212] text-lg font-semibold text-[#3f6212] dark:text-[#bef264]"
      >
        <Plus className="size-6" aria-hidden="true" /> {t("Add a field")}
      </button>
    </div>
  );
}

function FarmCard({ farm: f, onOpen }: { farm: Farm; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="flex min-h-24 w-full items-center gap-4 rounded-2xl border-2 bg-ak-surface p-4 text-left hover:border-[#3f6212]/60"
    >
      <PlotShape farms={[f]} className="size-16 shrink-0 rounded-xl bg-[#eef2e6] p-1.5 dark:bg-[#1b2117]" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-xl font-semibold">{f.name}</span>
        <span className="text-lg">{f.report.measures?.acres_text ?? "—"}</span>
        <span className="truncate text-base text-muted-foreground">{shortPlace(f.report.location)}</span>
      </span>
      <ChevronRight className="size-6 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}
