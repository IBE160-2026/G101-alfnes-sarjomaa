"use client";

import { useT } from "@/components/LocaleProvider";
import { Stage } from "@/components/stageshow/stage";
import { StageBox } from "./StageBox";
import "./landing.css";

// Stageshow stills of two app screens: no script, so they never move. Drawn at a
// design size and scaled to fit; decorative, the section text says what they show.
// One story across both: the Host merges Kortstokk and Kortspill in Review, and the
// TV shows the merged Group at rank 2.

export function ReviewStill() {
  const t = useT();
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
                <span>{t("landing.demoAnswer")}</span>
                <span className="fr-count">
                  {t("landing.stillPeople", { n: 4 })}
                </span>
              </div>
              <div
                className="fr-chips"
                style={layout === "compact" ? { paddingLeft: 0 } : undefined}
              >
                <span className="fr-chip">{t("landing.stillDialect")}</span>
                <span className="fr-chip">
                  {t("landing.demoAnswer")}{" "}
                  <span className="fr-muted">{t("landing.stillAnswers")}</span>
                </span>
              </div>
            </div>
            <div className="fr-card" data-selected="true">
              <div className="fr-head">
                <span className="fr-box" data-checked="true" />
                <span>2.</span>
                <span>{t("landing.stillCards")}</span>
                <span className="fr-count">
                  {t("landing.stillPeople", { n: 2 })}
                </span>
              </div>
            </div>
            <div className="fr-card" data-selected="true">
              <div className="fr-head">
                <span className="fr-box" data-checked="true" />
                <span>3.</span>
                <span>{t("landing.stillCardGames")}</span>
                <span className="fr-count">{t("landing.stillPerson")}</span>
              </div>
            </div>
            <div className="fr-selection">
              <span>{t("landing.stillSelected")}</span>
              <span className="fd-button">{t("landing.stillMerge")}</span>
            </div>
          </div>
        )}
      </Stage>
    </StageBox>
  );
}

export function BoardStill() {
  const t = useT();
  const tiles: { label?: string; count?: number }[] = [
    { label: t("landing.demoAnswer"), count: 4 },
    { label: t("landing.stillCards"), count: 3 },
    {},
    {},
    {},
    {},
  ];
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
              <div className="fb-question">{t("landing.demoQuestion")}</div>
              <div className="fb-list">
                {tiles.map((tile, i) => (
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
              <div className="fb-round">{t("landing.stillRound")}</div>
              <div className="fb-team">
                <span>{t("landing.stillTeam1")}</span>
                <span className="fb-score">4</span>
              </div>
              <div className="fb-team" data-active="true">
                <span>
                  <span className="fb-turn">{t("landing.stillTurn")}</span>
                  {t("landing.stillTeam2")}
                </span>
                <span className="fb-score">3</span>
              </div>
              <div className="fb-team">
                <span>{t("landing.stillTeam3")}</span>
                <span className="fb-score">0</span>
              </div>
            </div>
          </div>
        )}
      </Stage>
    </StageBox>
  );
}
