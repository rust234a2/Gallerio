export const TRACKS = ["portrait", "landscape", "documentary"] as const;

export type Track = (typeof TRACKS)[number];

export const TRACK_LABELS: Record<Track, string> = {
  portrait: "人像",
  landscape: "风光",
  documentary: "纪实"
};

export function isTrack(value: string): value is Track {
  return (TRACKS as readonly string[]).includes(value);
}
