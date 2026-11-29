import { LocateFixed, Search } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { api, call } from "./api";
import { BigButton, BigChoice, CropPicture, Screen } from "./big";
import { useSketch } from "./sketch";
import type { Corner, Farm, Option, PlaceAnswer, PlaceMatch, Point, Report, Water, WaterKind } from "./types";
import { dayWords, useWords, type Word } from "./words";

// The map loads only on the last screen: the first ones come up fast on a
// slow phone. The full editor (walk, type, lines, rectangle) only when asked.
const FarmMap = lazy(() => import("./map").then((m) => ({ default: m.FarmMap })));
const Editor = lazy(() => import("./editor").then((m) => ({ default: m.Editor })));

/** Where the first-run path ends: the plot, on the tab that shows its season. */
export type Landing = "cycles" | "plan" | undefined;

/** The land as the farmer gave it: where, and the water. */
interface Place {
  point: Point;
  /** The village, when we know it. */
  name?: string;
  /** The farmer stood on it (GPS). */
  here?: boolean;
}

type Step =
  | { kind: "where"; searching?: boolean }
  | { kind: "water"; place: Place }
  | { kind: "crops"; place: Place; water: WaterKind[] }
  | { kind: "crop"; place: Place; water: WaterKind[]; option: Option }
  | { kind: "mark"; place: Place; water: WaterKind[]; option?: Option };

const waters: { id: WaterKind | "rain"; label: Word; icon: string }[] = [
  { id: "rain", label: "Only rain", icon: "🌧️" },
  { id: "borewell", label: "Borewell", icon: "🚰" },
  { id: "open_well", label: "Open well", icon: "🪣" },
  { id: "canal", label: "Canal", icon: "🏞️" },
  { id: "tank", label: "Tank or lake", icon: "💧" },
  { id: "farm_pond", label: "Farm pond", icon: "🌊" },
];

const toWater = (w: WaterKind[]): Water[] => w.map((kind) => ({ kind, reliable: true }));

/**
 * The first run, for a farmer with no plots: one question a screen. Where
 * is your land, is there water besides rain, then what is good to sow
 * there, in big cards, before anything is drawn. Marking the field on the
 * map comes last, for the plan of that field.
 */
export function FirstRun({
  planner,
  cycles,
  onSaved,
  onDone,
}: {
  /** Crop planning is on: suggestions are shown before the map. */
  planner: boolean;
  /** Crop cycles are on: the path ends on the plot's crop, with this week's work. */
  cycles: boolean;
  /** The plot is saved: it can be listed now. */
  onSaved?: (f: Farm) => void;
  /** The path is over: open this plot, on this tab. */
  onDone: (f: Farm, tab?: Landing) => void;
}) {
  const [step, setStep] = useState<Step>({ kind: "where" });
  // The village, when the farmer stood on the field: the answer names it.
  const [village, setVillage] = useState<string>();
  switch (step.kind) {
    case "where":
      return (
        <Where
          searching={step.searching}
          onPlace={(place) => setStep(planner ? { kind: "water", place } : { kind: "mark", place, water: [] })}
        />
      );
    case "water":
      return (
        <WaterStep
          back={() => setStep({ kind: "where", searching: !step.place.here })}
          onWater={(water) => setStep({ kind: "crops", place: step.place, water })}
        />
      );
    case "crops":
      return (
        <Crops
          place={step.place}
          water={step.water}
          back={() => setStep({ kind: "water", place: step.place })}
          onPick={(option) => setStep({ kind: "crop", place: step.place, water: step.water, option })}
          onMark={() => setStep({ kind: "mark", place: step.place, water: step.water })}
          onNamed={setVillage}
        />
      );
    case "crop":
      return (
        <CropScreen
          option={step.option}
          back={() => setStep({ kind: "crops", place: step.place, water: step.water })}
          onGo={() => setStep({ kind: "mark", place: step.place, water: step.water, option: step.option })}
        />
      );
    case "mark":
      return (
        <Mark
          place={{ ...step.place, name: step.place.name ?? village }}
          back={() =>
            setStep(
              step.option
                ? { kind: "crop", place: step.place, water: step.water, option: step.option }
                : planner
                  ? { kind: "crops", place: step.place, water: step.water }
                  : { kind: "where" },
            )
          }
          onSaved={async (f) => {
            onSaved?.(f);
            // The water and the crop the farmer chose come with the plot;
            // either failing leaves a plot that still works.
            let farm = f;
            if (step.water.length > 0)
              farm = await api.setProfile(f.id, { ...f.profile, water: toWater(step.water) }).catch(() => farm);
            if (step.option && planner) {
              const crop = step.option.crop;
              farm = await api
                .recommend(f.id, { crops: [crop] })
                .then((r) => {
                  const o = r.options[0];
                  if (!o) return farm;
                  return api
                    .layout(f.id, [{ crop: o.crop, share: 1, sow: o.sow }])
                    .then((l) => api.savePlan(f.id, l.plan));
                })
                .catch(() => farm);
            }
            onDone(farm, cycles ? "cycles" : step.option ? "plan" : undefined);
          }}
        />
      );
  }
}

/** Screen 1: where is your land? Here, by GPS, or by the village's name. */
function Where({ searching, onPlace }: { searching?: boolean; onPlace: (p: Place) => void }) {
  const { t } = useWords();
  const [typing, setTyping] = useState(!!searching);
  const [locating, setLocating] = useState(false);
  const [problem, setProblem] = useState("");
  const [q, setQ] = useState("");
  const [found, setFound] = useState<PlaceMatch[]>();
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typing) input.current?.focus();
  }, [typing]);

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setProblem(t("We could not get your location. Type your village name instead."));
      setTyping(true);
      return;
    }
    setLocating(true);
    setProblem("");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLocating(false);
        onPlace({ point: { lat: p.coords.latitude, lng: p.coords.longitude }, here: true });
      },
      () => {
        setLocating(false);
        setProblem(t("We could not get your location. Type your village name instead."));
        setTyping(true);
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  };

  const find = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim() === "") return;
    setBusy(true);
    setProblem("");
    api
      .places(q.trim())
      .then(
        (ps) => {
          setFound(ps);
          if (ps.length === 0) setProblem(t("We could not find that village. Try a nearby town or mandal."));
        },
        () => setProblem(t("Could not search just now. Check your internet and try again.")),
      )
      .finally(() => setBusy(false));
  };

  return (
    <Screen title={t("Where is your land?")}>
      {!typing && (
        <div className="flex flex-col gap-3">
          <BigButton icon={<LocateFixed />} onClick={locate} disabled={locating}>
            {locating ? t("Finding you…") : t("I am at my field now")}
          </BigButton>
          <BigButton kind="secondary" icon={<Search />} onClick={() => setTyping(true)}>
            {t("Type my village name")}
          </BigButton>
        </div>
      )}
      {problem && (
        <p role="alert" className="rounded-xl bg-[#fef3c7] p-4 text-lg text-[#78350f]">
          {problem}
        </p>
      )}
      {typing && (
        <form role="search" onSubmit={find} className="flex flex-col gap-3">
          <label className="flex flex-col gap-2 text-lg font-semibold">
            {t("Village name")}
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              autoComplete="off"
              enterKeyHint="search"
              className="min-h-14 rounded-xl border-2 border-[#78716c] bg-ak-surface px-4 text-xl font-normal focus-visible:border-[#3f6212] focus-visible:outline-3 focus-visible:outline-[#3f6212]/30"
            />
          </label>
          <BigButton type="submit" icon={<Search />} disabled={busy || q.trim() === ""}>
            {busy ? t("Searching…") : t("Search")}
          </BigButton>
        </form>
      )}
      {found && found.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{t("Pick your village")}</h2>
          <ul aria-label={t("Pick your village")} className="flex flex-col gap-3">
            {found.map((p) => {
              const rest = p.address
                .split(",")
                .map((s) => s.trim())
                .filter((s) => s && s !== p.name && !/^\d+$/.test(s) && s !== "India")
                .slice(0, 3)
                .join(", ");
              return (
                <li key={`${p.point.lat},${p.point.lng}`}>
                  <BigChoice onClick={() => onPlace({ point: p.point, name: p.name })}>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-xl font-semibold">{p.name}</span>
                      {rest && <span className="text-base text-[#57534e] dark:text-stone-400">{rest}</span>}
                    </span>
                    <span aria-hidden="true" className="ml-auto text-2xl text-[#57534e]">
                      ›
                    </span>
                  </BigChoice>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Screen>
  );
}

/** Screen 2: water besides rain changes everything that can be grown. */
function WaterStep({ back, onWater }: { back: () => void; onWater: (w: WaterKind[]) => void }) {
  const { t } = useWords();
  return (
    <Screen title={t("Do you have water besides rain?")} sub={t("This changes what you can grow.")} back={back}>
      <ul className="grid grid-cols-2 gap-3">
        {waters.map((w) => (
          <li key={w.id}>
            <BigChoice
              className="h-full min-h-28 flex-col justify-center gap-2 text-center"
              onClick={() => onWater(w.id === "rain" ? [] : [w.id])}
            >
              <span aria-hidden="true" className="text-4xl">
                {w.icon}
              </span>
              <span className="text-lg font-semibold">{t(w.label)}</span>
            </BigChoice>
          </li>
        ))}
      </ul>
    </Screen>
  );
}

/** The crop's name in the farmer's language first, and the other under it. */
function CropName({ o, big }: { o: Option; big?: boolean }) {
  const { lang } = useWords();
  const te = o.names?.te;
  const first = lang === "te" && te ? te : o.name;
  const second = lang === "te" ? (te ? o.name : "") : te;
  return (
    <span className="flex min-w-0 flex-col">
      <span
        lang={lang === "te" && te ? "te" : "en"}
        className={big ? "text-[1.75rem] leading-tight font-bold" : "text-xl font-bold"}
      >
        {first}
      </span>
      {second && (
        <span
          lang={lang === "te" ? "en" : "te"}
          className={big ? "text-xl text-[#44403c] dark:text-stone-300" : "text-lg text-[#44403c] dark:text-stone-300"}
        >
          {second}
        </span>
      )}
    </span>
  );
}

/** When to sow, in words: the good window, or the day. */
function sowWords(o: Option, lang: string, t: (w: Word, a?: Record<string, string>) => string): string {
  const w = o.window ?? o.next;
  if (!w || w.from === w.to) return dayWords(o.sow, lang);
  const today = new Date().toISOString().slice(0, 10);
  const long = Date.parse(w.to) - Date.parse(w.from) > 120 * 86_400_000;
  // A window that is open now, or one longer than a season, reads as its
  // start: a window of a whole year says nothing to a farmer.
  if (w.from <= today) return long ? t("Now") : t("Now, until {date}", { date: dayWords(w.to, lang) });
  return long
    ? t("From {date}", { date: dayWords(w.from, lang) })
    : `${dayWords(w.from, lang)} – ${dayWords(w.to, lang)}`;
}

/** Screen 3: what is good to sow here, in big cards, before any drawing. */
function Crops({
  place,
  water,
  back,
  onPick,
  onMark,
  onNamed,
}: {
  place: Place;
  water: WaterKind[];
  back: () => void;
  onPick: (o: Option) => void;
  onMark: () => void;
  /** Told the village the answer found, for a place given by GPS. */
  onNamed?: (name: string) => void;
}) {
  const { t, lang } = useWords();
  const [answer, setAnswer] = useState<PlaceAnswer>();
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    call<PlaceAnswer>(
      "POST",
      "/api/recommend",
      { lat: place.point.lat, lng: place.point.lng, limit: 3, water: toWater(water) },
      ctl.signal,
    ).then(setAnswer, () => {
      if (!ctl.signal.aborted) setFailed(true);
    });
    return () => ctl.abort();
  }, [place.point.lat, place.point.lng, water, tries]);
  const village = place.name ?? answer?.location?.village ?? answer?.location?.sub_district;
  useEffect(() => {
    if (village && !place.name) onNamed?.(village);
  }, [village, place.name, onNamed]);
  const soon = answer?.soon ?? [];
  const shown = (soon.length > 0 ? soon : (answer?.options ?? [])).slice(0, 3);
  return (
    <Screen
      title={village ? t("Good to sow near {place}", { place: village }) : t("Good to sow here")}
      sub={
        answer && soon.length === 0 && shown.length > 0
          ? t("Nothing grows well if sown now. Plan for the next sowing time:")
          : undefined
      }
      back={back}
      footer={
        <>
          <BigButton kind="secondary" onClick={onMark}>
            {t("Mark your field")}
          </BigButton>
        </>
      }
    >
      <div aria-live="polite" className="flex flex-col gap-3">
        {!answer && !failed && (
          <>
            <p className="text-lg">{t("Finding crops for your land…")}</p>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-[#e7e5e4] motion-reduce:animate-none dark:bg-stone-800"
              />
            ))}
          </>
        )}
        {failed && (
          <>
            <p role="alert" className="rounded-xl bg-[#fef3c7] p-4 text-lg text-[#78350f]">
              {t("Could not load crops. Check your internet.")}
            </p>
            <BigButton
              kind="secondary"
              onClick={() => {
                setFailed(false);
                setTries((n) => n + 1);
              }}
            >
              {t("Try again")}
            </BigButton>
          </>
        )}
        {shown.length > 0 && (
          <p className="text-base text-[#57534e] dark:text-stone-400">{t("Tap a crop to see its plan.")}</p>
        )}
        <ul aria-label={t("Good to sow here")} className="flex flex-col gap-3">
          {shown.map((o) => (
            <li key={o.crop}>
              <BigChoice onClick={() => onPick(o)} className="items-start">
                <CropPicture crop={o.crop} kind={o.kind} />
                <span className="flex min-w-0 flex-1 flex-col gap-2">
                  <CropName o={o} />
                  <span className="text-lg">
                    <span className="font-semibold">{t("Sow")}:</span> {sowWords(o, lang, t)}
                  </span>
                  <span className="-mt-1 text-lg">
                    <span className="font-semibold">{t("Harvest")}:</span>{" "}
                    {t("about {date}", { date: dayWords(o.harvest, lang) })}
                  </span>
                </span>
                <span aria-hidden="true" className="self-center text-2xl text-[#57534e]">
                  ›
                </span>
              </BigChoice>
            </li>
          ))}
        </ul>
        {answer && water.length === 0 && (
          <p className="text-base text-[#57534e] dark:text-stone-400">{t("We took your land as rain-fed.")}</p>
        )}
      </div>
    </Screen>
  );
}

/** Screen 4: one crop, its dates, and the step to a plan for the field. */
function CropScreen({ option: o, back, onGo }: { option: Option; back: () => void; onGo: () => void }) {
  const { t, lang } = useWords();
  const why = lang === "en" ? o.reasons[0]?.message : undefined;
  return (
    <Screen
      title={lang === "te" && o.names?.te ? o.names.te : o.name}
      back={back}
      footer={
        <>
          <BigButton onClick={onGo}>{t("Get the plan for my field")}</BigButton>
          <BigButton kind="plain" onClick={back}>
            {t("See other crops")}
          </BigButton>
        </>
      }
    >
      <div className="flex items-center gap-4">
        <CropPicture crop={o.crop} kind={o.kind} className="size-20 text-5xl" />
        <span lang={lang === "te" ? "en" : "te"} className="text-2xl text-[#44403c] dark:text-stone-300">
          {lang === "te" ? (o.names?.te ? o.name : "") : (o.names?.te ?? "")}
        </span>
      </div>
      <dl className="grid gap-3 rounded-2xl border-2 border-[#d6d3d1] bg-ak-surface p-4 dark:border-stone-700">
        <div className="flex flex-col">
          <dt className="text-base text-[#57534e] dark:text-stone-400">{t("Sow")}</dt>
          <dd className="text-2xl font-bold">{sowWords(o, lang, t)}</dd>
        </div>
        <div className="flex flex-col">
          <dt className="text-base text-[#57534e] dark:text-stone-400">{t("Harvest")}</dt>
          <dd className="text-2xl font-bold">{t("about {date}", { date: dayWords(o.harvest, lang) })}</dd>
        </div>
      </dl>
      {why && <p className="text-lg text-[#44403c] dark:text-stone-300">{why}</p>}
      <p className="text-lg">
        {t("Mark your field on the map next. Then we give you dates, what to buy and this week's work.")}
      </p>
    </Screen>
  );
}

/** Screen 5: trace the field with a finger; the size shows as it is checked. */
function Mark({ place, back, onSaved }: { place: Place; back: () => void; onSaved: (f: Farm) => Promise<void> }) {
  const { t } = useWords();
  const [corners, setCorners] = useState<Corner[]>([]);
  const [checked, setChecked] = useState<{ corners: Corner[]; report: Report }>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [other, setOther] = useState(false);
  // A new object once: the map flies there when it opens.
  const [goto] = useState<Point>(() => ({ ...place.point }));
  const sketch = useSketch(corners, setCorners, "pencil");
  const name = place.name ? t("{place} field", { place: place.name }) : t("My field");

  // A report is about the corners it was made for: a new trace waits for its own.
  useEffect(() => {
    if (corners.length < 3) return;
    const ctl = new AbortController();
    const timer = setTimeout(() => {
      api.verify({ boundary: { corners, source: "map" } }, undefined, ctl.signal).then(
        (r) => setChecked({ corners, report: r }),
        () => undefined,
      );
    }, 300);
    return () => {
      clearTimeout(timer);
      ctl.abort();
    };
  }, [corners]);
  const report = checked?.corners === corners ? checked.report : undefined;

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const f = await api.create({ name, boundary: { corners, source: "map" } });
      await onSaved(f);
    } catch {
      setError(t("Could not save. Check your internet and try again."));
      setSaving(false);
    }
  };

  if (other)
    return (
      <Screen title={t("Mark your field")} back={() => setOther(false)}>
        <Suspense fallback={<p>{t("Checking…")}</p>}>
          <Editor
            others={[]}
            start={place.point}
            initialName={name}
            onCancel={() => setOther(false)}
            onSaved={(f) => void onSaved(f)}
          />
        </Suspense>
      </Screen>
    );

  const ok = corners.length >= 3 && report && report.status !== "invalid";
  return (
    <Screen
      title={t("Mark your field")}
      sub={
        <>
          {t("Trace around your field with one finger.")} {t("Move the map with two fingers.")}
        </>
      }
      back={back}
      footer={
        <>
          <BigButton onClick={() => void save()} disabled={!ok || saving}>
            {saving ? t("Saving…") : t("Save my field")}
          </BigButton>
          <BigButton kind="plain" onClick={() => setOther(true)}>
            {t("Other ways to mark")}
          </BigButton>
        </>
      }
    >
      <Suspense fallback={<div className="h-[55vh] min-h-80 rounded-2xl bg-[#e7e5e4]" />}>
        <FarmMap
          corners={corners}
          onChange={sketch.map.onChange}
          editable
          taps={false}
          stroke={sketch.map.stroke}
          onStroke={sketch.map.onStroke}
          goto={goto}
          you={place.here ? place.point : undefined}
          className="big-map h-[55vh] min-h-80 w-full overflow-hidden rounded-2xl border-2 border-[#d6d3d1]"
        />
      </Suspense>
      <div aria-live="polite" className="text-xl font-semibold">
        {corners.length >= 3 &&
          (report ? (
            report.status === "invalid" ? (
              <span className="text-[#b91c1c]">
                {t("This shape does not look right. Tap Start again and trace around the edge.")}
              </span>
            ) : (
              t("Your field: {size}", { size: report.measures?.acres_text ?? "" })
            )
          ) : (
            t("Checking…")
          ))}
        {sketch.problem && <span className="block text-lg font-normal text-[#b91c1c]">{sketch.problem}</span>}
      </div>
      {corners.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <BigButton kind="secondary" className="min-h-12 text-base" disabled={!sketch.canUndo} onClick={sketch.undo}>
            {t("Undo")}
          </BigButton>
          <BigButton kind="secondary" className="min-h-12 text-base" onClick={() => sketch.set([])}>
            {t("Start again")}
          </BigButton>
        </div>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-[#fef3c7] p-4 text-lg text-[#78350f]">
          {error}
        </p>
      )}
    </Screen>
  );
}
