/**
 * Homepage intro window: lines of Nekreta's own Score Engine code scrolling
 * over a photo of glass skyscrapers and long apartment buildings.
 * Purely decorative.
 */

import Image from "next/image";

// Real lines from services/matching/score-engine.ts.
const CODE = `import { clampScore, getImportance } from "./priority-helpers";
export { detectPriorityConflicts } from "./conflict-detection";

function scoreBudget(
  property: Property,
  priorities: UserPriorities,
): MatchFactor {
  const { price } = property;
  const { budgetMin, budgetMax, housingIntent } = priorities;
  if (price >= budgetMin && price <= budgetMax) {
    const headroom =
      (budgetMax - price) / Math.max(budgetMax - budgetMin, 1);
    score = clampScore(80 + headroom * 20);
  } else if (price > budgetMax) {
    const overPct = budgetMax > 0 ? overBy / budgetMax : 1;
    score = clampScore(60 - overPct * 200);
  }
  return {
    category: "budget",
    score,
    weight: getImportance(priorities, "budget"),
    isRisk: price > budgetMax || score < 50,
  };
}

function scoreCommute(
  property: Property,
  priorities: UserPriorities,
  options: ScoreOptions = {},
): MatchFactor {
  const commuteMinutes =
    property.commuteMinutesByMode[priorities.commuteMode];
  const maxMinutes = priorities.commuteMaxMinutes;
  const overBy = commuteMinutes - maxMinutes;
  const score =
    overBy <= 0
      ? clampScore(80 + ((maxMinutes - commuteMinutes) / maxMinutes) * 20)
      : clampScore(80 - overBy * 4);
  return { category: "commute", score, isRisk: overBy > 10 };
}

function scoreSpace(property: Property, priorities: UserPriorities) {
  const bedroomsOk = property.bedrooms >= priorities.minBedrooms;
  const bathroomsOk = property.bathrooms >= priorities.minBathrooms;
  let score = 100;
  if (!bedroomsOk) {
    score -= (priorities.minBedrooms - property.bedrooms) * 25;
  }
  if (!bathroomsOk) {
    score -= (priorities.minBathrooms - property.bathrooms) * 15;
  }
  return { category: "space", score: clampScore(score) };
}

export function scoreProperty(property, priorities, options) {
  const factors = [
    scoreBudget(property, priorities),
    scoreCommute(property, priorities, options),
    scoreSpace(property, priorities),
    scoreSafety(property, priorities),
    scoreLifestyle(property, priorities),
  ];
  const total = factors.reduce((sum, f) => sum + f.weight, 0);
  const matchScore = Math.round(
    factors.reduce((sum, f) => sum + f.score * f.weight, 0) / total,
  );
  const conflicts = detectPriorityConflicts(priorities);
  return { property, matchScore, factors, conflicts };
}`;

// All black, no syntax colours: the code glows instead.
const COLOURS = {
  ctl: undefined,
  kw: undefined,
  str: undefined,
  num: undefined,
  fn: undefined,
  type: undefined,
  id: undefined,
} as const;

/** Small syntax colouring like the code editor: keywords, strings, numbers, functions, types and names. */
function Line({ text }: { text: string }) {
  const parts: { t: string; c?: keyof typeof COLOURS }[] = [];
  const pattern =
    /("[^"]*")|(\b\d+\b)|(\b(?:import|export|from|return|if|else)\b)|(\b(?:function|const|let)\b)|(\b[a-zA-Z_]\w*(?=\())|(\b[A-Z]\w*\b)|(\b[a-z_]\w*\b)/g;
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index! > last) parts.push({ t: text.slice(last, m.index) });
    const c = m[1] ? "str" : m[2] ? "num" : m[3] ? "ctl" : m[4] ? "kw" : m[5] ? "fn" : m[6] ? "type" : "id";
    parts.push({ t: m[0], c });
    last = m.index! + m[0].length;
  }
  if (last < text.length) parts.push({ t: text.slice(last) });
  return (
    <div className="whitespace-pre">
      {parts.map((p, i) => (
        <span key={i} className={p.c ? COLOURS[p.c] : undefined}>
          {p.t}
        </span>
      ))}
      {text.length === 0 && " "}
    </div>
  );
}

export function CodeSkyline() {
  const lines = CODE.split("\n");
  return (
    <div aria-hidden="true" className="motion-ok relative h-full w-full overflow-hidden bg-[#f4f6fa] dark:bg-[#090b0f]">
      {/* The city: glass skyscrapers and long apartment buildings. Its own night photo in dark mode. */}
      <Image
        src="/images/intro/skyline-glass-day.jpg"
        alt=""
        fill
        sizes="(min-width: 1024px) 54vw, 100vw"
        className="object-cover object-bottom dark:hidden"
      />
      <Image
        src="/images/intro/skyline-glass-night.jpg"
        alt=""
        fill
        sizes="(min-width: 1024px) 54vw, 100vw"
        className="hidden object-cover object-bottom dark:block"
      />
      {/* Soft fade at the top so the sky melts into the line above. */}
      <div className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-[#f4f6fa] to-transparent dark:from-[#090b0f]" />

      {/* The code, scrolling slowly upwards forever (two copies for a seamless loop), over the sky and the glass. */}
      <div className="absolute inset-0 px-8 pt-6 font-mono text-[10.5px] leading-[1.75] font-semibold text-black [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_75%,transparent)] [text-shadow:0_0_1px_rgba(0,0,0,0.6),0_0_8px_rgba(0,0,0,0.35),0_0_18px_rgba(244,246,250,1)] xl:px-10 xl:text-[11.5px] dark:text-white dark:[text-shadow:0_0_2px_rgba(255,255,255,0.8),0_0_10px_rgba(255,255,255,0.55),0_0_22px_rgba(180,200,255,0.35)]">
        <div className="animate-[code-scroll_60s_linear_infinite]">
          {[0, 1].map((copy) => (
            <div key={copy} className="pb-6">
              {lines.map((line, i) => (
                <Line key={`${copy}-${i}`} text={line} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
