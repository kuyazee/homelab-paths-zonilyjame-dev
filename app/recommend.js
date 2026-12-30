// Trial targets for each workload, not software requirements.
function workload([id, i, j, legacy]) {
  const local = id === "dev" && i === 1;
  return {
    home: [
      j ? 8 : 4,
      64,
      "Check sensor compatibility before buying a radio. Zigbee devices need a compatible coordinator or bridge.",
    ],
    media: [
      8,
      i === 0 ? 512 : 256,
      "Try direct playback first. If only transcoding stutters, check codec support before adding RAM.",
    ],
    files:
      i === 3
        ? [
            4,
            64,
            "Check the size of your phone’s photo library against free space on the PC. Keep a separate copy.",
          ]
        : [
            8,
            512,
            "Test restoring a separate backup. Sync can copy deletions.",
          ],
    dev: [
      local ? 32 : 16,
      local ? 512 : 256,
      local
        ? "Try a smaller model or shorter context to free memory."
        : "Measure memory during a full build with your agent running.",
    ],
    game: [
      8,
      128,
      "Try native resolution first. RAM rarely fixes CPU or graphics limits.",
    ],
    hosting: [
      legacy || i === 0 ? 8 : i === 1 ? 16 : 32,
      legacy || i === 0 ? 128 : i === 1 ? 256 : 512,
      legacy || i === 0
        ? "Compare the game’s requirements with your PC and watch CPU and memory with players connected."
        : i === 1
          ? "Check the mod pack’s requirements and measure memory use after adding each mod."
          : "Run one server first. Check memory, free space and CPU load before starting the next.",
    ],
    apps: [
      i === 2 ? 8 : 16,
      128,
      "Test restoring an app from backup before hosting more services.",
    ],
  }[id];
}
// Use the largest trial target as a floor. Adding full OS budgets for
// each service would double-count the same machine.
export function recommend(
  selection,
  { ram, storage, issue, speed, link, sticks, drive },
) {
  const projects = Array.isArray(selection[0]) ? selection : [selection];
  const active = projects.filter(([id, i]) => id !== "hosting" || i !== 3);
  if (!active.length && issue === "plan")
    return [
      "Check the game first",
      "Try the game’s built-in multiplayer before buying hardware.",
      "If you need a dedicated server, check the publisher’s RAM and storage requirements.",
      "Come back once you know how many servers you’ll run.",
    ];
  const loads = active.map(workload);
  const memory = Math.max(0, ...loads.map((a) => a[0]));
  const disk = Math.max(0, ...loads.map((a) => a[1]));
  const usb = projects.some(([key, , end]) => key === "game" && end === 0);
  const services = active.filter(([id]) => !usb || id !== "game");
  const concurrent = services.length > 1;
  const primary = services[0] ?? active[0];
  const tip =
    (usb && projects.length > 1
      ? "Booting Batocera pauses your other services. "
      : "") +
    (concurrent
      ? "These targets cover the largest individual loads. Start services one at a time, then check memory and free space with them running together."
      : primary
        ? workload(primary)[2]
        : "Check the game’s requirements before buying hardware.");
  const gig =
    "A gigabit (1 GbE) connection is a good starting point. Add a switch if you need more wired ports.";
  const das =
    "For several drives, consider a powered USB direct-attached storage enclosure (DAS). Keep a separate backup.";
  if (issue === "power")
    return [
      "Add a UPS",
      "Use a battery backup (UPS) that can signal the Mini to shut down cleanly.",
      "Size it for the measured load of the Mini and any attached drives. Include the router and switch if you need the network during an outage.",
      "Check OS support for USB shutdown and test the shutdown sequence. Keep separate backups.",
    ];
  if (issue === "drives")
    return [
      "Add a DAS",
      das,
      "Choose enough bays for your collection. Check drive size, USB speed and OS support before ordering.",
      "Consider a separate NAS if files must stay online while the mini PC is off.",
    ];
  if (issue === "network" && speed === "remote")
    return [
      "Check the connection first",
      "Test on your home network, then try the same session remotely.",
      "If only remote access is slow, check your upload speed and latency while others are connected.",
      "A faster local switch won’t fix an internet upload limit.",
    ];
  if (issue === "network") {
    if (speed === 1)
      return [
        "1 GbE is enough",
        "A gigabit wired connection handles everyday browsing and streaming. Keep any faster gear you already have.",
        "Try a network cable instead of Wi-Fi. If playback improves, check your Wi-Fi coverage.",
        "A switch adds wired ports. You only need one if your router has too few.",
      ];
    const fast = speed === 10;
    const target = fast ? "10 GbE" : "2.5 GbE";
    const check = !link
      ? "Check the Ethernet speed in each computer’s network settings. Both ends need to support " +
        target +
        "."
      : link < speed
        ? "Your " +
          link +
          " GbE port limits transfers. Check for a compatible " +
          target +
          " adapter on each slower device."
        : "Your mini PC’s port is fast enough. Check the other computer’s port and both drives next.";
    return [
      fast ? "Consider 10 GbE" : "Try 2.5 GbE",
      fast
        ? "Editing large files directly on a server can benefit from 10 gigabit Ethernet. Test both drives first. Slow drives can still cause stutters."
        : "A 2.5 gigabit connection can shorten large local backups. Try a wired copy first to rule out slow Wi-Fi.",
      check,
      "A " +
        target +
        " switch can connect several fast devices. A switch alone won’t speed up slower ports or internet uploads.",
    ];
  }
  if (issue === "ram" && ram >= 64)
    return [
      "Check RAM support",
      "Check your model’s maximum RAM and available slots. Then check which process uses the most memory.",
      "Reduce concurrent workloads or move one service to another host.",
      tip,
    ];
  // Treat 500/512 GB and 1000/1024 GB drives as the same capacity class.
  const moreRam = ram < memory,
    moreDisk = storage < disk * 0.95;
  const target = moreRam ? memory : [8, 16, 32, 64].find((n) => n > ram);
  const ramTip =
    "Consider " +
    target +
    " GB if your " +
    ram +
    " GB fills up under load. " +
    (sticks === 1 && ram * 2 === target
      ? "If a slot is free, add a matching " + ram + " GB module."
      : "Check that your PC supports two " +
        target / 2 +
        " GB modules before replacing your memory.");
  const size = [128, 256, 512, 1024, 2048, 4096].find(
    (n) => n >= storage * 1.25 && n >= disk,
  );
  const diskTip = size
    ? "Consider " +
      (size >= 1024 ? size / 1024 + " TB" : size + " GB") +
      " of SSD storage. Back up first. " +
      (drive === "nvme"
        ? "Check for a spare NVMe slot or plan to replace the current drive."
        : drive
          ? "Check for a spare 2.5-inch bay and SATA connector."
          : "Check which drives fit your mini PC.")
    : "Measure your data growth and check free slots before adding another SSD.";
  const library = projects.some(([key]) => ["files", "media"].includes(key));
  if (
    issue === "disk" ||
    (issue === "plan" &&
      moreDisk &&
      (!moreRam || (library && ram >= 4 && memory <= 8)))
  )
    return [
      "Storage first",
      diskTip,
      moreRam ? ramTip : library && projects.length === 1 ? das : tip,
      moreRam ? tip : gig,
    ];
  if (issue === "ram" || moreRam)
    return [
      "RAM first",
      ramTip,
      moreDisk ? diskTip : tip,
      moreDisk ? tip : gig,
    ];
  return [
    usb && services.length
      ? "Test games separately"
      : concurrent
        ? "Test the services together"
        : "Start as you are",
    "Your " +
      ram +
      " GB RAM and " +
      storage +
      " GB storage look reasonable for a trial. Check free space and memory under load.",
    tip,
    gig,
  ];
}
