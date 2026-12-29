// Trial targets for each workload, not software requirements.
export function recommend([id, i, j], { ram, storage, issue, speed, link }) {
  const local = id === "dev" && i === 1;
  const [memory, disk, tip] = {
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
    files: [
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
      i === 2 ? 8 : 16,
      128,
      "Check memory and CPU use with friends connected. Schedule world backups in AMP before adding mods.",
    ],
    apps: [
      i === 2 ? 8 : 16,
      128,
      "Test restoring an app from backup before hosting more services.",
    ],
  }[id];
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
  const moreRam = ram < memory,
    moreDisk = storage < disk;
  const target = moreRam ? memory : [8, 16, 32, 64].find((n) => n > ram);
  const ramTip =
    "Consider " +
    target +
    " GB if your " +
    ram +
    " GB fills up under load. Check your model’s memory limit, module type and free slots first.";
  const size = [128, 256, 512, 1024, 2048, 4096].find(
    (n) => n > storage && n >= disk,
  );
  const diskTip = size
    ? "Consider " +
      (size >= 1024 ? size / 1024 + " TB" : size + " GB") +
      " of SSD storage. Check which drives fit your mini PC and back up before changing drives."
    : "Measure your data growth and check free slots before adding another SSD.";
  const library = ["files", "media"].includes(id);
  if (
    issue === "disk" ||
    (issue === "plan" && moreDisk && (!moreRam || (library && ram >= 4)))
  )
    return [
      "Storage first",
      diskTip,
      moreRam ? ramTip : library ? das : tip,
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
    "Start as you are",
    "Your " +
      ram +
      " GB RAM and " +
      storage +
      " GB storage look reasonable for a trial. Check free space and memory under load.",
    tip,
    gig,
  ];
}
