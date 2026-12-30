const ha = [
  "Home Assistant",
  "https://www.home-assistant.io/installation/mini-pc/",
];
const emby = ["Emby", "https://emby.media/support/articles/Quick-Start.html"];
const amp = ["AMP", "https://www.cubecoders.com/AMP"];
const tailscale = ["Tailscale", "https://tailscale.com/kb/1017/install"];
const jelly = ["Jellyfin", "https://jellyfin.org/docs/general/quick-start/"];
const sync = [
  "Syncthing",
  "https://docs.syncthing.net/intro/getting-started.html",
];
const code = ["OpenCode", "https://opencode.ai/docs/"];
const game = ["Batocera", "https://wiki.batocera.org/getting_started"];
const cool = ["Coolify", "https://coolify.io/docs/start-with-self-hosted"];
const alarm = ["Crit Alarm", "https://github.com/anvilnine/critalarm-server"];
const drop = ["Dropkiln", "https://github.com/anvilnine/artifacts"];
const ship = ["OpenShip", "https://github.com/oblien/openship"];
const local = ["Ollama", "https://docs.ollama.com/linux"];
export const paths = {
  home: {
    name: "Smart home",
    question: "What should run itself?",
    base: ha,
    first:
      "Install Home Assistant OS on a dedicated drive. Imaging erases that drive.",
    options: [
      [
        "Lights at sunset",
        "Sunset HQ",
        "Connect one light and set it to turn on at sunset.",
      ],
      [
        "Motion alerts",
        "The Lookout",
        "Pair a motion sensor and send a test notification to your phone.",
      ],
      [
        "Room temperature",
        "Climate Club",
        "Connect one temperature sensor and chart a full day in one room.",
      ],
    ],
  },
  media: {
    name: "Media server",
    question: "What’s in your library?",
    base: emby,
    first:
      "Install Emby, my pick, or Jellyfin for an open-source option. Give it access to one media folder.",
    options: [
      [
        "Movies and TV",
        "Sofa Cinema",
        "Add a movie library and try a file on your TV.",
      ],
      [
        "Music albums",
        "Radio Room",
        "Add a music library and test one album on your phone.",
      ],
      [
        "Sound effects",
        "Sound Lab",
        "Use a music library for your clips. If you have access to Open Audio Browser, use it to search and export effects.",
      ],
    ],
  },
  files: {
    name: "File storage",
    question: "What needs to stay in sync?",
    base: sync,
    first:
      "Install Syncthing on your mini PC and a second computer. Pair their device IDs.",
    options: [
      [
        "Documents",
        "Pocket Archive",
        "Share one test folder and edit a document on the second computer.",
      ],
      [
        "Photos",
        "Memory Bank",
        "Sync a small photo folder and check the originals on both devices.",
      ],
      [
        "Creative projects",
        "Studio Vault",
        "Sync a finished project before adding your work in progress.",
      ],
    ],
  },
  dev: {
    name: "AI dev box",
    question: "What should your agent do?",
    base: code,
    first:
      "Install OpenCode on the mini PC and open a disposable test project.",
    options: [
      [
        "Help me code",
        "Code Companion",
        "Connect a model provider and ask for a plan before allowing edits.",
      ],
      [
        "Run a local model",
        "Local Brain",
        "Try a small model in Ollama first. Connect OpenCode once it responds.",
        local,
      ],
      [
        "Share app previews",
        "Launch Lab",
        "Use Dropkiln to share a preview of a sample app.",
        drop,
      ],
    ],
  },
  game: {
    name: "Retro gaming",
    question: "How do you like to play?",
    base: game,
    first:
      "Writing Batocera erases the selected drive. Check the USB drive’s name and size, write the image and boot from USB.",
    options: [
      [
        "Solo on the couch",
        "Pixel Den",
        "Pair a controller and try an included game on your TV.",
      ],
      [
        "Local multiplayer",
        "Couch Arcade",
        "Map two controllers and test a two-player game you own.",
      ],
      [
        "Arcade cabinet",
        "Coin Club",
        "Connect a USB arcade stick and map the buttons before fitting the cabinet.",
      ],
    ],
  },
  hosting: {
    name: "Game hosting",
    question: "What will you run?",
    base: amp,
    first:
      "Before buying AMP, check that your game offers a dedicated server and that AMP supports it on your system.",
    options: [
      [
        "One game server",
        "Game Night",
        "Install AMP and create one server. Match the game version your group uses and test a save after a restart.",
      ],
      [
        "A server with mods",
        "Mod Workshop",
        "Start a plain server in AMP. Back it up, add one mod at a time and check that players can still join.",
      ],
      [
        "Several servers at once",
        "Server Arcade",
        "Start one server in AMP. Back it up, then add each new server with its own ports and save folder.",
      ],
    ],
    legacy: [
      [
        "Minecraft",
        "Block Party",
        "Create a Minecraft server in AMP. Match the edition and version your friends play.",
      ],
      [
        "Valheim",
        "Viking Lodge",
        "Create a Valheim server in AMP. Name your world and set a password.",
      ],
      [
        "Terraria",
        "Cavern Club",
        "Create a Terraria server in AMP. Pick a world size and set a player limit.",
      ],
    ],
  },
  apps: {
    name: "Self-hosted apps",
    question: "What will you host first?",
    base: cool,
    first:
      "Check the installer requirements before setting up the dashboard on a supported system.",
    options: [
      [
        "Apps from a dashboard",
        "Mission Control",
        "Add one service in Coolify and check its logs.",
      ],
      [
        "Projects from Git",
        "Shipyard",
        "Connect a sample repository and deploy your first app with OpenShip.",
        ship,
      ],
      [
        "Uptime alerts",
        "Night Watch",
        "Deploy Uptime Kuma with Coolify and add your first monitor.",
        ["Uptime Kuma", "https://github.com/louislam/uptime-kuma"],
      ],
    ],
  },
};
export function finalStep(id) {
  if (id === "hosting")
    return [
      "Who’s joining you?",
      [
        [
          "On my home network",
          "Join from a second device using the mini PC’s local address. Save the world and test a restart.",
        ],
        [
          "Friends online",
          "Test locally first. Share the game over a private network like Tailscale and keep the AMP dashboard private.",
          tailscale,
        ],
      ],
    ];
  if (id === "game")
    return [
      "What gear do you have?",
      [
        [
          "A spare USB drive",
          "Copy anything important off the spare USB drive first.",
        ],
        [
          "Only the internal drive",
          "Get a spare USB drive first so you can keep the current system intact.",
        ],
      ],
    ];
  if (id === "home")
    return [
      "Can you dedicate the mini PC?",
      [
        [
          "Yes, use the whole PC",
          "Use Ethernet for the first boot and open homeassistant.local:8123 on your network.",
        ],
        [
          "No, it runs other apps",
          "Boot the VM and open homeassistant.local:8123 from your network.",
          [
            "Home Assistant VM",
            "https://www.home-assistant.io/installation/linux/",
          ],
        ],
      ],
    ];
  if (id === "files")
    return [
      "Where’s your backup?",
      [
        [
          "On a separate drive",
          "Keep that drive separate and test restoring a file. Synced deletions can spread.",
        ],
        [
          "I still need one",
          "Set up a separate backup before syncing important files. Sync copies deletions too.",
        ],
      ],
    ];
  if (id === "dev")
    return [
      "Where will you work?",
      [
        [
          "At the mini PC",
          "Use a separate account for the agent and review each change.",
        ],
        [
          "From my laptop",
          "Connect over SSH on your home network and run the agent in that terminal.",
        ],
      ],
    ];
  if (id === "apps")
    return [
      "How will you check on it?",
      [
        [
          "Check the dashboard",
          "Open your app locally and check the logs after restarting it.",
        ],
        [
          "Send me alerts",
          "Connect Uptime Kuma to Crit Alarm and send a test notification.",
          alarm,
        ],
      ],
    ];
  return [
    "Where will you listen or watch?",
    [
      [
        "On my home network",
        "Open the server’s local address on a second device and test playback.",
      ],
      [
        "Away from home",
        "Connect through a private network such as Tailscale before testing away from home.",
        tailscale,
      ],
    ],
  ];
}
export function option([id, i, , legacy]) {
  return (legacy ? paths[id].legacy : paths[id].options)[i];
}

export function result(answers, shared = false) {
  const [id, i, j] = answers;
  const path = paths[id],
    [, title, task, extra] = option(answers),
    [, tip, guide] = finalStep(id)[1][j];
  const base =
    id === "home" && guide ? guide : extra === ship ? ship : path.base;
  const first =
    base[0] === "Home Assistant VM"
      ? "Create a Home Assistant OS virtual machine on your Linux host. Use bridged networking so it gets its own local address."
      : id === "apps" && shared
        ? "Keep your existing system. Check the installer requirements and use a separate virtual machine if it needs a clean host."
        : id === "hosting" && answers[3]
          ? "Check AMP support for your game, then install AMP with a paid license."
          : path.first;
  const steps = ["game", "files"].includes(id)
    ? [tip, first, task]
    : ["home", "dev"].includes(id)
      ? [first, tip, task]
      : [first, task, tip];
  return {
    title,
    steps,
    links: [
      ...new Set([base, id === "media" && jelly, extra, guide].filter(Boolean)),
    ],
  };
}

// Numeric hosting links predate the workload question. Preserve their game.
const workloads = ["single", "modded", "multi"];
export function encodeBuild(projects) {
  return projects
    .map(([id, i, j, legacy]) =>
      [id, id === "hosting" && !legacy ? workloads[i] : i, j].join("-"),
    )
    .join(",");
}
export function decodeBuild(value) {
  const projects = [],
    seen = new Set();
  for (const part of value.split(/[+,]/)) {
    const match = part.match(/^([a-z]+)-([a-z]+|[0-2])-([01])$/);
    if (!match) return [];
    const [, id, key, end] = match;
    if (!Object.hasOwn(paths, id) || seen.has(id)) return [];
    seen.add(id);
    const old = id === "hosting" && /^\d$/.test(key);
    const i = id === "hosting" && !old ? workloads.indexOf(key) : Number(key);
    if (!paths[id].options[i]) return [];
    projects.push(old ? [id, i, +end, true] : [id, i, +end]);
  }
  return projects.map((a) =>
    projects.length > 1 && a[0] === "home" ? ["home", a[1], 1] : a,
  );
}
