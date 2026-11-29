import { Button } from "@agentkit/ui/components/button";
import { AlertTriangle, Info, Pencil, Sprout, X } from "lucide-react";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { api, ApiError, call } from "./api";
import {
  cropsOf,
  addDays,
  cyclesApi,
  dayLabel,
  edited,
  sameCycle,
  span,
  type Cycle,
  type Line,
  type Method,
  type Position,
  type WeekTask,
} from "./cycles-data";
import type { Crop, Farm, Plan, Soil, WaterKind } from "./types";

// The plot's crop cycles: the current one first (crop, dates, this week's
// work: the basic path), then, one tap away, our suggestion beside the
// farmer's own for up to three cycles. Nothing here is required.

// What to buy, feeding and sprays, and when to sell: optional, collapsed,
// in a chunk of their own that loads after the cycle shows.
const Extras = lazy(() => import("./cycle-extras"));

function message(e: unknown): string {
  if (e instanceof ApiError && e.planReport) {
    const errs = e.planReport.checks.filter((c) => c.severity === "error").map((c) => c.message);
    if (errs.length > 0) return errs.join(" ");
  }
  return e instanceof Error ? e.message : String(e);
}

const names: Record<number, string> = { 0: "Your crop", 1: "Next crop", 2: "The one after" };

function Card({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="rounded-2xl border-2 bg-ak-surface p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** What a cycle is: crops, sowing and harvest, in the farmer's words. */
function Summary({ c }: { c: Cycle }) {
  return (
    <div className="flex flex-col gap-1 text-lg">
      <p className="text-2xl font-bold">{cropsOf(c)}</p>
      <p>
        {c.sow_kind === "actual" ? "Sown " : "Sow "}
        {dayLabel(c.sow)}
        {c.harvest ? " · harvest around " + dayLabel(c.harvest) : " · harvest not known"}
      </p>
      {c.areas.length > 1 && (
        <ul className="text-xs text-muted-foreground">
          {c.areas.map((a) => (
            <li key={a.zone}>
              Area {a.zone + 1}: {a.crop_name} · {a.area_ha} ha · sow {dayLabel(a.sow)}
            </li>
          ))}
        </ul>
      )}
      {c.method === "organic" && <p className="text-xs text-[#4d7c0f]">Grown organic</p>}
    </div>
  );
}

/** The plot's cycles (the default export, for React.lazy). */
export default function Cycles({ farm, onFarm }: { farm: Farm; onFarm?: (f: Farm) => void }) {
  const [line, setLine] = useState<Line>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const ctl = new AbortController();
    cyclesApi.get(farm.id, ctl.signal).then(setLine, (e: unknown) => {
      if (!ctl.signal.aborted) setError(message(e));
    });
    return () => ctl.abort();
  }, [farm.id]);

  const run = async (f: () => Promise<Line>, savesPlan = false) => {
    setBusy(true);
    setError("");
    try {
      setLine(await f());
      // The current cycle is the saved plan: the other tabs follow it.
      if (savesPlan && onFarm) await api.farm(farm.id).then(onFarm, () => undefined);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };

  if (!line)
    return error ? (
      <p role="alert" className="text-sm text-ak-bad">
        {error}
      </p>
    ) : (
      <p className="text-sm text-muted-foreground">Working out the cycles…</p>
    );

  const [now, ...later] = line.cycles;
  return (
    <div className="flex flex-col gap-4">
      {error && (
        <p role="alert" className="text-sm text-ak-bad">
          {error}
        </p>
      )}
      {now && (
        <>
          {farm.plan && farm.plan.zones.length > 0 && <ThisWeek farm={farm} />}
          <Now
            line={line}
            p={now}
            farm={farm}
            busy={busy}
            run={run}
            onLand={(f) => {
              onFarm?.(f);
              void run(() => cyclesApi.get(farm.id));
            }}
          />
        </>
      )}
      {later.length > 0 && !more && (
        <Button variant="outline" className="self-start" onClick={() => setMore(true)}>
          What comes after: the next {later.length === 1 ? "crop" : `${later.length} crops`}
        </Button>
      )}
      {more && line.cycles.length > 1 && <Timeline line={line} />}
      {more && later.map((p) => <Place key={p.position} farm={farm} p={p} busy={busy} run={run} />)}
      {line.notes?.map((n) => (
        <p key={n.id} className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /> {n.message}
        </p>
      ))}
      {(more || !line.future) && (
        <label className="flex min-h-11 items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={line.future}
            disabled={busy}
            onChange={(e) => {
              setMore(e.target.checked);
              void run(() => cyclesApi.future(farm.id, e.target.checked));
            }}
          />
          Plan the crops after this one
        </label>
      )}
    </div>
  );
}

type Run = (f: () => Promise<Line>, savesPlan?: boolean) => Promise<void>;

/** The current cycle: the basic path. */
function Now({
  line,
  p,
  farm,
  busy,
  run,
  onLand,
}: {
  line: Line;
  p: Position;
  farm: Farm;
  busy: boolean;
  run: Run;
  /** The plot's water and soil were saved. */
  onLand: (f: Farm) => void;
}) {
  const [sowing, setSowing] = useState(false);
  const [moving, setMoving] = useState(false);
  const c = p.planned;
  const sown = c?.sow_kind === "actual";
  // The server says from when the line may move on (it refuses earlier);
  // with the later cycles off, the next crop is our suggestion.
  const harvested = !!c && !!line.advance_from && line.today >= line.advance_from;
  const next = line.cycles[1]?.planned;
  // Why we suggest it: the first reason, and the crop's own when the first
  // is that it can go in soon.
  const why = c?.origin === "suggested" ? (c.reasons ?? []).slice(0, c.reasons?.[0]?.id === "sow.soon" ? 2 : 1) : [];
  return (
    <Card title={names[0] ?? ""} aside={c && <Badge c={c} />}>
      {p.rest && c && <Rest p={p} c={c} />}
      {line.assumed && !sown && <Assumed farm={farm} onSaved={onLand} />}
      {p.rest && c && <h3 className="mt-3 text-sm font-medium text-muted-foreground">What comes next</h3>}
      {c ? <Summary c={c} /> : <p className="text-lg">Nothing is suggested now: say what you will grow.</p>}
      {why.map((r) => (
        <p key={r.id} className="mt-1 text-xs text-muted-foreground">
          Why: {r.message}
        </p>
      ))}
      <Checks p={p} />
      <div className="mt-4 flex flex-wrap gap-2 [&_button]:h-12 [&_button]:text-base">
        {!p.own && p.suggested && (
          <Button
            size="lg"
            disabled={busy}
            onClick={() => void run(() => cyclesApi.set(farm.id, 0, { accept: true }), true)}
          >
            Use this
          </Button>
        )}
        <EditButton farm={farm} p={p} busy={busy} run={run} />
        {c && c.sow_kind !== "actual" && (
          <Button variant="outline" size="lg" disabled={busy} onClick={() => setSowing((s) => !s)}>
            <Sprout /> I have sown it
          </Button>
        )}
        {harvested && (
          <Button variant="outline" size="lg" disabled={busy} onClick={() => setMoving((m) => !m)}>
            Harvested: start the next cycle
          </Button>
        )}
      </div>
      {harvested && moving && c && (
        <div role="group" aria-label="Start the next cycle?" className="mt-3 rounded-lg bg-ak-bg p-3 text-sm">
          <p className="font-medium">Start the next cycle?</p>
          <p className="mt-1">
            {next ? cropsOf(next) : "The crop we suggest next"} becomes this cycle and its plan the plot&apos;s season
            plan; {cropsOf(c)} is kept as the crop before. This cannot be undone.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              size="lg"
              disabled={busy}
              onClick={() => {
                setMoving(false);
                void run(() => cyclesApi.advance(farm.id), true);
              }}
            >
              Yes, start the next cycle
            </Button>
            <Button variant="outline" size="lg" disabled={busy} onClick={() => setMoving(false)}>
              Not yet
            </Button>
          </div>
        </div>
      )}
      {sowing && (
        <SowedForm
          planned={c ? cropsOf(c) : undefined}
          today={line.today}
          busy={busy}
          onSave={(crop, day) => {
            setSowing(false);
            void run(() => cyclesApi.sown(farm.id, day, crop), true);
          }}
          onCancel={() => setSowing(false)}
        />
      )}
      {c && <MethodChoice farm={farm} p={p} busy={busy} run={run} />}
      <Suspense fallback={null}>
        <Extras addons={p.addons} sown={sown} />
      </Suspense>
    </Card>
  );
}

function Badge({ c }: { c: Cycle }) {
  return (
    <span className="rounded-full bg-ak-bg px-2 py-0.5 text-xs text-muted-foreground">
      {c.origin === "farmer" ? "Yours" : "Suggested"}
      {c.season ? ` · ${c.season}` : ""}
    </span>
  );
}

/** The work before a sowing, from the cycle's feeding schedule. */
interface PrepTask {
  key: string;
  das: number;
  date: string;
  title: string;
}

/** Nothing suits sowing soon: said plainly first, with what to do meanwhile. */
function Rest({ p, c }: { p: Position; c: Cycle }) {
  const plan = p.addons?.inputs as { schedule?: PrepTask[] } | undefined;
  const prep = (plan?.schedule ?? []).filter((t) => t.das < 0);
  return (
    <div className="mb-3 rounded-lg bg-ak-bg p-3 text-sm">
      <p className="font-medium">{p.rest?.message}</p>
      <p className="mt-1 text-muted-foreground">The land rests. Meanwhile:</p>
      <ul className="mt-1 list-disc pl-5">
        <li>Get a soil test at the agriculture office (the Soil Health Card is free): it says what the land needs.</li>
        {prep.map((t) => (
          <li key={t.key}>
            {t.title} · from {dayLabel(t.date)}
          </li>
        ))}
        <li>
          Sow {cropsOf(c)} from {dayLabel(c.sow)}.
        </li>
      </ul>
    </div>
  );
}

const waterKinds: { id: WaterKind; label: string }[] = [
  { id: "borewell", label: "Borewell" },
  { id: "open_well", label: "Open well" },
  { id: "canal", label: "Canal" },
  { id: "tank", label: "Tank or lake" },
  { id: "farm_pond", label: "Farm pond" },
];

/** The suggestion assumes rain only and an unknown soil: one tap to say otherwise. */
function Assumed({ farm, onSaved }: { farm: Farm; onSaved: (f: Farm) => void }) {
  const [open, setOpen] = useState(false);
  const [water, setWater] = useState<WaterKind[]>([]);
  const [soil, setSoil] = useState("");
  const [soils, setSoils] = useState<Soil[]>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (open && !soils) api.soils().then(setSoils, () => setSoils([]));
  }, [open, soils]);
  if (!open)
    return (
      <p className="mb-2 text-xs text-muted-foreground">
        Assuming rain only, no irrigation.{" "}
        <button
          className="min-h-8 font-medium text-foreground underline underline-offset-2"
          onClick={() => setOpen(true)}
        >
          Change: water and soil
        </button>
      </p>
    );
  const chip = (on: boolean) =>
    `min-h-10 rounded-full border px-3 py-1 text-sm ${on ? "border-[#4d7c0f] bg-[#4d7c0f]/10 font-medium" : ""}`;
  return (
    <form
      className="mb-3 flex flex-col gap-3 rounded-lg border p-3"
      aria-label="Water and soil"
      onSubmit={(e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        api
          .setProfile(farm.id, {
            ...farm.profile,
            water: water.map((kind) => ({ kind, reliable: true })),
            soil: soil || undefined,
          })
          .then(onSaved, (err: unknown) => setError(message(err)))
          .finally(() => setSaving(false));
      }}
    >
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1 text-sm font-medium">Water besides rain</legend>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={water.length === 0}
            className={chip(water.length === 0)}
            onClick={() => setWater([])}
          >
            Rain only
          </button>
          {waterKinds.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={water.includes(k.id)}
              className={chip(water.includes(k.id))}
              onClick={() => setWater((w) => (w.includes(k.id) ? w.filter((x) => x !== k.id) : [...w, k.id]))}
            >
              {k.label}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Soil
        <select
          className="h-10 rounded-md border bg-background px-2 font-normal"
          value={soil}
          onChange={(e) => setSoil(e.target.value)}
        >
          <option value="">I don&apos;t know</option>
          {(soils ?? []).map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p role="alert" className="text-sm text-ak-bad">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={saving}>
          {saving ? "Saving…" : "Save and suggest again"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

/**
 * The current cycle's work in the next week, from the season roadmap: a
 * cut-off in the next three weeks first (the insurance), then the week's
 * jobs, then the rules that hold all season.
 */
function ThisWeek({ farm }: { farm: Farm }) {
  const [week, setWeek] = useState<{ today: string; tasks: WeekTask[] }>();
  useEffect(() => {
    const ctl = new AbortController();
    call<{ today: string; tasks: WeekTask[] }>(
      "GET",
      `/api/farms/${encodeURIComponent(farm.id)}/roadmap`,
      undefined,
      ctl.signal,
    ).then(setWeek, () => setWeek(undefined)); // the work list is extra: the cycle stands without it
    return () => ctl.abort();
  }, [farm.id, farm.plan]);
  if (!week) return null;
  const { today } = week;
  const open = week.tasks.filter((t) => t.state === "open" && !t.passed);
  const standing = open.filter((t) => t.standing);
  const urgent = open.filter((t) => t.deadline && t.date >= today && t.date <= addDays(today, 21));
  const tasks = open
    .filter((t) => !t.standing && !urgent.includes(t) && t.date <= addDays(today, 7))
    // Work dated before today that is not overdue is still to do before the sowing.
    .map((t) => ({ ...t, late: !t.overdue && t.date < today }));
  const next = open.find((t) => !t.standing && t.date > addDays(today, 7));
  const left = (d: string) => Math.round((Date.parse(d) - Date.parse(today)) / 86_400_000);
  return (
    <>
      {urgent.map((t) => (
        <section
          key={t.id}
          role="note"
          className="flex items-start gap-3 rounded-2xl border-l-4 border-[#d97706] bg-[#fef3c7] p-4 text-[#78350f]"
        >
          <AlertTriangle className="mt-1 size-6 shrink-0" aria-hidden="true" />
          <p className="text-lg">
            <span className="font-semibold">{t.title}.</span>{" "}
            {left(t.date) === 0 ? "Today is the last day." : `${left(t.date)} days left.`}
          </p>
        </section>
      ))}
      <Card title="This week">
        {tasks.length === 0 ? (
          <p className="text-lg">
            Nothing due.
            {next && ` Next: ${next.title} · ${dayLabel(next.date)}.`}
          </p>
        ) : (
          <ul className="flex flex-col divide-y">
            {tasks.slice(0, 4).map((t) => (
              <li key={t.id} className="flex flex-col py-2 first:pt-0 last:pb-0">
                <span className="text-lg font-semibold">{t.title}</span>
                <span
                  className={
                    t.overdue ? "text-base font-medium text-ak-bad" : "text-base text-[#57534e] dark:text-stone-400"
                  }
                >
                  {t.overdue ? "Overdue" : t.late ? "Now, before sowing" : dayLabel(t.date)}
                </span>
              </li>
            ))}
          </ul>
        )}
        {standing.map((t) => (
          <p
            key={t.id}
            className="mt-3 flex items-start gap-2 border-t pt-3 text-base text-[#44403c] dark:text-stone-300"
          >
            <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> {t.title}
          </p>
        ))}
      </Card>
    </>
  );
}

/** Warnings about the farmer's own cycle: words, never changes. */
function Checks({ p }: { p: Position }) {
  if (!p.checks?.length) return null;
  return (
    <ul className="mt-2 flex flex-col gap-1 text-sm">
      {p.checks.map((c, i) => (
        <li
          key={i}
          className={`flex items-start gap-1.5 ${c.severity === "info" ? "text-muted-foreground" : "text-ak-warn"}`}
        >
          {c.severity === "info" ? (
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-label="Warning" />
          )}
          {c.message}
        </li>
      ))}
    </ul>
  );
}

function MethodChoice({ farm, p, busy, run }: { farm: Farm; p: Position; busy: boolean; run: Run }) {
  const m = p.planned?.method ?? "conventional";
  const pick = (to: Method) => void run(() => cyclesApi.set(farm.id, p.position, { method: to }));
  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5 text-sm">
      <span id={`method-${p.position}`} className="text-xs text-muted-foreground">
        How you grow it
      </span>
      <div className="flex gap-1.5" role="radiogroup" aria-labelledby={`method-${p.position}`}>
        {(["conventional", "organic"] as const).map((x) => (
          <button
            key={x}
            role="radio"
            aria-checked={m === x}
            disabled={busy || !p.planned}
            onClick={() => m !== x && pick(x)}
            className="min-h-10 rounded-full border px-3 py-1 aria-checked:border-[#4d7c0f] aria-checked:bg-[#4d7c0f]/10 aria-checked:font-medium aria-checked:text-[#3f6212] dark:aria-checked:text-[#bef264]"
          >
            {x === "organic" ? "Organic" : "With fertiliser"}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * "I already sowed": what and when, in one step. The crop defaults to the
 * planned one; a farmer who sowed something else picks it here, and it
 * becomes this cycle.
 */
function SowedForm({
  planned,
  today,
  busy,
  onSave,
  onCancel,
}: {
  planned?: string;
  today: string;
  busy: boolean;
  onSave: (crop: string, day: string) => void;
  onCancel: () => void;
}) {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [crop, setCrop] = useState("");
  const [day, setDay] = useState(today);
  useEffect(() => {
    api.crops().then(
      (cs) => setCrops(Array.isArray(cs) ? cs : []),
      () => setCrops([]),
    );
  }, []);
  return (
    <form
      className="mt-3 flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(crop, day);
      }}
    >
      <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm">
        What I sowed
        <select
          className="rounded-md border px-2 py-1"
          value={crop}
          required={!planned}
          onChange={(e) => setCrop(e.target.value)}
        >
          <option value="">{planned ? `${planned} (as planned)` : "Choose…"}</option>
          {crops.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Sown on
        <input
          type="date"
          className="rounded-md border px-2 py-1"
          value={day}
          max={today}
          onChange={(e) => setDay(e.target.value)}
          required
        />
      </label>
      <Button type="submit" size="sm" disabled={busy}>
        Save
      </Button>
      <Button type="button" variant="outline" size="sm" disabled={busy} onClick={onCancel}>
        Cancel
      </Button>
    </form>
  );
}

/** Change the crop and sowing date of each area of the planned cycle. */
function EditButton({ farm, p, busy, run }: { farm: Farm; p: Position; busy: boolean; run: Run }) {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <Button variant="outline" size="sm" disabled={busy} onClick={() => setOpen(true)}>
        <Pencil /> {p.own ? "Change" : "My own crop"}
      </Button>
    );
  return (
    <EditForm
      p={p}
      busy={busy}
      onClose={() => setOpen(false)}
      onSave={(plan) => {
        setOpen(false);
        void run(() => cyclesApi.set(farm.id, p.position, { plan }), p.position === 0);
      }}
    />
  );
}

function EditForm({
  p,
  busy,
  onClose,
  onSave,
}: {
  p: Position;
  busy: boolean;
  onClose: () => void;
  onSave: (plan: Plan) => void;
}) {
  const [crops, setCrops] = useState<Crop[]>();
  // With nothing planned, one area: the server gives it the whole plot.
  const base: Plan = p.planned?.plan ?? { zones: [{ crop: "", sow: p.from, ring: [], row_bearing: 0 }] };
  const [areas, setAreas] = useState(base.zones.map((z) => ({ crop: z.crop, sow: z.sow })));
  useEffect(() => {
    api.crops().then(
      (cs) => setCrops(cs.filter((c) => !c.perennial || p.position === 0)),
      () => setCrops([]),
    );
  }, [p.position]);
  return (
    <form
      className="mt-2 flex w-full flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(edited(base, areas));
      }}
    >
      {areas.map((a, i) => (
        <div key={i} className="flex flex-wrap items-end gap-2">
          <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm">
            {areas.length > 1 ? `Area ${i + 1}: crop` : "Crop"}
            <select
              className="rounded-md border px-2 py-1"
              value={a.crop}
              required
              onChange={(e) => setAreas((xs) => xs.map((x, k) => (k === i ? { ...x, crop: e.target.value } : x)))}
            >
              <option value="">Choose…</option>
              {(crops ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Sow on
            <input
              type="date"
              className="rounded-md border px-2 py-1"
              value={a.sow}
              required
              onChange={(e) => setAreas((xs) => xs.map((x, k) => (k === i ? { ...x, sow: e.target.value } : x)))}
            />
          </label>
        </div>
      ))}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={busy || !crops}>
          Save
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          <X /> Cancel
        </Button>
      </div>
    </form>
  );
}

/** A later cycle: our suggestion beside the farmer's own. */
function Place({ farm, p, busy, run }: { farm: Farm; p: Position; busy: boolean; run: Run }) {
  return (
    <Card
      title={names[p.position] ?? `Cycle ${p.position + 1}`}
      aside={<span className="text-xs text-muted-foreground">land free from {dayLabel(p.from)}</span>}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className={`rounded-lg border p-3 ${p.own ? "" : "border-[#4d7c0f]"}`}>
          <h3 className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">Suggested</h3>
          {p.suggested ? (
            <>
              <Summary c={p.suggested} />
              {p.suggested.reasons?.slice(0, 2).map((r) => (
                <p key={r.id} className="mt-1 text-xs text-muted-foreground">
                  {r.message}
                </p>
              ))}
              {!sameCycle(p.own, p.suggested) && (
                <Button
                  size="sm"
                  className="mt-2"
                  disabled={busy}
                  onClick={() => void run(() => cyclesApi.set(farm.id, p.position, { accept: true }))}
                >
                  Use this
                </Button>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing fits here now.</p>
          )}
        </div>
        <div className={`rounded-lg border p-3 ${p.own ? "border-[#4d7c0f]" : ""}`}>
          <h3 className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">Yours</h3>
          {p.own ? (
            <Summary c={p.own} />
          ) : (
            <p className="text-sm text-muted-foreground">Not set: the suggestion is planned.</p>
          )}
          <Checks p={p} />
          <div className="mt-2 flex flex-wrap gap-2">
            <EditButton farm={farm} p={p} busy={busy} run={run} />
            {p.own && (
              <Button
                variant="ghost"
                size="sm"
                disabled={busy}
                onClick={() => void run(() => cyclesApi.clear(farm.id, p.position))}
              >
                Follow the suggestion
              </Button>
            )}
          </div>
        </div>
      </div>
      <MethodChoice farm={farm} p={p} busy={busy} run={run} />
    </Card>
  );
}

const barColors = ["bg-[#4d7c0f]", "bg-[#a16207]", "bg-[#0f766e]"];

/** The planned cycles on one strip of months. */
function Timeline({ line }: { line: Line }) {
  const planned = line.cycles.flatMap((p) => (p.planned?.harvest ? [{ pos: p.position, c: p.planned }] : []));
  if (planned.length === 0) return null;
  const start = planned.reduce((m, { c }) => (c.sow < m ? c.sow : m), line.today);
  const end = planned.reduce((m, { c }) => (c.harvest > m ? c.harvest : m), line.today);
  return (
    <section aria-label="Timeline" className="rounded-xl border bg-ak-surface p-4 shadow-sm">
      <div className="relative h-8 overflow-hidden rounded-md bg-ak-bg">
        {planned.map(({ pos, c }) => {
          const s = span(start, end, c.sow, c.harvest);
          return (
            <div
              key={pos}
              className={`absolute top-1 bottom-1 truncate rounded px-1 text-[11px] leading-6 text-white ${barColors[pos % 3] ?? ""}`}
              style={{ left: `${s.left}%`, width: `${s.width}%` }}
              title={`${cropsOf(c)}: ${dayLabel(c.sow)} to ${dayLabel(c.harvest)}`}
            >
              {cropsOf(c)}
            </div>
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{dayLabel(start)}</span>
        <span>{dayLabel(end)}</span>
      </div>
    </section>
  );
}
