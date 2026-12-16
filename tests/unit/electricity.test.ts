import { describe, expect, it } from "vitest";

import { findMunicipality, normalizePlace, parseMunicipalities } from "@/lib/electricity/boio";

const response = {
  kommuner: [
    {
      code: "0380",
      name: "Uppsala",
      areas: ["SE3"],
      cost: [{ area: "SE3", apartment: 9128, house: 73624 }],
    },
    { kommun: { code: "0860", name: "Hultsfred", areas: ["SE3"], cost: [{ area: "SE3", apartment: 9000, house: null }] } },
    { code: "1480", name: "Göteborg", areas: ["SE3"], cost: [{ area: "SE3", apartment: null, house: null }] },
  ],
};

describe("electricity cost from Boio El", () => {
  it("reads flat and nested municipalities and skips those without a figure", () => {
    const list = parseMunicipalities(response);
    expect(list.map((m) => m.municipality)).toEqual(["Uppsala", "Hultsfred"]);
    expect(list[1]).toEqual({ municipality: "Hultsfred", areas: ["SE3"], apartmentYearKr: 9000, houseYearKr: null });
  });

  it("matches the home's town however it is written", () => {
    const list = parseMunicipalities(response);
    expect(findMunicipality(list, "uppsala")?.apartmentYearKr).toBe(9128);
    expect(findMunicipality(list, "Hultsfreds kommun")?.municipality).toBe("Hultsfred");
    expect(findMunicipality(list, "Limhamn")).toBeNull();
  });

  it("compares names without å, ä and ö", () => {
    expect(normalizePlace("Göteborgs kommun")).toBe(normalizePlace("goteborg"));
  });
});
