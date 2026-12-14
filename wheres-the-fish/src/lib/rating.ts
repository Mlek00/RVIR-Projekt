import type { OutingFish, Outing, Season, SeasonStats, SpotStats } from "@/types/firestore";

export function calculateOutingRating(
  fish: OutingFish[],
  terrainRating: number,
  dentexSpeciesIds: ReadonlySet<string>
): number {
  if (terrainRating < 1 || terrainRating > 5) {
    throw new Error("Ocena terena mora biti med 1 in 5.");
  }

  if (fish.some((item) => !Number.isInteger(item.caughtCount) || item.caughtCount < 0)) {
    throw new Error("Število ujetih rib mora biti nenegativno celo število.");
  }

  const totalCaught = fish.reduce((sum, item) => sum + item.caughtCount, 0);
  const presentSpecies = new Set(
    fish
      .filter((item) => item.observed || item.caughtCount > 0)
      .map((item) => item.speciesId)
  );

  const success = Math.min(totalCaught / 5, 1);
  const terrain = (terrainRating - 1) / 4;
  const hasDentex = [...presentSpecies].some((id) => dentexSpeciesIds.has(id));
  const quality = hasDentex ? 1 : 0;
  const diversity = Math.min(presentSpecies.size / 3, 1);

  const rating =
    5 * (0.45 * success + 0.2 * terrain + 0.2 * quality + 0.15 * diversity);

  return Math.round(rating * 10) / 10;
}
function average(values: number[]): number | null {
  if (values.length === 0) return null;
  const sum = values.reduce((total, value) => total + value, 0);
  return Math.round((sum / values.length) * 10) / 10;
}

function maximum(values: number[]): number | null {
  return values.length === 0 ? null : Math.max(...values);
}

function statsForSeason(outings: Outing[], season: Season): SeasonStats {
  const selected = outings.filter((outing) => outing.season === season);
  return {
    outingCount: selected.length,
    rating: average(selected.map((outing) => outing.rating)),
  };
}

export function calculateSpotStats(
  outings: Outing[],
  dentexSpeciesIds: ReadonlySet<string>
): SpotStats {
  const speciesCount = new Map<string, number>();

  for (const outing of outings) {
    const presentInThisOuting = new Set(
      outing.fish
        .filter((fish) => fish.observed || fish.caughtCount > 0)
        .map((fish) => fish.speciesId)
    );

    for (const id of presentInThisOuting) {
      speciesCount.set(id, (speciesCount.get(id) ?? 0) + 1);
    }
  }

  const speciesIds = [...speciesCount.keys()];
  const mostFrequentSpeciesId =
    [...speciesCount.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? null;

  const lastVisitedAt = outings.reduce<SpotStats["lastVisitedAt"]>(
    (latest, outing) =>
      !latest || outing.dateTime.toMillis() > latest.toMillis()
        ? outing.dateTime
        : latest,
    null
  );

  return {
    outingCount: outings.length,
    totalCaught: outings.reduce((sum, outing) => sum + outing.totalCaught, 0),
    totalUnderwaterMin: outings.reduce(
      (sum, outing) => sum + (outing.timeUnderwaterMin ?? 0),
      0
    ),
    totalInWaterMin: outings.reduce(
      (sum, outing) => sum + (outing.timeInWaterMin ?? 0),
      0
    ),
    maxDepthM: maximum(
      outings.flatMap((outing) =>
        outing.maxDepthM === undefined ? [] : [outing.maxDepthM]
      )
    ),
    longestDiveSec: maximum(
      outings.flatMap((outing) =>
        outing.longestDiveSec === undefined ? [] : [outing.longestDiveSec]
      )
    ),
    avgDepthM: average(
      outings.flatMap((outing) =>
        outing.avgDepthM === undefined ? [] : [outing.avgDepthM]
      )
    ),
    avgTerrainRating:
      average(outings.map((outing) => outing.terrainRating)),
    hasDentex: speciesIds.some((id) => dentexSpeciesIds.has(id)),
    mostFrequentSpeciesId,
    bestFishes: outings.flatMap((outing) =>
      outing.bestFish?.trim() ? [outing.bestFish.trim()] : []
    ),
    speciesIds,
    seasons: [...new Set(outings.map((outing) => outing.season))],
    rating: average(outings.map((outing) => outing.rating)),
    ratingBySeason: {
      spring: statsForSeason(outings, "spring"),
      summer: statsForSeason(outings, "summer"),
      autumn: statsForSeason(outings, "autumn"),
      winter: statsForSeason(outings, "winter"),
    },
    lastVisitedAt,
  };
}