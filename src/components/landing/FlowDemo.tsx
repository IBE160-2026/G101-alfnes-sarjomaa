"use client";

import { useEffect, useRef, useState } from "react";
import { Phone } from "@/components/stageshow/phone";
import {
  StillContext,
  useReducedMotion,
} from "@/components/stageshow/reduced-motion";
import { Stage } from "@/components/stageshow/stage";
import type { Script } from "@/components/stageshow/act";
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
  a: string;
  sent: boolean;
};

const INITIAL: S = {
  q: "",
  focus: false,
  saved: false,
  shared: false,
  copied: false,
  phone: false,
  a: "",
  sent: false,
};
// The still: the whole story told at once, for reduced motion and the paused demo.
const POSTER: S = {
  q: QUESTION,
  focus: false,
  saved: true,
  shared: true,
  copied: true,
  phone: true,
  a: ANSWER,
  sent: true,
};

// Write a Question, share one link, a phone answers: about 13 s a loop.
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
  await a.wait(700);
  await a.set({ phone: true });
  await a.wait(900);
  await a.type("a", ANSWER, { interval: 90 });
  await a.wait(500);
  await a.set({ sent: true });
  await a.wait(2800);
  // The phone steps back before the scene starts over, so the reset has a cause.
  await a.set({ phone: false });
  await a.wait(500);
};

function Caret({ on }: { on: boolean }) {
  return on ? <span className="fd-caret" /> : null;
}

function HostPage({ s, compact }: { s: S; compact: boolean }) {
  return (
    <div
      className="fd-page"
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
          <div
            className="fd-button"
            data-target="share"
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
  // Wide: the phone straddles the page's right edge from the first frame.
  // Compact: it waits low and comes forward over the page when the link is out.
  const style = compact
    ? {
        left: 98,
        top: 210,
        transform: s.phone ? "none" : "translateY(300px)",
      }
    : { left: 380, top: 24 };
  return (
    <div className="fd-phone" style={style}>
      <Phone width={compact ? 244 : 276} frame="pro">
        <div className="fd-form">
          <div className="fd-form-brand">Toppsvar</div>
          <div className="fd-form-title">Hyttetur</div>
          <div className="fd-notice">
            Ingen kan se hvem som skrev hvilket svar, heller ikke verten.
          </div>
          <div className="fd-set">
            <div className="fd-legend-n">Spørsmål 1 av 1:</div>
            {/* The phone only has the Question once the Host has shared the link. */}
            {s.shared ? (
              <div className="fd-legend-q">{QUESTION}</div>
            ) : (
              <div
                className="fd-bar"
                style={{ width: "70%", margin: "8px 0" }}
              />
            )}
            <div className="fd-label">Svar 1</div>
            <div className="fd-field">
              {s.a}
              <Caret on={s.phone && !s.sent} />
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
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  // Hidden states apply only once this runs, so the scene shows whole without scripting.
  const live = useRef<HTMLDivElement>(null);
  useEffect(() => live.current?.setAttribute("data-js", ""), []);
  return (
    <div className="flex flex-col items-end gap-3">
      {!reduced && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-md px-4 text-ink-muted underline hover:bg-surface-sunken"
        >
          {paused ? "Spill av animasjonen" : "Stopp animasjonen"}
        </button>
      )}
      <div ref={live} aria-hidden="true" className="fd-stage w-full">
        <StillContext.Provider value={paused}>
          <Stage<S>
            width={680}
            height={440}
            compact={{ below: 560, width: 358, height: 580 }}
            initial={INITIAL}
            poster={POSTER}
            script={script}
            cursor={{
              at: { wide: { x: 640, y: 410 }, compact: { x: 330, y: 560 } },
              idle: 2500,
            }}
          >
            {(s, _rect, layout) => (
              <>
                <HostPage s={s} compact={layout === "compact"} />
                <AnswerPhone s={s} compact={layout === "compact"} />
              </>
            )}
          </Stage>
        </StillContext.Provider>
      </div>
    </div>
  );
}
