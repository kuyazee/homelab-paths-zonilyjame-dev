export const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const site =
  (process.env.NEXT_PUBLIC_ORIGIN || "https://kuyazee.github.io") + base;
export const guides = {
  home: {
    related: ["apps", "files"],
    title: "How do I turn a mini PC into a smart home hub?",
    answer:
      "Use Home Assistant OS to control compatible lights, sensors and switches from one dashboard. A dedicated mini PC can run it directly. A Windows or Linux machine that already hosts other apps can run it in a virtual machine.",
    check:
      "Check your first device in the Home Assistant integration list. Some devices need a separate radio or bridge. Back up the target drive before imaging it.",
    try: "Pick one lamp. Switch it on from the dashboard, then add a sunset trigger. Run the action manually so you can test it before dark.",
    source: [
      "Find an integration",
      "https://www.home-assistant.io/integrations/",
    ],
  },
  media: {
    related: ["files", "game"],
    title: "Can a mini PC stream movies to my TV?",
    answer:
      "Yes. My pick is Emby for streaming movies, TV and music at home. Jellyfin is a good open-source alternative. Start with one folder and one screen.",
    check:
      "Check whether the TV can play your file directly. If it cannot, the server may have to convert video as it plays. That takes more processing power.",
    try: "Play a familiar scene, turn subtitles on and skip ahead. Check the server dashboard to see whether the file plays directly or needs conversion.",
    source: ["Jellyfin", "https://jellyfin.org/docs/general/quick-start/"],
  },
  files: {
    related: ["media", "home"],
    title: "How do I keep files in sync with a mini PC?",
    answer:
      "For phone photos, send a copy manually with LocalSend over your home network. For automatic folder sync, run Syncthing on the mini PC and another computer. Pair them and share one folder. The mini PC keeps a copy available while the other computer is off.",
    check:
      "Sync is different from backup. Deleting a file can remove it from every connected folder. Keep a separate backup and test a restore.",
    try: "Create a text file on one computer. Wait for it to appear on the other, then edit it there. Check that the change comes back.",
    source: [
      "File versioning",
      "https://docs.syncthing.net/users/versioning.html",
    ],
  },
  dev: {
    related: ["apps", "files"],
    title: "Can I run a coding agent on a mini PC?",
    answer:
      "Yes. OpenCode runs in a terminal on the mini PC. It can use a hosted model or a local model served by Ollama. A hosted model leaves more memory free for your project.",
    check:
      "Model size and context length affect memory use. Check available RAM before downloading a local model. Use a sample project with no private files.",
    try: "Ask the agent to explain how a test runs. Check its answer against the project, then ask for one small change and read the diff.",
    source: ["OpenCode providers", "https://opencode.ai/docs/providers/"],
  },
  game: {
    related: ["hosting", "media"],
    title: "How do I turn a mini PC into a retro console?",
    answer:
      "Without a spare drive, install RetroArch as an app. Otherwise, boot Batocera from a spare USB drive, connect the mini PC to a TV and pair a controller. This lets you try the setup without replacing your usual operating system.",
    check:
      "Writing the Batocera image erases the selected drive. Double-check its size and name. Performance varies by game and hardware.",
    try: "Try a game you own. Check sound, map the buttons and make sure you can return to the menu with the controller.",
    source: [
      "Controller setup",
      "https://wiki.batocera.org/configure_a_controller",
    ],
  },
  hosting: {
    related: ["game", "apps"],
    title: "Can I host a game server on a mini PC?",
    answer:
      "Try the game’s invite option first. For a world that stays online after you quit, look for dedicated server support. CubeCoders AMP is a paid game server panel for Windows and Linux. Check that your game offers a dedicated server and appears in AMP’s supported games before buying a license.",
    check:
      "Start one server on your home network. Test a backup restore before adding mods or a second server. Watch CPU and memory use with players connected.",
    try: "Join from a second device, make a small change to the world and restart the server. Check that your change survived. For friends online, try a private network like Tailscale.",
    source: ["Tailscale", "https://tailscale.com/kb/1017/install"],
  },
  apps: {
    related: ["dev", "home"],
    title: "How do I host my first app on a mini PC?",
    answer:
      "Start with a supported Linux installation and deploy one small app through Coolify. OpenShip is another option for projects deployed from Git.",
    check:
      "Check the installer requirements first. Keep your test app on your home network while you learn where its data lives and how to back it up.",
    try: "Create one test record, restart the app and check that the record survives. Then find the restart in the logs.",
    source: ["OpenShip on GitHub", "https://github.com/oblien/openship"],
  },
};
export function metadata(title, description, path = "") {
  const url = site + (path || "/");
  const image = {
    url: site + "/social.png",
    width: 1200,
    height: 630,
    alt: "A fluffy grey Persian cat on a mini PC in Homelab Paths",
  };
  return {
    title,
    description,
    applicationName: "Homelab Paths",
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      locale: "en_US",
      siteName: "Homelab Paths",
      type: path ? "article" : "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}
