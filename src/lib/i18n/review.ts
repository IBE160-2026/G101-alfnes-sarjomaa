import { dict } from "@/lib/i18n/dict";
import { GROUP_COUNT_MAX, GROUP_COUNT_MIN, LABEL_MAX } from "@/lib/limits";

// Review's texts. The schema messages (review.mergeIds to review.countInvalid) are read
// from nb by src/lib/review.ts, with the limits written in as template literals, so the
// action boundary can look the Norwegian text up and hand back the English one.
// Counts with a plural form come as an "One" and an "Other" key, picked in src/lib/format.ts.
export const review = dict({
  nb: {
    "review.pageTitle": "Gjennomgang – {title}",
    "review.notFoundTitle": "Vi finner ikke dette spillet",
    "review.heading": "Gjennomgang",
    "review.breadcrumb": "Brødsmulesti",
    "review.smallScreen":
      "Gjennomgangen er laget for større skjerm. Den virker her, men blir trang.",
    "review.questions": "Spørsmål",
    "review.progress": "{done} av {total} gjennomgått",
    "review.reviewed": "Gjennomgått",
    "review.notReviewed": "Ikke gjennomgått",
    "review.manual": "Manuell",
    "review.questionOf": "Spørsmål {n} av {total}",
    "review.show": "Vis",
    "review.nextQuestion": "Neste spørsmål",
    "review.markReviewed": "Marker som gjennomgått",
    "review.marking": "Markerer …",
    "review.markedDone": "Spørsmål {n} er gjennomgått.",
    "review.allReviewed": "Alle spørsmålene er gjennomgått.",
    "review.showingQuestion": "Viser spørsmål {n}.",

    "review.lockBoard": "Lås brettet",
    "review.lockBlocked":
      "Gjennomgå alle spørsmålene først ({remaining} igjen).",
    "review.lockTitle": "Låse brettet?",
    "review.lockWarning":
      "Dette kan ikke angres. Brettet låses slik det er nå, og gjennomgangen kan ikke endres mer.",
    "review.locking": "Låser …",

    "review.alreadyLocked": "Brettet er allerede låst.",
    "review.toGame": "Gå til spillet",
    "review.notSaved": "Endringen ble ikke lagret. Prøv igjen.",

    "review.personOne": "1 person",
    "review.personOther": "{n} personer",
    "review.groupOne": "1 gruppe",
    "review.groupOther": "{n} grupper",
    "review.answerOne": "1 svar",
    "review.answerOther": "{n} svar",
    "review.adjusted": "{n} (justert av deg)",
    "review.place": "plass {n}",
    "review.placeBelow": "plass {n}, under streken, vises ikke i spillet",
    "review.selected": "{what} valgt",

    "review.merged": "Slått sammen til «{label}», nå {count}, {place}.",
    "review.movedGroup":
      "«{from}» er flyttet til «{label}», nå {count}, {place}.",
    "review.moved": "{answers} flyttet til «{label}».",
    "review.newGroupMade":
      "Ny gruppe «{label}» laget. Skriv et nytt navn eller trykk Enter.",
    "review.discardedDone": "«{label}» er forkastet og vises ikke i spillet.",
    "review.restored": "«{label}» er tilbake.",
    "review.countSaved": "Antallet er {count}, {place}.",
    "review.renamed": "Navnet er endret.",
    "review.added": "«{label}» er lagt til med {count}, {place}.",

    "review.count": "Antall",
    "review.countFor": "Antall for «{label}»",
    "review.countHelper": "Svarene gir {people}.",
    "review.save": "Lagre",
    "review.saving": "Lagrer …",
    "review.cancel": "Avbryt",
    "review.groupName": "Navn på gruppen",

    "review.onBoard": "På brettet ({groups})",
    "review.belowLine": "Alt under streken vises ikke i spillet",
    "review.offBoard": "Ikke på brettet ({groups})",
    "review.offBoardHelp":
      "Vises ikke i spillet. Slå dem sammen med en gruppe over for at de skal telle.",
    "review.discarded": "Forkastet ({groups})",
    "review.undoDiscard": "Angre forkasting",
    "review.undoDiscardOf": "av «{label}»",
    "review.restoring": "Angrer …",

    "review.pickTwo": "Velg minst to grupper for å slå sammen.",
    "review.mergeN": "Slå sammen {n} grupper",
    "review.merging": "Slår sammen …",
    "review.moveTo": "Flytt til gruppe",
    "review.move": "Flytt",
    "review.moving": "Flytter …",
    "review.newGroup": "Ny gruppe",
    "review.creatingGroup": "Lager gruppe …",
    "review.clearSelection": "Fjern valg",

    "review.addAnswer": "Legg til svar",
    "review.addHint":
      "Svaret kommer på brettet med antallet du skriver, som om så mange hadde svart det.",
    "review.answer": "Svar",
    "review.countRange": `Fra ${GROUP_COUNT_MIN} til ${GROUP_COUNT_MAX}`,
    "review.add": "Legg til",
    "review.adding": "Legger til …",

    "review.selectGroup": "Velg gruppen «{label}», {count}",
    "review.moreFor": "Mer for «{label}»",
    "review.rename": "Gi nytt navn",
    "review.changeCount": "Endre antall",
    "review.discardFromBoard": "Forkast fra brettet",

    "review.mergeIds": "Velg minst to ulike grupper.",
    "review.moveIds": "Velg minst ett svar.",
    "review.nameRequired": "Skriv et navn.",
    "review.nameTooLong": `Navnet kan ha maks ${LABEL_MAX} tegn.`,
    "review.countInvalid": `Skriv et helt tall fra ${GROUP_COUNT_MIN} til ${GROUP_COUNT_MAX}.`,

    "review.noKey":
      "Ingen KI-nøkkel er satt opp, så alle spørsmålene starter med én gruppe per ulikt svar.",
    "review.noRulingOne":
      "Det finnes ingen lagret avgjørelse for spørsmål {names}, så det starter med én gruppe per ulikt svar.",
    "review.noRulingMany":
      "Det finnes ingen lagret avgjørelse for spørsmål {names}, så de starter med én gruppe per ulikt svar.",
    "review.failedOne":
      "Dommeren fikk ikke gruppert spørsmål {names}. Det starter med én gruppe per ulikt svar.",
    "review.failedMany":
      "Dommeren fikk ikke gruppert spørsmål {names}. De starter med én gruppe per ulikt svar.",
  },
  en: {
    "review.pageTitle": "Review – {title}",
    "review.notFoundTitle": "We can't find this game",
    "review.heading": "Review",
    "review.breadcrumb": "Breadcrumb",
    "review.smallScreen":
      "Review is made for a larger screen. It works here, but gets cramped.",
    "review.questions": "Questions",
    "review.progress": "{done} of {total} reviewed",
    "review.reviewed": "Reviewed",
    "review.notReviewed": "Not reviewed",
    "review.manual": "Manual",
    "review.questionOf": "Question {n} of {total}",
    "review.show": "Show",
    "review.nextQuestion": "Next question",
    "review.markReviewed": "Mark as reviewed",
    "review.marking": "Marking …",
    "review.markedDone": "Question {n} is reviewed.",
    "review.allReviewed": "All the questions are reviewed.",
    "review.showingQuestion": "Showing question {n}.",

    "review.lockBoard": "Lock the board",
    "review.lockBlocked": "Review all the questions first ({remaining} left).",
    "review.lockTitle": "Lock the board?",
    "review.lockWarning":
      "This can't be undone. The board is locked as it is now, and the review can no longer be changed.",
    "review.locking": "Locking …",

    "review.alreadyLocked": "The board is already locked.",
    "review.toGame": "Go to the game",
    "review.notSaved": "The change wasn't saved. Try again.",

    "review.personOne": "1 person",
    "review.personOther": "{n} people",
    "review.groupOne": "1 group",
    "review.groupOther": "{n} groups",
    "review.answerOne": "1 answer",
    "review.answerOther": "{n} answers",
    "review.adjusted": "{n} (adjusted by you)",
    "review.place": "slot {n}",
    "review.placeBelow": "slot {n}, below the line, not shown in the game",
    "review.selected": "{what} selected",

    "review.merged": "Merged into “{label}”, now {count}, {place}.",
    "review.movedGroup":
      "“{from}” was moved to “{label}”, now {count}, {place}.",
    "review.moved": "{answers} moved to “{label}”.",
    "review.newGroupMade":
      "New group “{label}” created. Type a new name or press Enter.",
    "review.discardedDone":
      "“{label}” was discarded and isn't shown in the game.",
    "review.restored": "“{label}” is back.",
    "review.countSaved": "The count is {count}, {place}.",
    "review.renamed": "The name was changed.",
    "review.added": "“{label}” was added with {count}, {place}.",

    "review.count": "Count",
    "review.countFor": "Count for “{label}”",
    "review.countHelper": "The answers come from {people}.",
    "review.save": "Save",
    "review.saving": "Saving …",
    "review.cancel": "Cancel",
    "review.groupName": "Group name",

    "review.onBoard": "On the board ({groups})",
    "review.belowLine": "Everything below the line isn't shown in the game",
    "review.offBoard": "Not on the board ({groups})",
    "review.offBoardHelp":
      "Not shown in the game. Merge them into a group above so they count.",
    "review.discarded": "Discarded ({groups})",
    "review.undoDiscard": "Undo discard",
    "review.undoDiscardOf": "of “{label}”",
    "review.restoring": "Undoing …",

    "review.pickTwo": "Select at least two groups to merge.",
    "review.mergeN": "Merge {n} groups",
    "review.merging": "Merging …",
    "review.moveTo": "Move to group",
    "review.move": "Move",
    "review.moving": "Moving …",
    "review.newGroup": "New group",
    "review.creatingGroup": "Creating group …",
    "review.clearSelection": "Clear selection",

    "review.addAnswer": "Add answer",
    "review.addHint":
      "The answer goes on the board with the count you type, as if that many people had given it.",
    "review.answer": "Answer",
    "review.countRange": `From ${GROUP_COUNT_MIN} to ${GROUP_COUNT_MAX}`,
    "review.add": "Add",
    "review.adding": "Adding …",

    "review.selectGroup": "Select the group “{label}”, {count}",
    "review.moreFor": "More options for “{label}”",
    "review.rename": "Rename",
    "review.changeCount": "Change count",
    "review.discardFromBoard": "Discard from the board",

    "review.mergeIds": "Select at least two different groups.",
    "review.moveIds": "Select at least one answer.",
    "review.nameRequired": "Enter a name.",
    "review.nameTooLong": `Names can be up to ${LABEL_MAX} characters.`,
    "review.countInvalid": `Enter a whole number from ${GROUP_COUNT_MIN} to ${GROUP_COUNT_MAX}.`,

    "review.noKey":
      "No AI key is set up, so all the questions start with one group per different answer.",
    "review.noRulingOne":
      "There's no stored ruling for question {names}, so it starts with one group per different answer.",
    "review.noRulingMany":
      "There's no stored ruling for questions {names}, so they start with one group per different answer.",
    "review.failedOne":
      "The judge couldn't group question {names}. It starts with one group per different answer.",
    "review.failedMany":
      "The judge couldn't group questions {names}. They start with one group per different answer.",
  },
});
