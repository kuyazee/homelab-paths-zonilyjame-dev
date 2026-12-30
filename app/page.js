import Questionnaire from "./questionnaire";
import { site, base, guides, metadata as describe } from "./site";

export const metadata = describe(
  "Mini PC Homelab Planner & Home Server Guides | Homelab Paths",
  "Plan your first home server in three questions. Explore seven mini PC projects, including Emby, Jellyfin, Home Assistant and game hosting with AMP.",
);
export default function Page() {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Homelab Paths",
    url: site + "/",
    description: metadata.description,
    inLanguage: "en",
    image: site + "/social.png",
    featureList: [
      "Choose mini PC projects",
      "Preview a 3D build",
      "Plan hardware upgrades",
    ],
    hasPart: Object.entries(guides).map(([id, g]) => ({
      "@type": "TechArticle",
      headline: g.title,
      url: site + "/guides/" + id + "/",
    })),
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
      <Questionnaire>
        <nav
          className="directory"
          id="guides"
          popover="auto"
          aria-label="Mini PC guides"
        >
          <button
            popoverTarget="guides"
            popoverTargetAction="hide"
            aria-label="Close guides"
          >
            ×
          </button>
          <h2>What can I do with a mini PC?</h2>
          <p>
            A mini PC can automate your home, stream movies, sync files, run a
            coding agent, play retro games, host a game server or run your apps.
            Start with one job and test it on your home network.
          </p>
          {Object.entries(guides).map(([id, g]) => (
            <a key={id} href={base + "/guides/" + id + "/"}>
              {g.title} <span>↗</span>
            </a>
          ))}
        </nav>
      </Questionnaire>
    </>
  );
}
