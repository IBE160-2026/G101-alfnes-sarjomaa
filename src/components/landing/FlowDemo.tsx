"use client";

import { useEffect, useRef, useState } from "react";
import { Phone } from "@/components/stageshow/phone";
import { StillContext } from "@/components/stageshow/reduced-motion";
import { Stage } from "@/components/stageshow/stage";
import type { Script } from "@/components/stageshow/act";
import { StageBox } from "./StageBox";
import "./landing.css";

const QUESTION = "Hva tar du alltid med på hytta?";
const ANSWER = "Ullsokker";

type S = {
  q: string;
  focus: boolean;
  saved: boolean;
  shared: boolean;
  copied: boolean;
  phone: boolean;
  field: boolean;
  a: string;
  sent: boolean;
  out: boolean;
};

const INITIAL: S = {
  q: "",
  focus: false,
  saved: false,
  shared: false,
  copied: false,
  phone: false,
  field: false,
  a: "",
  sent: false,
  out: false,
};
// The still: the whole story told at once, for reduced motion and the paused demo.
const POSTER: S = {
  q: QUESTION,
  focus: false,
  saved: true,
  shared: true,
  copied: true,
  phone: true,
  field: true,
  a: ANSWER,
  sent: true,
  out: false,
};
const REST = { wide: { x: 640, y: 410 }, compact: { x: 330, y: 560 } };

// Write a Question, share one link, a phone answers: about 14 s a loop. It ends
// where it began: the scene fades out, snaps back to INITIAL and fades in again.
const script: Script<S> = async (a) => {
  await a.wait(700);
  await a.click("q");
  await a.set({ focus: true });
  await a.type("q", QUESTION, { interval: 45 });
  await a.wait(300);
  await a.set({ focus: false, saved: true });
  await a.wait(500);
  await a.click("share");
  await a.set({ shared: true });
  await a.wait(600);
  await a.click("copy");
  await a.set({ copied: true });
  await a.wait(500);
  // The Host's part is done: the pointer goes back to rest, the phone comes up.
  await a.move(REST[a.layout]);
  await a.set({ phone: true });
  await a.wait(900);
  await a.set({ field: true });
  await a.wait(500);
  await a.type("a", ANSWER, { interval: 90 });
  await a.wait(500);
  await a.set({ sent: true });
  await a.wait(2600);
  await a.set({ out: true });
  await a.wait(400);
  await a.snap({ ...INITIAL, out: true });
  await a.set({ out: false });
  await a.wait(400);
};

function Caret({ on }: { on: boolean }) {
  return on ? <span className="fd-caret" /> : null;
}

function HostPage({ s, compact }: { s: S; compact: boolean }) {
  return (
    <div
      className="fd-page"
      data-out={s.out}
      style={
        compact
          ? { left: 16, top: 16, width: 326, height: 600 }
          : { left: 24, top: 24, width: 470, height: 480 }
      }
    >
      <div style={{ width: compact ? 278 : 330 }}>
        <div className="fd-title-row">
          <div className="fd-title">Hyttetur</div>
          <div className="fd-badge" data-on={s.shared}>
            <span data-hide={s.shared}>Utkast</span>
            <span data-hide={!s.shared}>Samler inn</span>
          </div>
        </div>
        <div className="fd-col">
          <div className="fd-label">Spørsmål 1</div>
          <div
            className="fd-field"
            data-target="q"
            data-cursor="ibeam"
            data-focus={s.focus}
          >
            {s.q}
            <Caret on={s.focus} />
          </div>
          <div className="fd-saved" data-show={s.saved}>
            Lagret
          </div>
          {/* As in the app: primary while the Game is a draft, secondary once the link exists. */}
          <div
            className="fd-button"
            data-target="share"
            data-variant={s.shared ? "secondary" : undefined}
            style={{ marginTop: 12 }}
          >
            Lag felles lenke
          </div>
        </div>
        <div className="fd-links" data-show={s.shared}>
          <div className="fd-links-title">Kopier lenken nå</div>
          <div className="fd-link-row">
            <span className="fd-link">
              toppsvar.vercel.app/svar/3f9c2a71-5b8e-4d1a-9c3f-7e2b6a0d4c18#Q7mK2xVb
            </span>
            <div
              className="fd-button"
              data-variant="secondary"
              data-target="copy"
            >
              <span className="fd-swap">
                <span data-hide={s.copied}>Kopier</span>
                <span data-hide={!s.copied}>Kopiert</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnswerPhone({ s, compact }: { s: S; compact: boolean }) {
  // The phone comes up from below once the link is out. Wide: it stands beside
  // the page. Compact: it stops under the link panel, so "Kopiert" stays in view,
  // and its form scrolls to the answer field, as a phone does on focus.
  const style = compact
    ? { left: 57, top: 402, transform: s.phone ? "none" : "translateY(200px)" }
    : { left: 396, top: 24, transform: s.phone ? "none" : "translateY(440px)" };
  return (
    <div className="fd-phone" data-out={s.out} style={style}>
      <Phone width={compact ? 244 : 276} frame="pro">
        <div
          className="fd-form"
          style={
            compact && s.field ? { transform: "translateY(-260px)" } : undefined
          }
        >
          <div className="fd-form-brand">Toppsvar</div>
          <div className="fd-form-title">Hyttetur</div>
          <div className="fd-notice">
            Ingen kan se hvem som skrev hvilket svar, heller ikke verten.
          </div>
          <div className="fd-set">
            <div className="fd-legend-n">Spørsmål 1 av 1:</div>
            <div className="fd-legend-q">{QUESTION}</div>
            <div className="fd-label">Svar 1</div>
            <div className="fd-field">
              {s.a}
              <Caret on={s.field && !s.sent} />
            </div>
          </div>
          <div className="fd-button fd-full">Send inn svar</div>
          <div className="fd-done" data-show={s.sent}>
            Svarene dine er lagret.
          </div>
        </div>
      </Phone>
    </div>
  );
}

// Decorative: the text beside it says the same, so screen readers skip it.
export function FlowDemo() {
  const [paused, setPaused] = useState(false);
  // The pause button shows once this runs (it needs the script) and never under
  // reduced motion, both in CSS, so the first paint already has its final layout.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => root.current?.setAttribute("data-js", ""), []);
  return (
    <div ref={root} className="flex flex-col items-end gap-3">
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        className="fd-pause inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-label hover:bg-surface-sunken active:translate-y-px"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          {paused ? (
            <path d="M2 1v10l9-5z" fill="currentColor" />
          ) : (
            <path d="M2 1h3v10H2zM7 1h3v10H7z" fill="currentColor" />
          )}
        </svg>
        {paused ? "Spill av animasjonen" : "Stopp animasjonen"}
      </button>
      <StageBox className="fd-hero">
        <StillContext.Provider value={paused}>
          <Stage<S>
            width={680}
            height={440}
            compact={{ below: 560, width: 358, height: 620 }}
            initial={INITIAL}
            poster={POSTER}
            script={script}
            cursor={{ at: REST, idle: 2500 }}
          >
            {(s, _rect, layout) => (
              <>
                <HostPage s={s} compact={layout === "compact"} />
                <AnswerPhone s={s} compact={layout === "compact"} />
              </>
            )}
          </Stage>
        </StillContext.Provider>
      </StageBox>
    </div>
  );
}
