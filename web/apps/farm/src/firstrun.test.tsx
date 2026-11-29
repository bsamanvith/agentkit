import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { plane } from "./draw";
import { FirstRun } from "./firstrun";
import { setLang } from "./words";
import type { Corner, Point } from "./types";

interface MapProps {
  goto?: Point;
  corners: Corner[];
  onStroke?: (pts: Point[]) => void;
}

// Leaflet cannot run in jsdom: a stand-in shows where the map went and
// lets the test draw on it.
const map = vi.hoisted(() => ({ props: undefined as unknown as MapProps }));
vi.mock("./map", () => ({
  FarmMap: (p: MapProps) => {
    map.props = p;
    return <div data-testid="map">{p.goto ? `${p.goto.lat},${p.goto.lng}` : "India"}</div>;
  },
}));

const pl = plane({ lat: 16.29, lng: 80.45 });
const at = (x: number, y: number) => pl.point({ x, y });

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const report = {
  status: "verified",
  measures: {
    area_m2: 2400,
    hectares: 0.24,
    acres: 0.59,
    guntas: 23.7,
    cents: 59.3,
    acres_text: "0.59 acre",
    perimeter_m: 220,
    centroid: { lat: 16.2902, lng: 80.4501 },
    corners: 4,
  },
  checks: [],
  checked_at: "2026-11-15T06:00:00Z",
};
const option = (crop: string, name: string, sow: string, harvest: string) => ({
  crop,
  name,
  names: { te: crop === "maize" ? "మొక్కజొన్న" : "శనగ" },
  kind: "cereal",
  sow,
  harvest,
  season: "rabi",
  score: 80,
  water: { need_mm: 400, rain_mm: 100, irrigation_mm: 300, gap_mm: 0, short_mm: 0 },
  risks: [],
  reasons: [],
  window: { from: "2026-11-20", to: "2026-12-15" },
});
const options = [
  option("maize", "Maize", "2026-11-25", "2027-03-10"),
  option("chickpea", "Chickpea", "2026-11-28", "2027-02-25"),
];

/** The farm API for a farmer with no plots yet; calls records each method and path. */
const recommendAsks: Record<string, unknown>[] = [];

function server({ recommend = true, place = true, soon = true } = {}) {
  const calls: string[] = [];
  recommendAsks.length = 0;
  let farm: Record<string, unknown> = {};
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const u = String(url);
      const method = init?.method ?? "GET";
      calls.push(`${method} ${u}`);
      const body = init?.body ? JSON.parse(String(init.body)) : undefined;
      if (u.startsWith("/api/places"))
        return json({ places: [{ name: "Lalapet", kind: "village", point: { lat: 16.29, lng: 80.45 }, address: "" }] });
      if (u === "/api/verify") return json(report);
      if (u === "/api/farms" && method === "POST") {
        farm = { id: "f1", ...body, report, created_at: "", updated_at: "" };
        return json(farm);
      }
      if (u === "/api/crops") return json({ crops: [{ id: "maize", name: "Maize" }] });
      if (u === "/api/recommend") {
        if (!place) return json({ error: "climate unavailable" }, 503);
        recommendAsks.push(body);
        return json({
          location: { village: "Buddayapalli", district: "YSR Kadapa" },
          soon: soon ? options : [],
          place: "Lalapet",
          point: body,
          regions: ["base", "Andhra Pradesh"],
          assumed: [
            { id: "water.rain_only", message: "" },
            { id: "soil.unknown", message: "" },
          ],
          today: "2026-11-16",
          headline: "Maize can be sown in the next 6 weeks, around 20 November 2026.",
          options: [
            ...options,
            option("mustard", "Mustard", "2026-11-30", "2027-03-01"),
            option("rice", "Rice", "", ""),
          ],
        });
      }
      if (u.endsWith("/recommend")) {
        if (!recommend) return json({ error: "climate unavailable" }, 502);
        return json({ farm: "f1", today: "2026-11-15", options: body.crops ? options.slice(0, 1) : options });
      }
      if (u.endsWith("/layout"))
        return json({
          plan: { zones: [{ crop: body.parts[0].crop, ring: [], row_bearing: 0, sow: body.parts[0].sow }] },
          report: { status: "sound", checks: [] },
        });
      if (u.endsWith("/plan") && method === "PUT") return json({ ...farm, plan: body });
      if (u.endsWith("/profile") && method === "PUT") return json({ ...farm, profile: body });
      return json({});
    }),
  );
  return calls;
}

afterEach(() => {
  vi.unstubAllGlobals();
  setLang("en");
});

/** A ring traced with a finger: many points round a 60 m by 40 m oval. */
const traced = Array.from({ length: 24 }, (_, i) =>
  at(30 * Math.cos((i / 24) * 2 * Math.PI), 20 * Math.sin((i / 24) * 2 * Math.PI)),
);

/** Screen 1 by name: the village search, picking Lalapet. */
async function findVillage(user: ReturnType<typeof userEvent.setup>) {
  expect(screen.getByRole("heading", { level: 1, name: "Where is your land?" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Type my village name" }));
  await user.type(screen.getByRole("textbox", { name: "Village name" }), "Lalapet{Enter}");
  await user.click(await screen.findByRole("button", { name: /Lalapet/ }));
}

/** The last screen: trace the field and save it. */
async function markAndSave(user: ReturnType<typeof userEvent.setup>) {
  expect(await screen.findByRole("heading", { level: 1, name: "Mark your field" })).toBeInTheDocument();
  await waitFor(() => expect(screen.getByTestId("map")).toHaveTextContent("16.29,80.45"));
  const save = screen.getByRole("button", { name: "Save my field" });
  expect(save).toBeDisabled();
  act(() => map.props.onStroke?.(traced));
  expect(await screen.findByText("Your field: 0.59 acre")).toBeInTheDocument();
  await user.click(save);
}

describe("FirstRun", () => {
  it("asks where, then water, shows crops before any drawing, and saves the chosen crop with the field", async () => {
    const calls = server();
    const onDone = vi.fn();
    const onSaved = vi.fn();
    const user = userEvent.setup();
    render(<FirstRun planner cycles onSaved={onSaved} onDone={onDone} />);
    await findVillage(user);

    expect(screen.getByRole("heading", { level: 1, name: "Do you have water besides rain?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Borewell/ }));
    expect(recommendAsks[0]).toMatchObject({ lat: 16.29, lng: 80.45, water: [{ kind: "borewell", reliable: true }] });

    // The value comes first: crops in big cards, with their dates, and nothing drawn yet.
    expect(await screen.findByRole("heading", { level: 1, name: "Good to sow near Lalapet" })).toBeInTheDocument();
    const cards = within(screen.getByRole("list", { name: "Good to sow here" })).getAllByRole("button");
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveTextContent(/Maize.*మొక్కజొన్న.*Sow:.*Harvest:.*about/);
    expect(calls).not.toContain("POST /api/farms");

    await user.click(cards[1]!);
    expect(screen.getByRole("heading", { level: 1, name: "Chickpea" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Get the plan for my field" }));
    await markAndSave(user);

    await waitFor(() => expect(onDone).toHaveBeenCalled());
    const [farm, tab] = onDone.mock.calls[0] ?? [];
    expect(tab).toBe("cycles");
    expect(farm.plan.zones[0].crop).toBe("maize"); // the stand-in server answers its first option
    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ name: "Lalapet field" }));
    expect(calls).toContain("PUT /api/farms/f1/profile");
    expect(calls).toContain("POST /api/farms/f1/recommend");
    expect(calls).toContain("PUT /api/farms/f1/plan");
  });

  it("takes the place from the phone's GPS and names the field after the village the answer finds", async () => {
    server();
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: {
        getCurrentPosition: (ok: PositionCallback) =>
          ok({ coords: { latitude: 16.29, longitude: 80.45, accuracy: 8 } } as GeolocationPosition),
      },
    });
    const onSaved = vi.fn();
    const user = userEvent.setup();
    render(<FirstRun planner cycles onSaved={onSaved} onDone={() => {}} />);
    await user.click(screen.getByRole("button", { name: "I am at my field now" }));
    await user.click(screen.getByRole("button", { name: /Only rain/ }));
    expect(recommendAsks[0]).toMatchObject({ water: [] });
    expect(await screen.findByRole("heading", { level: 1, name: "Good to sow near Buddayapalli" })).toBeInTheDocument();
    expect(screen.getByText("We took your land as rain-fed.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Mark your field" }));
    await markAndSave(user);
    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ name: "Buddayapalli field" })));
  });

  it("opens the village search when the GPS is refused", async () => {
    server();
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: {
        getCurrentPosition: (_: PositionCallback, no: PositionErrorCallback) => no({} as GeolocationPositionError),
      },
    });
    const user = userEvent.setup();
    render(<FirstRun planner cycles onDone={() => {}} />);
    await user.click(screen.getByRole("button", { name: "I am at my field now" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "We could not get your location. Type your village name instead.",
    );
    expect(screen.getByRole("textbox", { name: "Village name" })).toHaveFocus();
  });

  it("says plainly when nothing grows if sown now, and shows the next sowing time", async () => {
    server({ soon: false });
    const user = userEvent.setup();
    render(<FirstRun planner cycles onDone={() => {}} />);
    await findVillage(user);
    await user.click(screen.getByRole("button", { name: /Only rain/ }));
    expect(
      await screen.findByText("Nothing grows well if sown now. Plan for the next sowing time:"),
    ).toBeInTheDocument();
    expect(within(screen.getByRole("list", { name: "Good to sow here" })).getAllByRole("button")).toHaveLength(3);
  });

  it("never dead-ends when the crops cannot be worked out: try again, or mark the field", async () => {
    server({ place: false });
    const user = userEvent.setup();
    render(<FirstRun planner cycles onDone={() => {}} />);
    await findVillage(user);
    await user.click(screen.getByRole("button", { name: /Canal/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load crops. Check your internet.");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(recommendAsks).toHaveLength(0)); // the stand-in fails before recording
    await user.click(screen.getByRole("button", { name: "Mark your field" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Mark your field" })).toBeInTheDocument();
  });

  it("goes straight from the place to the map when crop planning is off", async () => {
    server();
    const onDone = vi.fn();
    const user = userEvent.setup();
    render(<FirstRun planner={false} cycles={false} onDone={onDone} />);
    await findVillage(user);
    await markAndSave(user);
    await waitFor(() => expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ id: "f1" }), undefined));
  });

  it("speaks Telugu when the farmer picks it, with the crop's Telugu name first", async () => {
    server();
    const user = userEvent.setup();
    render(<FirstRun planner cycles onDone={() => {}} />);
    await user.click(screen.getByRole("button", { name: "తెలుగు" }));
    expect(screen.getByRole("heading", { level: 1, name: "మీ పొలం ఎక్కడ ఉంది?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "గ్రామం పేరు టైప్ చేస్తాను" }));
    await user.type(screen.getByRole("textbox", { name: "గ్రామం పేరు" }), "Lalapet{Enter}");
    await user.click(await screen.findByRole("button", { name: /Lalapet/ }));
    await user.click(screen.getByRole("button", { name: /బోరుబావి/ }));
    const cards = within(await screen.findByRole("list", { name: "ఇక్కడ విత్తడానికి మంచివి" })).getAllByRole("button");
    expect(cards[0]).toHaveTextContent(/^.*మొక్కజొన్న.*Maize/);
  });
});
