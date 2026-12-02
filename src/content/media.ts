/**
 * Video registry. Every entry has a poster (an image key) so nothing ever
 * renders empty while a video loads, and sources in the order browsers
 * should try them (VP9 WebM first, MP4/MOV fallback for older Safari).
 *
 * EVERY VIDEO HERE IS A TEMPORARY STAND-IN — none shows Aurel House work.
 * Replace with the client's own footage (keep the key) and delete `credit`.
 * Keep files short (under ~20 s), muted-safe and compressed (≤ 2 MB per 480p clip).
 */
import type { Credit, ImageKey } from "@/content/images";

export type SiteVideo = {
  sources: { src: string; type: string }[];
  poster: ImageKey;
  width: number;
  height: number;
  title: string;
  credit?: Credit;
};

export const videos = {
  cakeMaking: {
    sources: [
      { src: "/media/stand-in/cake-making-480.webm", type: "video/webm" },
      { src: "/media/stand-in/cake-making-360.mov", type: "video/quicktime" },
    ],
    poster: "cakeMakingPoster",
    width: 270,
    height: 480,
    title: "A layer cake being filled and covered with buttercream",
    credit: {
      author: "Adimora chidinma",
      licence: "CC BY 4.0",
      licenceUrl: "https://creativecommons.org/licenses/by/4.0",
      source: "https://commons.wikimedia.org/wiki/File:Cake_making.webm",
    },
  },
} satisfies Record<string, SiteVideo>;

export type VideoKey = keyof typeof videos;
