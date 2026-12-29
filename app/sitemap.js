import { site, guides } from "./site";
export const dynamic = "force-static";
export default function sitemap() {
  return [
    site + "/",
    ...Object.keys(guides).map((id) => site + "/guides/" + id + "/"),
  ].map((url) => ({ url }));
}
