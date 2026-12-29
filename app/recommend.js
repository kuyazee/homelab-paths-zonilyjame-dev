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
    apps: [
      i === 2 ? 8 : 16,
      128,
      "Test restoring an app from backup before hosting more services.",
    ],
  }[id];
  const gig =
    "Keep 1 GbE for now. Add a gigabit switch only if you need more wired ports.";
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
        "Stay at 1 GbE",
        gig,
        "Test a large file over Ethernet. If the link shows 100 Mbps, check the cable and both ports first.",
        tip,
      ];
    if (speed === 10)
      return [
        "Check 10 GbE first",
        "10 GbE suits sustained transfers between fast storage systems. Benchmark both disks before buying.",
        link === 10
          ? "Verify that the receiving device also supports 10 GbE."
          : "The standard 805 G8 port is 1 GbE. Verify a compatible 10 GbE interface and host bandwidth first. A switch alone cannot do this.",
        "Use a 10 GbE switch for several capable devices with matching cables. For just two, consider a direct link.",
      ];
    return [
      "Aim for 2.5 GbE",
      link === 1
        ? "Your 1 GbE port caps transfers. Check the optional 2.5 GbE Flex IO module or a compatible USB adapter."
        : link
          ? "Your server port is fast enough. Check the other computer and disk speed."
          : "Check both devices first. The standard 805 G8 port is 1 GbE.",
      "Use a 2.5 GbE switch if several devices need that speed and your switch is slower. Two devices can connect directly.",
      "Test a large local transfer. A faster switch won’t fix slow Wi-Fi or internet uploads.",
    ];
  }
  if (issue === "ram" && ram >= 64)
    return [
      "At the RAM limit",
      "HP lists 64 GB as the limit. Check which process uses the most memory.",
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
    " GB fills up under load. Check both DDR4-3200 SO-DIMM slots first.";
  const size = [128, 256, 512, 1024, 2048, 4096].find(
    (n) => n > storage && n >= disk,
  );
  const diskTip = size
    ? "Consider " +
      (size >= 1024 ? size / 1024 + " TB" : size + " GB") +
      " of SSD storage. Check for a free M.2 2280 slot and back up before changing drives."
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
