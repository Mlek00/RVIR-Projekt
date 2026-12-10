import type {GeoPoint, Timestamp} from "@react-native-firebase/firestore";

export type Species = {
    name: string;
    isDentex: boolean;  //a je zobatec
};

export type OutingFish = {
    speciesId: string;
    observed: boolean;
    caughtCount: number;
};

export type Photo = {
    path: string;
    url?: string;
};

export type Spot = {
  ownerId: string;
  name: string;
  description: string;
  location: GeoPoint;
  stats: SpotStats;
  region?: string;
  photos: Photo[];
  visibility: "private";
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type Season = "spring" | "summer" | "autumn" | "winter";  

export type Outing = {
    ownerId: string;
    spotId: string;
    dateTime: Timestamp;
    season: Season;
    fish: OutingFish[];
    totalCaught: number;

    timeInWaterMin?: number;
    timeUnderwaterMin?: number;
    maxDepthM?: number;
    longestDiveSec?: number;
    avgDepthM?: number;
    terrainRating: number;

    bestFish?: string;
    photos: Photo[];
    notes?: string;
    rating: number;

    createdAt: Timestamp;
    updatedAt: Timestamp;

};

export type UserProfile = {
  displayName: string;
  email: string;
  photoUrl?: string;
  units: "metric" | "imperial";
  createdAt: Timestamp;
};

export type SeasonStats = {
  rating: number | null;
  outingCount: number;
};

export type SpotStats = {
  outingCount: number;
  totalCaught: number;
  totalUnderwaterMin: number;
  totalInWaterMin: number;
  maxDepthM: number | null;
  longestDiveSec: number | null;
  avgDepthM: number | null;
  avgTerrainRating: number | null;
  hasDentex: boolean;
  mostFrequentSpeciesId: string | null;
  bestFishes: string[];
  speciesIds: string[];
  seasons: Season[];
  rating: number | null;
  ratingBySeason: Record<Season, SeasonStats>;
  lastVisitedAt: Timestamp | null;
};