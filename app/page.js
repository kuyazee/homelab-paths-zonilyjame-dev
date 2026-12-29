import Questionnaire from "./questionnaire";
import { site, base, guides, metadata as describe } from "./site";
import { paths } from "./paths";
export const metadata = describe(
  "Homelab Paths | What can I do with a mini PC?",
  "Plan your first home server in three questions. Explore six mini PC projects, from Home Assistant and Jellyfin to a coding agent or a retro console.",
);
export default function Page() {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Homelab Paths",
    url: site + "/",
    description: metadata.description,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web browser",
    isAccessibleForFree: true,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
      />
      <Questionnaire />
      <nav className="directory" aria-label="Mini PC guides">
        <details>
          <summary>What can I do with a mini PC?</summary>
          <p>
            A mini PC can automate your home, stream movies, sync files, run a
            coding agent, play retro games or host your apps. Start with one job
            and test it on your home network.
          </p>
          {Object.entries(guides).map(([id, g]) => (
            <a key={id} href={base + "/guides/" + id + "/"}>
              {g.title} <span>↗</span>
            </a>
          ))}
        </details>
      </nav>
    </>
  );
}
