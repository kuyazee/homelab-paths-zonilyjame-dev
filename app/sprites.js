const colors = {
  k: "#201e2b",
  w: "#fffef4",
  b: "#70b9ff",
  B: "#3766e9",
  s: "#adc2d5",
  S: "#63778e",
  r: "#ff7655",
  R: "#cc4333",
  y: "#ffcb44",
  Y: "#ee9029",
  p: "#c3a3ff",
  P: "#9264e7",
  g: "#65db96",
  G: "#28a875",
  a: "#ff97ae",
};
const art = {
  home: `
..........kkk...
.......kk.kkk...
......krrkkkk...
.....kryrrRkk...
....kryyyrrRk...
...kryywyyrRrk..
..krrywwwyrrRrk.
.krrywwwwwyrrRrk
.kRkwwwkwwwkRRRk
..kkwwkbkwwkkk..
...kwkbbbkwwk...
...kwwkkkwwwk...
...kwwkBkwwwk...
...ksskbksssk...
..kkkkkkkkkkkk..`,
  media: `
....kk...kk.....
.....kk.kk......
..kkkkkkkkkkkk..
.kbbbbbbbbbbbbk.
.kbwwwwwwwwbbBk.
.kbwkkkkkkwkBBk.
.kbwkwwkkkwkyBk.
.kbwkwyykkwkBBk.
.kbwkwyyykwkrBk.
.kbwkwyykkwkBBk.
.kbwkwwkkkwkBBk.
.kbwkkkkkkwwBBk.
.kBBBBBBBBBBBBk.
..kkkkkkkkkkkk..
...kk......kk...`,
  files: `
................
..kkkkkk........
.kwyyyYYkkkkkk..
.kyyyyyyyyyyYYk.
.kykkkkkkkkkkYk.
.kkwwwwwwwwwwkk.
.kkwsssssssswkk.
.kkkkkkkkkkkkkk.
.kwyyyyyyyyyyyk.
.kyyyyyyyyyyyyk.
.kyyyyyyyyyyyYk.
.kyyyyyyyyyyyYk.
.kYYYYYYYYYYYYk.
..kkkkkkkkkkkk..`,
  dev: `
.......kk.......
......kaak......
.......kk.......
...kkkkkkkkkk...
..kppppppppppk..
..kpwwwwwwppPk..
.kkpkkkkkkkkPkk.
kPkpkbkkkbkkPkPk
kPkpkbkkkbkkPkPk
kPkpkkkkkkkkPkPk
.kkpppppppppPkk.
..kPPkkkPkkPPk..
...kkkkkkkkkk...
.....kSwwSk.....
....kkkkkkkk....`,
  game: `
...........kk...
.......kkkk..k..
.......k........
...kkkkkkkkkk...
..kggggggggggk..
..kgwwggggggGk..
.kgggkggggkygGk.
.kggkkkggkrkgGk.
.kgggkgggggggGk.
kggggggggggggGGk
kgggGkkkkkkGggGk
kgGGk......kGGGk
kGGk........kGGk
.kk..........kk.`,
  hosting: `
.......kkkk.....
.......krrrkk...
.......krrrrrk..
.......kkkkkk...
.k.k.k.k..k.k.k.
kwkwkwkkkkwkwkwk
ksssssk..ksssssk
.kwsSkwwwwkwsSk.
.kksSksssskkssk.
.kwsSksssskwssk.
.kwssskkkkwsSsk.
.kwssksyykwsSsk.
.kwsskyyyyksssk.
.kwsskyyyyksssk.
kSSSSkyyyykSSSSk
kkkkkkkkkkkkkkkk`,
  apps: `
...kkkkkkkkkk...
..kwwwwwwwwwsk..
.kwwwwwwwwwsssk.
kssssssssssssssk
kwkkkkkkwwgywwSk
ksssssssssssssSk
.kkkkkkkkkkkkkk.
kwwwwwwwwwwwwwsk
kwkkkkkkwwgywwSk
ksssssssssssssSk
.kkkkkkkkkkkkkk.
kwwwwwwwwwwwwwsk
kwkkkkkkwwgywwSk
kSSSSSSSSSSSSSSk
.kkkkkkkkkkkkkk.`,
};
export function Sprite({ id }) {
  const paths = {};
  art[id]
    .trim()
    .split("\n")
    .forEach((row, y) =>
      [...row].forEach((key, x) => {
        if (colors[key])
          paths[key] = (paths[key] || "") + "M" + x + " " + y + "h1v1h-1Z";
      }),
    );
  return (
    <svg
      aria-hidden="true"
      className="sprite"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
    >
      {Object.entries(paths).map(([key, d]) => (
        <path key={key} fill={colors[key]} d={d} />
      ))}
    </svg>
  );
}
