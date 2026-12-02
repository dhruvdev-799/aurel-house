import type { GalleryItem } from "@/content/home";
import { images } from "@/content/images";
import { videos } from "@/content/media";

/** The still shown for a gallery item: the photograph, or a video's poster. */
export function itemImage(item: GalleryItem) {
  return item.kind === "image" ? images[item.image] : images[videos[item.video].poster];
}

/** Accessible description of a gallery item. */
export function itemLabel(item: GalleryItem) {
  return item.kind === "image" ? images[item.image].alt : videos[item.video].title;
}
