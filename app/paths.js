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
      "My pick is Emby. For an open-source alternative, try Jellyfin. Give your server access to one media folder.",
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
    first: "Write Batocera to a spare USB drive and boot the mini PC from it.",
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
    question: "Which game will you host?",
    base: amp,
    first:
      "Install CubeCoders AMP on your mini PC. You’ll need a paid license to run game servers.",
    options: [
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
      "Start with a fresh Linux installation and follow the installer requirements.",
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
        alarm,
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
          "Check the target drive before writing. The image replaces its contents.",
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
export function result([id, i, j]) {
  const path = paths[id],
    [, title, task, extra] = path.options[i],
    [, tip, guide] = finalStep(id)[1][j];
  const base =
    id === "home" && guide ? guide : extra === ship ? ship : path.base;
  const first =
    base[0] === "Home Assistant VM"
      ? "On a Linux host, create a Home Assistant OS virtual machine with bridged networking."
      : path.first;
  const steps =
    id === "game"
      ? [tip, first, task]
      : ["home", "files", "dev"].includes(id)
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
