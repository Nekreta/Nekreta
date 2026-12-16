/**
 * Typical yearly electricity cost per municipality from Boio El's open API
 * (https://boio.se/el/api, CC BY 4.0: credit "Boio El" with a link).
 * Boio's examples: an apartment using 2 000 kWh a year and a house with
 * electric heating using 20 000 kWh a year, all costs and VAT included.
 */

export const BOIO_SOURCE_URL = "https://boio.se/el";
const BOIO_MUNICIPALITIES_URL = "https://boio.se/el/api/v1/kommuner";
/** Boio updates its figures monthly; one fetch a day is plenty. */
const REVALIDATE_SECONDS = 86_400;

export interface ElectricityEstimate {
  municipality: string;
  /** Electricity areas, e.g. ["SE3"]. */
  areas: string[];
  /** Kr per year incl. VAT, apartment using 2 000 kWh a year; null when Boio has no single figure. */
  apartmentYearKr: number | null;
  /** Kr per year incl. VAT, house with electric heating using 20 000 kWh a year. */
  houseYearKr: number | null;
}

type Json = Record<string, unknown>;

function isObject(value: unknown): value is Json {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
}

/** "Göteborgs kommun" and "goteborg" compare equal. */
export function normalizePlace(name: string): string {
  return name
    .toLowerCase()
    .replace(/s?\s+kommun$/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Reads one municipality from Boio's response; tolerates both `{ kommun: {...} }` and a flat object. */
export function parseMunicipality(item: unknown): ElectricityEstimate | null {
  if (!isObject(item)) return null;
  const kommun = isObject(item.kommun) ? item.kommun : item;
  const name = typeof kommun.name === "string" ? kommun.name : null;
  if (!name) return null;
  const areas = Array.isArray(kommun.areas) ? kommun.areas.filter((a): a is string => typeof a === "string") : [];
  const costs = (Array.isArray(kommun.cost) ? kommun.cost : Array.isArray(item.cost) ? item.cost : []).filter(isObject);
  const apartment = costs.map((c) => asNumber(c.apartment)).find((n) => n !== null) ?? null;
  const house = costs.map((c) => asNumber(c.house)).find((n) => n !== null) ?? null;
  if (apartment === null && house === null) return null;
  return { municipality: name, areas, apartmentYearKr: apartment, houseYearKr: house };
}

/** All municipalities in Boio's list response (an array or an object holding one). */
export function parseMunicipalities(json: unknown): ElectricityEstimate[] {
  const list = Array.isArray(json)
    ? json
    : isObject(json)
      ? (Object.values(json).find((value) => Array.isArray(value)) as unknown[] | undefined) ?? []
      : [];
  return list.map(parseMunicipality).filter((m): m is ElectricityEstimate => m !== null);
}

/** The municipality whose name matches the home's town, if any. */
export function findMunicipality(list: ElectricityEstimate[], place: string): ElectricityEstimate | null {
  const wanted = normalizePlace(place);
  if (!wanted) return null;
  return list.find((m) => normalizePlace(m.municipality) === wanted) ?? null;
}

/** Fetches Boio's list (cached for a day) and looks up the town. Null when Boio is down or the town is not a municipality. */
export async function electricityEstimateFor(place: string): Promise<ElectricityEstimate | null> {
  try {
    const response = await fetch(BOIO_MUNICIPALITIES_URL, {
      headers: { Accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!response.ok) return null;
    return findMunicipality(parseMunicipalities(await response.json()), place);
  } catch {
    return null;
  }
}
