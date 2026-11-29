import { dict } from "@/lib/i18n/dict";
import { GAME_TITLE_MAX } from "@/lib/limits";

// The title message is built with the limit, not a {placeholder}: createGameSchema throws it
// in Norwegian and the action boundary looks the text up (localize).
export const games = dict({
  nb: {
    "games.setCredit":
      "Spørsmål fra ProtoQA (CC BY 4.0), oversatt og tilpasset",
    "games.setCreditEn": "Spørsmål fra ProtoQA (CC BY 4.0), tilpasset",
    "games.pickSet": "Velg et sett fra lista.",
    "games.titleLength": `Navnet må ha 1–${GAME_TITLE_MAX} tegn.`,

    // The create form, the sets page and the game list
    "games.gameName": "Navn på spillet",
    "games.titleCount": "{length} av {max} tegn",
    "games.questions": "Spørsmål",
    "games.ownQuestions": "Jeg skriver egne",
    "games.setsHeading": "Ferdige sett",
    "games.readSets": "Les spørsmålene i settene",
    "games.createButton": "Lag spill",
    "games.creating": "Lager spill …",
    "games.createFromSet": "med «{name}»",
    "games.errorLabel": "Feil:",
    "games.breadcrumb": "Brødsmulesti",
    "games.setsIntro":
      "Et spill fra et ferdig sett er klart med en gang, uten innsamling. Svarene vises først når dere spiller.",
    "games.deletedNotice": "«{title}» er slettet.",
    "games.loadFailed":
      "Fikk ikke hentet spillene dine. Last inn siden på nytt.",
    "games.empty":
      "Du har ingen spill ennå. Gi det første et navn over, for eksempel «Hyttetur 2026».",
    "games.lastChanged": "Sist endret",
    "games.notFoundTitle": "Vi finner ikke dette spillet",

    // Status badges
    "games.statusDraft": "Utkast",
    "games.statusCollecting": "Samler inn",
    "games.statusGrouping": "Grupperer",
    "games.statusInReview": "Til gjennomgang",
    "games.statusReady": "Klar",
    "games.statusPlaying": "Spilles",
    "games.statusPlayed": "Ferdig",

    // The game page, one panel per state
    "games.makeInviteLinks": "Lag invitasjonslenker",
    "games.moreLinks": "Flere lenker",
    "games.collectingHeading": "Innsamling",
    "games.replaceLostLink": "Erstatt en tapt lenke",
    "games.questionsLocked": "Spørsmål (låst)",
    "games.groupingHeading": "Gruppering",
    "games.groupingBlurb":
      "Dommeren, en KI-modell, grupperer svarene … Det tar vanligvis under to minutter.",
    "games.groupingProgress": "av {total} spørsmål ferdig",
    "games.groupingSlowTitle": "Grupperingen tar lengre tid enn vanlig.",
    "games.groupingSlowBody":
      "Siden oppdateres av seg selv. Stopper grupperingen, fortsetter den der den slapp.",
    "games.groupingDone": "Grupperingen er ferdig",
    "games.statQuestions": "Spørsmål i alt",
    "games.statGroups": "Grupper foreslått",
    "games.statByHand": "Spørsmål å gruppere for hånd",
    "games.toReview": "Gå til gjennomgangen",
    "games.boardReady": "Brettet er klart",
    "games.boardLocked": "Brettet er låst",
    "games.readyOne": "1 spørsmål er klart.",
    "games.readyOther": "{n} spørsmål er klare.",
    "games.startGame": "Start spillet",
    "games.inProgress": "Spillet er i gang",
    "games.questionOf": "Spørsmål {position} av {total}.",
    "games.hostViewKey": "Vertsvisning med fasit",
    "games.openViewsHint":
      "Åpne vertsvisningen på PC-en og TV-visningen på TV-en eller en annen enhet.",
    "games.extendedScreenHint":
      "Bruk TV-en som utvidet skjerm, ikke speilet, ellers ser alle i rommet fasiten.",
    "games.finalScores": "Sluttstilling",
    "games.deletedAutomaticallySet": "Spillet slettes automatisk {date}.",
    "games.deletedAutomaticallyAll":
      "Spillet og alle svarene slettes automatisk {date}.",

    // Delete, cancel and the usage report
    "games.cancel": "Avbryt",
    "games.deleteGame": "Slett spillet",
    "games.deleteTitle": "Slette «{title}»?",
    "games.deleteConfirm": "Slett for godt",
    "games.deleting": "Sletter …",
    "games.deleteBody":
      "Spørsmål, lenker, svar, brett og poeng slettes for godt.",
    "games.downloadReport": "Last ned bruksrapport",
    "games.reportFailed": "Fikk ikke hentet bruksrapporten. Prøv igjen.",
    "games.reportFilename": "toppsvar-bruksrapport.json",
  },
  en: {
    "games.setCredit":
      "Questions from ProtoQA (CC BY 4.0), translated and adapted",
    "games.setCreditEn": "Questions adapted from ProtoQA (CC BY 4.0)",
    "games.pickSet": "Pick a set from the list.",
    "games.titleLength": `The name must be 1–${GAME_TITLE_MAX} characters.`,

    "games.gameName": "Game name",
    "games.titleCount": "{length} of {max} characters",
    "games.questions": "Questions",
    "games.ownQuestions": "I'll write my own",
    "games.setsHeading": "Ready-made sets",
    "games.readSets": "Read the questions in the sets",
    "games.createButton": "Create game",
    "games.creating": "Creating game …",
    "games.createFromSet": "from “{name}”",
    "games.errorLabel": "Error:",
    "games.breadcrumb": "Breadcrumb",
    "games.setsIntro":
      "A game from a ready-made set is ready right away. There's nothing to collect, and the answers are revealed as you play.",
    "games.deletedNotice": "“{title}” was deleted.",
    "games.loadFailed": "Couldn't load your games. Reload the page.",
    "games.empty":
      "You have no games yet. Name your first one above, for example “Cabin trip 2026”.",
    "games.lastChanged": "Last updated",
    "games.notFoundTitle": "We can't find this game",

    "games.statusDraft": "Draft",
    "games.statusCollecting": "Collecting",
    "games.statusGrouping": "Grouping",
    "games.statusInReview": "In review",
    "games.statusReady": "Ready",
    "games.statusPlaying": "Playing",
    "games.statusPlayed": "Finished",

    "games.makeInviteLinks": "Create invite links",
    "games.moreLinks": "More links",
    "games.collectingHeading": "Collecting answers",
    "games.replaceLostLink": "Replace a lost link",
    "games.questionsLocked": "Questions (locked)",
    "games.groupingHeading": "Grouping",
    "games.groupingBlurb":
      "The judge, an AI model, is grouping the answers … This usually takes under two minutes.",
    "games.groupingProgress": "of {total} questions done",
    "games.groupingSlowTitle": "Grouping is taking longer than usual.",
    "games.groupingSlowBody":
      "This page updates by itself. If grouping stops, it picks up where it left off.",
    "games.groupingDone": "Grouping is done",
    "games.statQuestions": "Questions in total",
    "games.statGroups": "Groups proposed",
    "games.statByHand": "Questions to group by hand",
    "games.toReview": "Go to the review",
    "games.boardReady": "The board is ready",
    "games.boardLocked": "The board is locked",
    "games.readyOne": "1 question is ready.",
    "games.readyOther": "{n} questions are ready.",
    "games.startGame": "Start the game",
    "games.inProgress": "The game is in progress",
    "games.questionOf": "Question {position} of {total}.",
    "games.hostViewKey": "Host view with answer key",
    "games.openViewsHint":
      "Open the host view on your computer and the TV view on the TV or another device.",
    "games.extendedScreenHint":
      "Use the TV as an extended display, not mirrored, or everyone in the room sees the answer key.",
    "games.finalScores": "Final scores",
    "games.deletedAutomaticallySet":
      "The game will be deleted automatically on {date}.",
    "games.deletedAutomaticallyAll":
      "The game and all the answers will be deleted automatically on {date}.",

    "games.cancel": "Cancel",
    "games.deleteGame": "Delete game",
    "games.deleteTitle": "Delete “{title}”?",
    "games.deleteConfirm": "Delete permanently",
    "games.deleting": "Deleting …",
    "games.deleteBody":
      "Questions, links, answers, the board and scores are deleted permanently.",
    "games.downloadReport": "Download usage report",
    "games.reportFailed": "Couldn't download the usage report. Try again.",
    "games.reportFilename": "toppsvar-usage-report.json",
  },
});
