"use client";
import { useEffect, useEffectEvent, useState, useRef } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ArrowsOutSimple,
  ArrowsInSimple,
  ArrowCounterClockwise,
  LinkSimple,
  ArrowUpRight,
  ArrowsHorizontal,
  ShareNetwork,
  DownloadSimple,
} from "@phosphor-icons/react/ssr";
import smallPoster from "../public/mini-small.webp";
import mediumPoster from "../public/mini-medium.webp";
import poster from "../public/mini.webp";
import { Upgrades } from "./upgrades";
import { saveCard } from "./card";
import { Sprite } from "./sprites";
import {
  paths,
  finalStep,
  result,
  option,
  decodeBuild,
  encodeBuild,
} from "./paths";

function Preview({ projects, answers, step, spec, inside, setInside }) {
  const [id, i, j] = answers;
  const canvas = useRef(),
    scene = useRef(),
    panel = useRef();
  const [zoom, setZoom] = useState(false),
    [ready, setReady] = useState(false),
    [unavailable, setUnavailable] = useState(false),
    [engaged, setEngaged] = useState(false);
  const loading = engaged && !ready && !unavailable;

  const rotation = useRef(0),
    drag = useRef(null),
    pendingPlay = useRef(false);
  function rotate(angle) {
    rotation.current = angle;
    scene.current?.rotate(angle);
  }
  function play() {
    if (scene.current) scene.current.play();
    else {
      pendingPlay.current = true;
      activate();
    }
  }
  function activate() {
    setEngaged(true);
  }
  useEffect(() => {
    if (id || zoom || inside) setEngaged(true);
  }, [id, zoom, inside]);
  const focus = projects.length > 1 && step !== 0 ? id : null;
  // Answers can change while Three.js downloads. Draw the latest selection
  // before replacing the poster, including builds opened from a shared link.
  const initializeScene = useEffectEvent(() => {
    scene.current.build(projects, focus, step === 3);
    scene.current.finish(step === 3, true);
    scene.current.rotate(rotation.current);
    if (pendingPlay.current) {
      pendingPlay.current = false;
      scene.current.play();
    }
  });
  useEffect(() => {
    if (!engaged) return;
    let mounted = true;
    import("./scene")
      .then(({ mount }) => {
        if (mounted) {
          scene.current = mount(canvas.current, () => {
            if (mounted) setReady(true);
          });
          initializeScene();
        }
      })
      .catch(() => {
        if (mounted) setUnavailable(true);
      });
    return () => {
      mounted = false;
      scene.current?.dispose();
    };
  }, [engaged]);
  useEffect(() => {
    scene.current?.build(projects, focus);
  }, [projects, focus]);
  useEffect(() => {
    scene.current?.finish(step === 3);
  }, [step]);
  useEffect(() => {
    const el = panel.current;
    el.closest("main").querySelector("section").inert = zoom;

    if (zoom) el.querySelector("button").focus();
    const key = (e) => {
      if (e.key === "Escape") setZoom(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [zoom]);
  const opened = !!inside;
  useEffect(() => {
    rotation.current = 0;
  }, [opened]);
  useEffect(() => {
    if (ready) scene.current.inspect(inside, spec);
  }, [inside, ready, spec]);
  const path = paths[id];
  const device = {
    home: ["Smart light", "Motion sensor", "Thermometer"],
    media: ["TV", "Music player", "Audio library"],
    files: ["Documents", "Photo folder", "Project folder", "Phone photos"],
    dev: ["Code editor", "Ollama", "Dropkiln"],
    hosting: answers[3]
      ? ["Minecraft", "Valheim", "Terraria"]
      : ["One server", "Mods", "Servers", "Game check"],
    game: ["Controller", "Gamepads", "Arcade stick"],
    apps: ["Dashboard", "Git repo", "Uptime Kuma"],
  };
  const service =
    id === "home" && j
      ? "Home Assistant"
      : id === "files" && i === 3
        ? "LocalSend"
        : j != null
          ? result(answers).links[0][0]
          : id === "apps" && i === 1
            ? "OpenShip"
            : path?.base[0];
  const endpoint = {
    home: ["Dedicated OS", "Virtual machine"],
    media: ["Home network", "Tailscale"],
    files: ["Backup drive", "Backup plan"],
    dev: ["Local terminal", "Laptop via SSH"],
    hosting: ["Local network", "Friends"],
    game: ["USB drive", "Installed app"],
    apps: ["Browser", "Crit Alarm"],
  };
  const selectedServices = projects
    .map(([key, choice, end]) =>
      end != null && key !== "home"
        ? result([key, choice, end]).links[0][0]
        : paths[key].base[0],
    )
    .reverse();
  const nodes =
    step === 0 && selectedServices.length > 1
      ? selectedServices.length > 3
        ? [
            ...selectedServices.slice(0, 2),
            "+" + (selectedServices.length - 2) + " more",
          ]
        : selectedServices
      : spec
        ? [
            service,
            spec.ram ? spec.ram + " GB RAM" : "RAM",
            spec.storage ? spec.storage + " GB" : "Storage",
          ]
        : path
          ? [service, device[id][i], endpoint[id][j]].filter(Boolean)
          : [];
  return (
    <aside
      className={zoom ? "preview zoom" : "preview"}
      data-render={ready ? "live" : loading ? "loading" : "poster"}
      data-inside={inside || undefined}
      data-world={ready && !inside ? id : undefined}
      ref={panel}
      aria-label="Build preview"
    >
      <div className="tools">
        <span className="mono">
          <b />
          {ready ? "Live preview" : "Build preview"}
        </span>
        <div>
          {ready && (
            <button
              title="Reset view"
              aria-label="Reset view"
              onClick={() => rotate(0)}
            >
              <ArrowCounterClockwise />
            </button>
          )}
          <button
            title={zoom ? "Close preview" : "Expand preview"}
            aria-label={zoom ? "Close preview" : "Expand preview"}
            onClick={() => setZoom(!zoom)}
          >
            {zoom ? <ArrowsInSimple /> : <ArrowsOutSimple />}
          </button>
        </div>
      </div>
      {!unavailable && (
        <button
          className="peek"
          onClick={() => setInside(inside ? null : "inside")}
        >
          {inside ? "Close case" : "See inside"}
        </button>
      )}
      <div className="boot" role="status">
        {loading && (
          <>
            <span aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            Starting 3D
          </>
        )}
      </div>
      <div className="model">
        <img
          src={poster.src}
          width="1152"
          height="828"
          fetchPriority="high"
          srcSet={
            smallPoster.src +
            " 480w, " +
            mediumPoster.src +
            " 720w, " +
            poster.src +
            " 1152w"
          }
          sizes="(max-width: 480px) 240px, (max-width: 920px) 360px, 45vw"
          alt={ready ? "" : "Mini PC with a sleeping cat"}
        />
        <canvas
          ref={canvas}
          tabIndex={unavailable ? -1 : 0}
          onFocus={activate}
          onPointerDown={(e) => {
            activate();
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              angle: rotation.current,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current)
              rotate(drag.current.angle + (e.clientX - drag.current.x) * 0.012);
          }}
          onPointerUp={(e) => {
            const start = drag.current;
            if (
              start &&
              Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6
            )
              play();
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (!e.repeat) play();
            }
            if (["ArrowRight", "ArrowLeft", "Home"].includes(e.key)) {
              e.preventDefault();
              activate();
              rotate(
                e.key === "Home"
                  ? 0
                  : rotation.current + (e.key === "ArrowRight" ? 0.35 : -0.35),
              );
            }
          }}
          aria-label="Mini PC. Drag or use arrow keys to rotate. Press Home to reset. Tap or press Enter to play."
        />
        {inside && ready ? null : nodes.length === 0 ? (
          <div className="sleep" aria-hidden="true">
            <span>z</span>
            <span>z</span>
            <span>Z</span>
          </div>
        ) : !unavailable ? null : (
          <div className="network" aria-hidden="true">
            {nodes.map((n, index) => (
              <div key={n} className={"node n" + index}>
                {!index && <Sprite id={id} />}
                {n}
              </div>
            ))}
          </div>
        )}
        {!id && !inside && (
          <>
            <i className="spark" />
            <i className="spark second" />
          </>
        )}
        {step === 3 && !spec && (
          <div className="confetti" aria-hidden="true">
            {Array.from({ length: 22 }, (_, n) => (
              <i
                key={n}
                style={{
                  left: 5 + n * 4.2 + "%",
                  animationDelay: (n % 5) * 0.07 + "s",
                  background: ["#ffac24", "#345fff", "#ec7575", "#29ab81"][
                    n % 4
                  ],
                }}
              />
            ))}
          </div>
        )}
      </div>
      {inside && ready ? (
        <div className="parts">
          {[
            ["inside", "All parts"],
            [
              "ram",
              spec?.ram
                ? (spec.sticks || 1) +
                  " × " +
                  spec.ram / (spec.sticks || 1) +
                  " GB"
                : "RAM",
            ],
            [
              "storage",
              (spec?.storage ? spec.storage + " GB " : "") +
                ({ nvme: "NVMe", ssd: "SSD", hdd: "HDD" }[spec?.drive] ||
                  "Storage"),
            ],
          ].map(([mode, label]) => (
            <button
              key={mode}
              aria-label={spec ? "Inspect " + label : undefined}
              aria-pressed={mode === inside}
              onClick={() => setInside(mode)}
            >
              {label}
            </button>
          ))}
        </div>
      ) : (
        <div className="caption">
          {step === 0 && projects.length > 1
            ? projects.length + " projects"
            : ready && id
              ? service
              : "Mini PC"}
          {!unavailable && (
            <small>
              <ArrowsHorizontal size={18} />
              Drag to rotate
              {ready && <span className="tapHint">· Tap to play</span>}
            </small>
          )}
        </div>
      )}
    </aside>
  );
}
export default function Page({ children }) {
  const [step, setStep] = useState(0),
    [projects, setProjects] = useState([]),
    [index, setIndex] = useState(0),
    [inside, setInside] = useState(null),
    [copied, setCopied] = useState("");
  const answers = projects[index] || [];
  const [id, i] = answers;
  const many = projects.length > 1;
  const sharedHome = many && id === "home";
  const [editing, setEditing] = useState(false);
  const lastQuestion = step === 2 || (step === 1 && sharedHome);
  const hasRetro =
    many && projects.some(([key, , end]) => key === "game" && end === 0);
  const shareURL = () =>
    location.origin + location.pathname + "?build=" + encodeBuild(projects);
  const selected = (value) =>
    step === 0
      ? projects.some((a) => a[0] === value)
      : !(step === 1 && answers[3]) && answers[step] === value;
  function choose(value) {
    setInside(null);
    if (step === 0) {
      const next = selected(value)
        ? projects.filter((a) => a[0] !== value)
        : [...projects, [value]];
      setProjects(
        next.map((a) =>
          next.length > 1 && a[0] === "home" && a[1] != null
            ? ["home", a[1], 1]
            : a,
        ),
      );
      setIndex(Math.max(0, next.length - 1));
    } else {
      setProjects(
        projects.map((a, k) => {
          if (k !== index) return a;
          if (sharedHome) return ["home", value, 1];
          const next = a.slice(0, 3);
          next[step] = value;
          return next;
        }),
      );
    }
  }
  const path = paths[id],
    done = step === 3;
  const [planning, setPlanning] = useState(false),
    [spec, setSpec] = useState({});
  const [native, setNative] = useState(false);
  const heading = useRef();
  function go(n) {
    setStep(n);
    setCopied("");
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
  function reset() {
    setEditing(false);
    setSpec({});
    history.replaceState(null, "", location.pathname);
    setProjects([]);
    setIndex(0);
    setInside(null);
    go(0);
  }
  useEffect(() => {
    setNative(Boolean(navigator.share));
    function open() {
      setEditing(false);
      setPlanning(false);
      setInside(null);
      setSpec({});
      const url = new URL(location.href);
      const legacy = url.hash.slice(1);
      const selected =
        legacy ||
        url.searchParams.get("build") ||
        url.searchParams.get("project") ||
        "";
      if (
        !selected &&
        !location.href.includes("#") &&
        !url.searchParams.has("build") &&
        !url.searchParams.has("project")
      )
        return;
      function normalize(key, value) {
        url.hash = "";
        url.searchParams.delete("build");
        url.searchParams.delete("project");
        if (key) url.search += (url.search ? "&" : "?") + key + "=" + value;
        if (url.href !== location.href)
          history.replaceState(null, "", url.href);
      }
      if (Object.hasOwn(paths, selected)) {
        normalize("project", selected);
        setProjects([[selected]]);
        setIndex(0);
        go(1);
        return;
      }
      const restored = decodeBuild(selected);
      if (restored.length) {
        normalize("build", encodeBuild(restored));
        setProjects(restored);
        setIndex(0);
        go(3);
      } else {
        normalize();
        setProjects([]);
        setIndex(0);
        setInside(null);
        setStep(0);
      }
    }
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  const choices =
    step === 0
      ? Object.entries(paths).map(([k, v]) => [k, v.name])
      : step === 1
        ? path.options.map(([name], n) => [n, name])
        : step === 2
          ? finalStep(id)[1].map(([name], n) => [n, name])
          : [];
  const build = done ? result(answers, many) : null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareURL());
      setCopied("Copied!");
    } catch {
      setCopied(shareURL());
    }
  }
  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({
        title: "Homelab Paths",
        text: "My first homelab: " + build.title,
        url: shareURL(),
      });
    } catch (e) {
      if (e.name !== "AbortError") copy();
    }
  }
  function next() {
    setInside(null);
    if (step === 0) setIndex(0);
    if (lastQuestion) {
      if (!editing && index + 1 < projects.length) {
        setIndex(index + 1);
        go(1);
        return;
      }
      history.replaceState(null, "", shareURL());
      if (!editing) setIndex(0);
      setEditing(false);
      go(3);
      return;
    }
    go(step + 1);
  }
  return (
    <>
      {children}
      <main>
        {planning && build ? (
          <Upgrades
            onInspect={setInside}
            title={
              many ? projects.length + " projects on one mini PC" : build.title
            }
            projects={projects}
            spec={spec}
            setSpec={setSpec}
            close={() => {
              setPlanning(false);
              setInside(null);
              go(3);
            }}
          />
        ) : (
          <section key={step}>
            <div className="progress mono">
              {done
                ? "Your build"
                : step === 0
                  ? "Pick one or more"
                  : many
                    ? "Project " + (index + 1) + " / " + projects.length
                    : "Step 0" + (step + 1) + " / 03"}
              <div>
                {[0, 1, 2].map((n) => (
                  <i key={n} className={step >= n ? "on" : ""} />
                ))}
              </div>
              <button className="guideButton" popoverTarget="guides">
                Guides
              </button>
            </div>
            {done && many && (
              <div className="buildTabs">
                {projects.map(([key], k) => (
                  <button
                    key={key}
                    aria-pressed={k === index}
                    onClick={() => {
                      setIndex(k);
                      setCopied("");
                      setInside(null);
                    }}
                  >
                    <Sprite id={key} />
                    {paths[key].name}
                  </button>
                ))}
              </div>
            )}
            <h1 ref={heading} tabIndex="-1">
              {done ? (
                build.title
              ) : step === 0 ? (
                <>
                  What will your <br />
                  mini PC do<span>?</span>
                </>
              ) : step === 1 ? (
                path.question
              ) : (
                finalStep(id)[0]
              )}
            </h1>
            {done ? (
              <>
                <p>
                  {path.name} · {option(answers)[0]} ·{" "}
                  {id === "home"
                    ? answers[2]
                      ? "Virtual machine"
                      : "Dedicated PC"
                    : finalStep(id)[1][answers[2]][0]}{" "}
                  <button
                    className="editAnswers"
                    onClick={() => {
                      history.replaceState(null, "", location.pathname);
                      setInside(null);
                      setEditing(true);
                      go(1);
                    }}
                  >
                    Edit answers
                  </button>
                </p>
                {many && (
                  <p className="sharedNote">
                    {hasRetro
                      ? "Booting Batocera pauses the services on this PC. "
                      : ""}
                    {projects.length > Number(hasRetro) + 1
                      ? "Set up one host system, then add and test each service in turn."
                      : ""}
                  </p>
                )}
                <ol>
                  {build.steps.map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ol>
                <div className="guides">
                  {build.links.map(([name, url]) => (
                    <a
                      href={url}
                      key={url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {name} <ArrowUpRight />
                    </a>
                  ))}
                </div>
                <div className="resultDock">
                  <button
                    className="primary plan"
                    onClick={() => {
                      setInside("inside");
                      setPlanning(true);
                    }}
                  >
                    Plan upgrades <ArrowRight size={20} />
                  </button>
                  <div className="sharing">
                    <button onClick={copy}>
                      <LinkSimple size={22} />
                      {copied === "Copied!" ? copied : "Copy link"}
                    </button>
                    <button
                      className="back"
                      onClick={() =>
                        saveCard(build, path.name, option(answers)[0])
                      }
                    >
                      <DownloadSimple size={20} />
                      Save card
                    </button>
                    {native && (
                      <button className="back" onClick={share}>
                        <ShareNetwork size={20} />
                        Share
                      </button>
                    )}
                    <button className="back" onClick={reset}>
                      <ArrowCounterClockwise size={20} />
                      Start over
                    </button>
                  </div>
                </div>
                {copied.startsWith("http") && (
                  <input
                    readOnly
                    value={copied}
                    aria-label="Build URL"
                    onFocus={(e) => e.target.select()}
                  />
                )}
              </>
            ) : (
              <>
                <p>
                  {step === 0
                    ? hasRetro
                      ? "Starting retro games will pause your other services."
                      : "Choose your projects. Each gets its own setup guide."
                    : step === 1
                      ? sharedHome
                        ? "We’ll use a virtual machine so your other services can stay online."
                        : id === "hosting"
                          ? "A server lets friends play after you leave. Mods change how a game plays."
                          : id === "home"
                            ? "You’ll need a compatible light or sensor for your first automation."
                            : path.name
                      : option(answers)[0]}
                </p>
                <div className={step ? "choices list" : "choices"}>
                  {choices.map(([value, name]) => (
                    <button
                      key={value}
                      aria-label={name}
                      aria-describedby={!step ? "hint-" + value : undefined}
                      aria-pressed={selected(value)}
                      onClick={() => choose(value)}
                    >
                      {!step && <Sprite id={value} />}
                      <span>
                        {name}
                        {!step && (
                          <small id={"hint-" + value} className="choiceHint">
                            {paths[value].hint}
                          </small>
                        )}
                      </span>
                      <span className="radio">
                        {selected(value) && <Check weight="bold" />}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="actions">
                  {step > 0 && (
                    <button
                      className="back"
                      onClick={() => {
                        if (step === 1 && editing) {
                          setEditing(false);
                          go(0);
                          return;
                        }
                        if (step === 1 && index > 0) {
                          setIndex(index - 1);
                          go(projects[index - 1][0] === "home" ? 1 : 2);
                          return;
                        }
                        if (step === 1)
                          history.replaceState(null, "", location.pathname);
                        go(step - 1);
                      }}
                    >
                      <ArrowLeft /> Back
                    </button>
                  )}
                  <button
                    className="primary"
                    disabled={
                      answers[step] == null || (step === 1 && !!answers[3])
                    }
                    onClick={next}
                  >
                    {lastQuestion
                      ? !editing && index + 1 < projects.length
                        ? "Next project"
                        : "See my build"
                      : "Continue"}
                    <ArrowRight size={20} weight="bold" />
                  </button>
                </div>
              </>
            )}
          </section>
        )}
        <Preview
          projects={projects}
          inside={inside}
          setInside={setInside}
          spec={planning ? spec : null}
          answers={answers}
          step={step}
        />
      </main>
    </>
  );
}
