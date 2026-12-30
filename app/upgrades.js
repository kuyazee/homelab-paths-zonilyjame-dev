import { useRef, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/ssr";
import "./upgrade-parts.css";
import { recommend } from "./recommend";

const issues = [
  ["plan", "Just planning"],
  ["ram", "Memory fills up"],
  ["disk", "Running out of space"],
  ["drives", "Adding several drives"],
  ["network", "Slow network"],
  ["power", "Power cuts"],
];
const networkUses = [
  [1, "Browsing and streaming"],
  [2.5, "Backing up large folders"],
  [10, "Editing huge files on the server"],
  ["remote", "Playing or streaming away from home"],
];
const valid = (n, max) => Number.isInteger(n) && n > 0 && n <= max;
const driveTypes = [
  ["nvme", "NVMe"],
  ["ssd", "2.5″ SATA SSD"],
  ["hdd", "2.5″ HDD"],
];

function Capacity({ label, options, value, change, max, children }) {
  const [custom, setCustom] = useState(
    value !== undefined && !options.includes(value),
  );
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="picks">
        {options.map((n) => (
          <button
            key={n}
            aria-pressed={!custom && value === n}
            onClick={() => {
              setCustom(false);
              change(n);
            }}
          >
            {n === 1024 ? "1 TB" : n + " GB"}
          </button>
        ))}
        <button
          aria-pressed={custom}
          onClick={() => {
            if (!custom) change(undefined);
            setCustom(true);
          }}
        >
          Custom
        </button>
      </div>
      {custom && (
        <label className="custom">
          {label} in GB
          <input
            type="number"
            inputMode="numeric"
            autoFocus
            min="1"
            max={max}
            step="1"
            value={value ?? ""}
            onChange={(e) =>
              change(e.target.value === "" ? undefined : Number(e.target.value))
            }
          />
          {value !== undefined && !valid(value, max) && (
            <small role="alert">Enter a whole number from 1 to {max}.</small>
          )}
        </label>
      )}
      {children}
    </fieldset>
  );
}
export function Upgrades({ projects, spec, setSpec, close, title, onInspect }) {
  const [network, setNetwork] = useState(false);
  const [stage, setStage] = useState(0);
  const h = useRef();
  useEffect(() => {
    h.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [stage, network]);
  const { ram, sticks, storage, drive = "nvme", issue, speed, link = 0 } = spec;
  const hasRam = valid(ram, 1000000);
  const update = (key) => (value) => {
    if (key === "ram" || key === "sticks") onInspect?.("ram");
    if (key === "storage" || key === "drive") onInspect?.("storage");
    setSpec((prev) => ({
      drive: "nvme",
      ...prev,
      [key]: value,
      ...(key === "ram" && { sticks: value >= 16 && value % 2 === 0 ? 2 : 1 }),
    }));
  };
  const ready =
    stage === 0
      ? hasRam && valid(storage, 1000000)
      : issue && (issue !== "network" || (network && speed));
  const plan = stage === 2 ? recommend(projects, spec) : null;
  return (
    <section className="upgrade" key={stage}>
      <div className="progress mono">
        {plan ? "Upgrade plan" : "Upgrades · 0" + (stage + 1) + " / 02"}
      </div>
      <h1 ref={h} tabIndex={-1}>
        {plan
          ? plan[0]
          : network
            ? "What do you use it for?"
            : stage
              ? "What’s holding you back?"
              : "What’s in your mini PC?"}
      </h1>
      {stage > 0 && (
        <p>
          {title} · {ram} GB RAM · {storage} GB storage
        </p>
      )}
      {stage === 0 && (
        <>
          <div className="specIntro">
            <p>{title}</p>
            <details className="findSpecs">
              <summary>Find my specs</summary>
              <p>
                On Windows, open Task Manager and choose Performance. Check
                Memory and Disk. On Linux, run <code>free -h</code> for memory
                and <code>lsblk</code> for drive sizes.
              </p>
              <p>
                Use total capacity, not free space. The stick layout and drive
                type are examples until you confirm them.
              </p>
            </details>
          </div>
          <Capacity
            label="RAM"
            options={[8, 16, 32, 64]}
            value={ram}
            change={update("ram")}
            max={1000000}
          >
            <div
              className="part-options"
              role="group"
              aria-label="Memory sticks"
            >
              {[1, 2].map((count) => {
                const available = hasRam && ram % count === 0;
                return (
                  <button
                    key={count}
                    disabled={!available}
                    aria-pressed={available && sticks === count}
                    onClick={() => update("sticks")(count)}
                  >
                    {available
                      ? count + " × " + ram / count + " GB"
                      : count === 1
                        ? "1 stick"
                        : "2 sticks"}
                  </button>
                );
              })}
            </div>
          </Capacity>
          <Capacity
            label="Total storage"
            options={[128, 256, 512, 1024]}
            value={storage}
            change={update("storage")}
            max={1000000}
          >
            <div className="part-options" role="group" aria-label="Drive type">
              {driveTypes.map(([type, label]) => (
                <button
                  key={type}
                  aria-pressed={drive === type}
                  onClick={() => update("drive")(type)}
                >
                  {label}
                </button>
              ))}
            </div>
          </Capacity>
        </>
      )}
      {stage === 1 && (
        <>
          {!network && (
            <div className="issues">
              {issues.map(([key, text]) => (
                <button
                  key={key}
                  aria-pressed={issue === key}
                  onClick={() => {
                    update("issue")(key);
                    setNetwork(key === "network");
                  }}
                >
                  {text}
                </button>
              ))}
            </div>
          )}
          {network && (
            <>
              <div className="issues" style={{ gridTemplateColumns: "1fr" }}>
                {networkUses.map(([value, label]) => (
                  <button
                    key={value}
                    aria-pressed={speed === value}
                    onClick={() => update("speed")(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {speed !== "remote" && (
                <fieldset>
                  <legend>Ethernet port speed (optional)</legend>
                  <div className="picks">
                    {[1, 2.5, 10, 0].map((n) => (
                      <button
                        key={n}
                        aria-pressed={link === n}
                        onClick={() => update("link")(n)}
                      >
                        {n ? n + " GbE" : "Unsure"}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
            </>
          )}
        </>
      )}
      {plan && (
        <>
          <ol>
            {plan.slice(1).map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ol>
          <p>
            Check your model’s memory limit, slots and ports before buying
            parts.
          </p>{" "}
        </>
      )}
      <div className="actions">
        <button
          className="back"
          onClick={
            stage === 1
              ? () => {
                  if (network) {
                    setNetwork(false);
                    update("issue")(undefined);
                  } else setStage(0);
                }
              : close
          }
        >
          <ArrowLeft />
          {stage === 1 ? "Back" : "My build"}
        </button>
        {plan ? (
          <button
            className="primary"
            onClick={() => {
              setStage(0);
              setNetwork(false);
              if (issue === "network") update("issue")(undefined);
            }}
          >
            Edit specs
          </button>
        ) : (
          <button
            className="primary"
            disabled={!ready}
            onClick={() => {
              if (stage === 0 && issue === "network") setNetwork(true);
              setStage(stage + 1);
            }}
          >
            {stage ? "See upgrade plan" : "Continue"}
            <ArrowRight />
          </button>
        )}
      </div>
    </section>
  );
}
