"use client";

import { Stage } from "@/components/stageshow/stage";
import { StageBox } from "./StageBox";
import "./landing.css";

// Stageshow stills of two app screens: no script, so they never move. Drawn at a
// design size and scaled to fit; decorative, the section text says what they show.
// One story across both: the Host merges Kortstokk and Kortspill in Review, and the
// TV shows the merged Group at rank 2.

export function ReviewStill() {
  return (
    <StageBox className="fd-review">
      <Stage
        width={600}
        height={400}
        compact={{ below: 480, width: 358, height: 440 }}
      >
        {(_s, _rect, layout) => (
          <div className="fr-pane">
            <div className="fr-card">
              <div className="fr-head">
                <span className="fr-box" />
                <span>1.</span>
                <span>Ullsokker</span>
                <span className="fr-count">4 personer</span>
              </div>
              <div
                className="fr-chips"
                style={layout === "compact" ? { paddingLeft: 0 } : undefined}
              >
                <span className="fr-chip">ullsokkar</span>
                <span className="fr-chip">
                  Ullsokker <span className="fr-muted">· 3 svar</span>
                </span>
              </div>
            </div>
            <div className="fr-card" data-selected="true">
              <div className="fr-head">
                <span className="fr-box" data-checked="true" />
                <span>2.</span>
                <span>Kortstokk</span>
                <span className="fr-count">2 personer</span>
              </div>
            </div>
            <div className="fr-card" data-selected="true">
              <div className="fr-head">
                <span className="fr-box" data-checked="true" />
                <span>3.</span>
                <span>Kortspill</span>
                <span className="fr-count">1 person</span>
              </div>
            </div>
            <div className="fr-selection">
              <span>2 grupper valgt</span>
              <span className="fd-button">Slå sammen 2 grupper</span>
            </div>
          </div>
        )}
      </Stage>
    </StageBox>
  );
}

const TILES: { label?: string; count?: number }[] = [
  { label: "Ullsokker", count: 4 },
  { label: "Kortstokk", count: 3 },
  {},
  {},
  {},
  {},
];

export function BoardStill() {
  return (
    <StageBox className="fd-board">
      <Stage
        width={960}
        height={540}
        fill
        compact={{ below: 640, width: 358, height: 440 }}
      >
        {(_s, _rect, layout) => (
          <div className="fb-tv" data-layout={layout}>
            <div>
              <div className="fb-question">Hva tar du alltid med på hytta?</div>
              <div className="fb-list">
                {TILES.map((tile, i) => (
                  <div key={i} className="fb-tile" data-revealed={!!tile.label}>
                    <span>{i + 1}</span>
                    <span>{tile.label}</span>
                    {tile.count && (
                      <span className="fb-count">{tile.count}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="fb-side">
              <div className="fb-round">Spørsmål 1 av 5</div>
              <div className="fb-team">
                <span>Hyttegjengen</span>
                <span className="fb-score">4</span>
              </div>
              <div className="fb-team" data-active="true">
                <span>
                  <span className="fb-turn">Svarer nå</span>
                  Byfolket
                </span>
                <span className="fb-score">3</span>
              </div>
              <div className="fb-team">
                <span>Søskenbarna</span>
                <span className="fb-score">0</span>
              </div>
            </div>
          </div>
        )}
      </Stage>
    </StageBox>
  );
}
