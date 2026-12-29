"use client";
import { useEffect, useState, useRef } from "react";
import {
  Question,
  ArrowRight,
  ArrowLeft,
  Check,
  ArrowsOutSimple,
  ArrowsInSimple,
  ArrowCounterClockwise,
  LinkSimple,
  ArrowUpRight,
  X,
  ArrowsHorizontal,
  ShareNetwork,
  DownloadSimple,
} from "@phosphor-icons/react/ssr";
import { Upgrades } from "./upgrades";
import { saveCard } from "./card";
import { Sprite } from "./sprites";
import { paths, finalStep, result } from "./paths";

function Preview({ answers, step, spec }) {
  const [id, i, j] = answers;
  const canvas = useRef(),
    scene = useRef(),
    panel = useRef();
  const [zoom, setZoom] = useState(false),
    [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    import("./scene")
      .then(({ mount }) => {
        if (mounted) {
          scene.current = mount(canvas.current);
          setReady(true);
        }
      })
      .catch(() => setReady(false));
    return () => {
      mounted = false;
      scene.current?.dispose();
    };
  }, []);
  useEffect(() => {
    if (id) scene.current?.bounce();
  }, [id, i, j]);
  useEffect(() => {
    const el = panel.current;
    el.closest("main").querySelector("section").inert = zoom;
    document.querySelector("header").inert = zoom;
    if (zoom) el.querySelector("button").focus();
    const key = (e) => {
      if (e.key === "Escape") setZoom(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [zoom]);
  const path = paths[id];
  const device = {
    home: ["Smart light", "Motion sensor", "Thermometer"],
    media: ["TV", "Music player", "Audio library"],
    files: ["Documents", "Photo folder", "Project folder"],
    dev: ["Code editor", "Ollama", "Dropkiln"],
    game: ["Controller", "Gamepads", "Arcade stick"],
    apps: ["Dashboard", "Git repo", "Uptime Kuma"],
  };
  const service =
    j != null
      ? result(answers).links[0][0]
      : id === "apps" && i === 1
        ? "OpenShip"
        : path?.base[0];
  const endpoint = {
    home: ["Dedicated OS", "Virtual machine"],
    media: ["Home network", "Tailscale"],
    files: ["Backup drive", "Backup plan"],
    dev: ["Local terminal", "Laptop via SSH"],
    game: ["USB drive", "USB drive"],
    apps: ["Browser", "Crit Alarm"],
  };
  const nodes = spec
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
              onClick={() => scene.current.reset()}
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
      <div className="model">
        {!ready && (
          <img
            src="./mini.webp"
            alt="HP EliteDesk 805 G8 Mini with a sleeping cat"
          />
        )}
        <canvas
          ref={canvas}
          tabIndex={ready ? 0 : -1}
          aria-label="HP EliteDesk 805 G8 Mini. Drag or use arrow keys to rotate. Press Home to reset."
        />
        {nodes.length === 0 ? (
          <div className="sleep" aria-hidden="true">
            <span>z</span>
            <span>z</span>
            <span>Z</span>
          </div>
        ) : (
          <div className="network" aria-hidden="true">
            {nodes.map((n, index) => (
              <div key={n} className={"node n" + index}>
                {!index && <Sprite id={id} />}
                {n}
              </div>
            ))}
          </div>
        )}
        {!id && (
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
      <div className="caption">
        HP EliteDesk 805 G8 Mini
        {ready && (
          <small>
            <ArrowsHorizontal size={18} />
            Drag to rotate
          </small>
        )}
      </div>
    </aside>
  );
}
export default function Page() {
  const [step, setStep] = useState(0),
    [answers, setAnswers] = useState([]),
    [copied, setCopied] = useState("");
  const [id, i] = answers;
  const path = paths[id],
    done = step === 3;
  const [planning, setPlanning] = useState(false),
    [spec, setSpec] = useState({});
  const [native, setNative] = useState(false);
  const help = useRef(),
    heading = useRef();
  function go(n) {
    setStep(n);
    setCopied("");
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
  function reset() {
    setSpec({});
    history.replaceState(null, "", location.href.split("#")[0]);
    setAnswers([]);
    go(0);
  }
  useEffect(() => {
    setNative(Boolean(navigator.share));
    function open() {
      setPlanning(false);
      setSpec({});
      const selected = location.hash.slice(1);
      if (Object.hasOwn(paths, selected)) {
        setAnswers([selected]);
        go(1);
        return;
      }
      const match = location.hash.match(/^#([a-z]+)-([012])-([01])$/);
      if (match && Object.hasOwn(paths, match[1])) {
        setAnswers([match[1], +match[2], +match[3]]);
        go(3);
      } else {
        setAnswers([]);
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
  const build = done ? result(answers) : null;
  const shareURL = () => location.href.split("#")[0] + "#" + answers.join("-");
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
    if (step === 2) history.replaceState(null, "", "#" + answers.join("-"));
    go(step + 1);
  }
  return (
    <>
      <header>
        <div className="logo">
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M18 1 35 10 18 19 1 10ZM1 15l17 9 17-9v6l-17 9-17-9Z" />
            <path d="m1 25 17 9 17-9v4l-17 9-17-9Z" />
          </svg>
          Homelab Paths
        </div>
        <button className="help" onClick={() => help.current.showModal()}>
          <Question size={20} />
          How it works
        </button>
      </header>
      <main>
        {planning && build ? (
          <Upgrades
            title={build.title}
            answers={answers}
            spec={spec}
            setSpec={setSpec}
            close={() => {
              setPlanning(false);
              go(3);
            }}
          />
        ) : (
          <section key={step}>
            <div className="progress mono">
              {done ? "Your build" : `Step 0${step + 1} / 03`}
              <div>
                {[0, 1, 2].map((n) => (
                  <i key={n} className={step >= n ? "on" : ""} />
                ))}
              </div>
            </div>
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
                  {path.name} · {path.options[i][0]}
                </p>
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
                <button
                  className="primary plan"
                  onClick={() => setPlanning(true)}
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
                      saveCard(build, path.name, path.options[i][0])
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
                    ? "Pick a starting point for your first homelab."
                    : step === 1
                      ? path.name
                      : path.options[i][0]}
                </p>
                <div className={step ? "choices list" : "choices"}>
                  {choices.map(([value, name]) => (
                    <button
                      key={value}
                      aria-pressed={answers[step] === value}
                      onClick={() =>
                        setAnswers([...answers.slice(0, step), value])
                      }
                    >
                      {!step && <Sprite id={value} />}
                      {name}
                      <span className="radio">
                        {answers[step] === value && <Check weight="bold" />}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="actions">
                  {step > 0 && (
                    <button
                      className="back"
                      onClick={() => {
                        setAnswers(answers.slice(0, step));
                        go(step - 1);
                      }}
                    >
                      <ArrowLeft /> Back
                    </button>
                  )}
                  <button
                    className="primary"
                    disabled={answers[step] == null}
                    onClick={next}
                  >
                    {step === 2 ? "See my build" : "Continue"}
                    <ArrowRight size={20} weight="bold" />
                  </button>
                </div>
              </>
            )}
          </section>
        )}
        <Preview spec={planning ? spec : null} answers={answers} step={step} />
      </main>
      <dialog ref={help} aria-labelledby="guide-title">
        <button aria-label="Close" onClick={() => help.current.close()}>
          <X />
        </button>
        <h2 id="guide-title">How it works</h2>
        <p>
          Choose one job for your mini PC. Two quick questions narrow it down to
          a setup guide you can share.
        </p>
        <p>
          Drag the EliteDesk to look around, or use the arrow keys. Your answers
          stay in this browser until you share the link.
        </p>
      </dialog>
    </>
  );
}
