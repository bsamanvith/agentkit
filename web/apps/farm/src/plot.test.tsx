import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import FarmDetail from "./plot";
import type { Farm } from "./types";

// The tabs' pages are lazy chunks of their own: stand-ins say which opened.
vi.mock("./map", () => ({ FarmMap: () => <div>the map</div> }));
vi.mock("./cycles", () => ({ default: () => <div>the cycles</div> }));
vi.mock("./planning", () => ({ Planning: () => null }));

const farm: Farm = {
  id: "farm_1",
  name: "East plot",
  boundary: { corners: [] },
  report: { status: "verified", checks: [], checked_at: "2026-06-01T06:00:00Z" },
  created_at: "2026-06-01T06:00:00Z",
  updated_at: "2026-06-01T06:00:00Z",
};
const planned: Farm = { ...farm, plan: { zones: [{ crop: "maize", ring: [], row_bearing: 0, sow: "2026-06-20" }] } };

function show(f: Farm, cycles: boolean) {
  render(
    <FarmDetail
      farm={f}
      others={[]}
      planner
      cycles={cycles}
      surveyor={false}
      weather={false}
      automations={false}
      prices={false}
      ideas={false}
      roadmap
      onChanged={() => {}}
      onEdit={() => {}}
      onOpenGroup={() => {}}
      onDeleted={() => {}}
    />,
  );
  const more = screen.getByRole("region", { name: "More about this field" });
  return within(more)
    .getAllByRole("button")
    .map((b) => b.textContent);
}

afterEach(() => vi.unstubAllGlobals());

describe("FarmDetail", () => {
  it("opens on the field's crop, with everything else one row away", async () => {
    expect(show(farm, true)).toEqual(["Map of the field", "Season plan", "Sun and seasons", "Edit field"]);
    expect(await screen.findByText("the cycles")).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  });

  it("lists the season's work once the field has a plan, and opens a page with a way back", async () => {
    expect(show(planned, true)).toEqual([
      "All the season's work",
      "Map of the field",
      "Season plan",
      "Sun and seasons",
      "Edit field",
    ]);
    await userEvent.click(screen.getByRole("button", { name: "Map of the field" }));
    expect(screen.getByRole("heading", { level: 1, name: "Map of the field" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "More about this field" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "East plot" }));
    expect(screen.getByRole("heading", { level: 1, name: "East plot" })).toBeInTheDocument();
  });

  it("opens on the map where the server serves no cycles, and keeps delete behind Edit field", async () => {
    expect(show(farm, false)).not.toContain("Map of the field");
    expect(screen.getByText("the map")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Delete/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Edit field" }));
    expect(screen.getByRole("button", { name: "Delete this field" })).toBeInTheDocument();
  });
});
