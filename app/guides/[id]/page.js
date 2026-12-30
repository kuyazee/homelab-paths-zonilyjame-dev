import { paths } from "../../paths";
import { base, site, guides, metadata } from "../../site";
import { Sprite } from "../../sprites";
export function generateStaticParams() {
  return Object.keys(paths).map((id) => ({ id }));
}
export async function generateMetadata({ params }) {
  const { id } = await params;
  const g = guides[id];
  return metadata(
    g.title + " | Homelab Paths",
    g.answer,
    "/guides/" + id + "/",
  );
}
export default async function Guide({ params }) {
  const { id } = await params;
  const g = guides[id],
    path = paths[id];
  const url = site + "/guides/" + id + "/";
  const article = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: g.title,
    description: g.answer,
    articleBody: [g.answer, g.check, g.try].join(" "),
    image: site + "/social.png",
    url,
    inLanguage: "en",
    about: { "@type": "Thing", name: path.name },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
      name: g.title,
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Homelab Paths",
            item: site + "/",
          },
          { "@type": "ListItem", position: 2, name: path.name, item: url },
        ],
      },
    },
    citation: [path.base[1], g.source[1]],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }}
      />
      <div role="main">
        <article className="guide">
          <nav aria-label="Breadcrumb" className="mono">
            <a href={base + "/"}>Homelab Paths</a>
            <span aria-hidden="true">/</span>
            <Sprite id={id} />
            <span aria-current="page">{path.name}</span>
          </nav>
          <h1>{g.title}</h1>
          <p>{g.answer}</p>
          <h2>Before you start</h2>
          <p>{g.check}</p>
          <h2>Try this first</h2>
          <p>{g.try}</p>
          <h2>Official guides</h2>
          <div className="guides">
            {[path.base, g.source].map(([name, url]) => (
              <a key={url} href={url}>
                {name} ↗
              </a>
            ))}
          </div>
          <a className="primary" href={base + "/?project=" + id}>
            Plan this build →
          </a>
          <nav aria-labelledby="related">
            <h2 id="related">Related mini PC guides</h2>
            <div className="guides">
              {g.related.map((key) => (
                <a key={key} href={base + "/guides/" + key + "/"}>
                  {paths[key].name} →
                </a>
              ))}
            </div>
          </nav>
        </article>
      </div>
    </>
  );
}
