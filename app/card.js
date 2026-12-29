export async function saveCard(build, name, use) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const c = canvas.getContext("2d");
  const pc = new Image();
  pc.src = document.querySelector(".model img")?.src || "./mini.webp";
  await pc.decode();
  c.fillStyle = "#edf2ff";
  c.fillRect(0, 0, 1200, 630);
  c.fillStyle = "#c4d1f6";
  for (let x = 0; x < 1200; x += 24)
    for (let y = 0; y < 630; y += 24) c.fillRect(x, y, 2, 2);
  c.drawImage(pc, 540, 52, 668, 481);
  c.fillStyle = "#3057ef";
  c.font = '500 24px "IBM Plex Mono", monospace';
  c.fillText("HOMELAB PATHS   /   " + name.toUpperCase(), 62, 88);
  c.fillStyle = "#181b26";
  c.font = 'bold 76px "Geist Variable", sans-serif';
  c.fillText(build.title, 58, 280, 535);
  c.font = '36px "Geist Variable", sans-serif';
  c.fillText(use, 62, 340, 510);
  c.fillStyle = "#3057ef";
  c.font = '600 28px "Geist Variable", sans-serif';
  c.fillText(build.links.map(([title]) => title).join(" + "), 62, 408, 510);
  c.fillStyle = "#414e71";
  c.font = '500 22px "IBM Plex Mono", monospace';
  c.fillText("HP EliteDesk 805 G8 Mini", 62, 561);
  const a = document.createElement("a");
  a.download = build.title.toLowerCase().replaceAll(" ", "-") + ".png";
  a.href = canvas.toDataURL();
  a.click();
}
