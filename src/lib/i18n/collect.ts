import { dict } from "@/lib/i18n/dict";
import { QUESTION_TEXT_MAX } from "@/lib/limits";

// The Host's tools in draft and collecting: question editor, links, progress, close.
// questionLength is thrown by the question schema in src/lib, so its limit is written into
// the text, not as a {placeholder} (see common.ts). " " keeps a pending label's
// ellipsis on the line of its word.
export const collect = dict({
  nb: {
    "collect.questionsEmpty":
      "Ingen spørsmål ennå. Skriv det første, gjerne om noen dere kjenner, for eksempel «Hva gjør Jonas når han har forsovet seg?»",
    "collect.saveFailed": "Fikk ikke lagret. Prøv igjen.",
    "collect.saved": "Lagret",
    "collect.addQuestion": "Legg til spørsmål",
    "collect.questionsCount": "{n} av {max} spørsmål",
    "collect.questionLabel": "Spørsmål {n}",
    "collect.questionRef": "spørsmål {n}",
    "collect.charCount": "{n} av {max} tegn",
    "collect.errorPrefix": "Feil:",
    "collect.moveUp": "Flytt opp",
    "collect.moveDown": "Flytt ned",
    "collect.delete": "Slett",
    "collect.questionLength": `Spørsmålet må ha 1–${QUESTION_TEXT_MAX} tegn.`,

    "collect.sharedIntro":
      "En felles lenke deler du i gruppechatten, og alle svarer via den.",
    "collect.personalIntro": "Personlige lenker sender du til én og én.",
    "collect.countLabel": "Antall lenker",
    "collect.countRange": "Skriv et tall fra 1 til {max}.",
    "collect.createShared": "Lag felles lenke",
    "collect.createLinks": "Lag lenker",
    "collect.creatingShared": "Lager lenke …",
    "collect.creatingLinks": "Lager lenker …",
    "collect.linksUsed": "{issued} av maks {max} lenker brukt.",
    "collect.openTitle": "Åpne innsamlingen?",
    "collect.openButton": "Åpne innsamlingen",
    "collect.opening": "Åpner …",
    "collect.savedQuestionsOne": "Du har lagret 1 spørsmål.",
    "collect.savedQuestionsOther": "Du har lagret {n} spørsmål.",
    "collect.lockNoteShared":
      "Spørsmålene låses når du lager lenken, og kan ikke endres etterpå.",
    "collect.lockNotePersonal":
      "Spørsmålene låses når du lager de første lenkene, og kan ikke endres etterpå.",

    "collect.pasteLink": "Lim inn lenken",
    "collect.revokeButton": "Trekk tilbake og lag ny",
    "collect.revokeTitle": "Trekke tilbake lenken?",
    "collect.revoking": "Trekker tilbake …",
    "collect.revokeBody":
      "Alle svar som er sendt inn via den, slettes. Du får én ny lenke, som vises bare én gang.",

    "collect.copyNowOne": "Kopier lenken nå",
    "collect.copyNowMany": "Kopier lenkene nå",
    "collect.onceNoteOne":
      "Av hensyn til anonymiteten lagrer vi ikke lenken, så den kan ikke vises igjen.",
    "collect.onceNoteMany":
      "Av hensyn til anonymiteten lagrer vi ikke lenkene, så de kan ikke vises igjen.",
    "collect.shareShared":
      "Del lenken bare med gruppa. Alle som har den, kan svare.",
    "collect.sharePersonal": "Send én lenke til hver deltaker.",
    "collect.copyAll": "Kopier alle",
    "collect.copy": "Kopier",
    "collect.copied": "Kopiert",
    "collect.linkRef": "lenke {n}",
    "collect.doneOne": "Jeg har kopiert lenken",
    "collect.doneMany": "Jeg har kopiert lenkene",
    "collect.copiedOne": "Lenke kopiert.",
    "collect.copiedAll": "Lenkene kopiert.",
    "collect.copyManually": "Marker og kopier lenken selv.",
    "collect.leaveOne":
      "Lenken vises ikke igjen. Vil du gå videre uten å ha kopiert den?",
    "collect.leaveMany":
      "Lenkene vises ikke igjen. Vil du gå videre uten å ha kopiert dem?",

    "collect.closeButton": "Steng innsamlingen",
    "collect.closeTitle": "Stenge innsamlingen?",
    "collect.closing": "Stenger …",
    "collect.closeBody":
      "Dette kan ikke angres. Lenkene slutter å virke, og svarene grupperes.",
    "collect.closeNoKey":
      "Ingen KI-nøkkel er satt opp, så du grupperer for hånd i gjennomgangen.",

    "collect.fewerThan3": "færre enn 3",
    "collect.progressShared": "svar mottatt",
    "collect.progressOfOne": "av 1 svar mottatt",
    "collect.progressOf": "av {n} svar mottatt",
    "collect.capReached": "Spillet tar ikke imot flere svar.",
    "collect.countOnly": "Du ser bare antallet, aldri hvem som har svart.",
  },
  en: {
    "collect.questionsEmpty":
      "No questions yet. Write the first one, preferably about someone you all know, for example “What does Sam do when he oversleeps?”",
    "collect.saveFailed": "Couldn't save. Try again.",
    "collect.saved": "Saved",
    "collect.addQuestion": "Add question",
    "collect.questionsCount": "{n} of {max} questions",
    "collect.questionLabel": "Question {n}",
    "collect.questionRef": "question {n}",
    "collect.charCount": "{n} of {max} characters",
    "collect.errorPrefix": "Error:",
    "collect.moveUp": "Move up",
    "collect.moveDown": "Move down",
    "collect.delete": "Delete",
    "collect.questionLength": `The question must be 1–${QUESTION_TEXT_MAX} characters.`,

    "collect.sharedIntro":
      "Post a shared link in the group chat, and everyone answers through it.",
    "collect.personalIntro": "Send personal links to people one at a time.",
    "collect.countLabel": "Number of links",
    "collect.countRange": "Enter a number from 1 to {max}.",
    "collect.createShared": "Create a shared link",
    "collect.createLinks": "Create links",
    "collect.creatingShared": "Creating link …",
    "collect.creatingLinks": "Creating links …",
    "collect.linksUsed": "{issued} of {max} links used.",
    "collect.openTitle": "Start collecting answers?",
    "collect.openButton": "Start collecting",
    "collect.opening": "Starting …",
    "collect.savedQuestionsOne": "You've saved 1 question.",
    "collect.savedQuestionsOther": "You've saved {n} questions.",
    "collect.lockNoteShared":
      "The questions lock when you create the link, and you can't edit them afterwards.",
    "collect.lockNotePersonal":
      "The questions lock when you create the first links, and you can't edit them afterwards.",

    "collect.pasteLink": "Paste the link",
    "collect.revokeButton": "Revoke and replace",
    "collect.revokeTitle": "Revoke the link?",
    "collect.revoking": "Revoking …",
    "collect.revokeBody":
      "Any answers submitted through this link are deleted. You get one new link, shown only once.",

    "collect.copyNowOne": "Copy the link now",
    "collect.copyNowMany": "Copy the links now",
    "collect.onceNoteOne":
      "To keep answers anonymous, we don't store the link, so it can't be shown again.",
    "collect.onceNoteMany":
      "To keep answers anonymous, we don't store the links, so they can't be shown again.",
    "collect.shareShared":
      "Share the link only with the group. Anyone who has it can answer.",
    "collect.sharePersonal": "Send one link to each person.",
    "collect.copyAll": "Copy all",
    "collect.copy": "Copy",
    "collect.copied": "Copied",
    "collect.linkRef": "link {n}",
    "collect.doneOne": "I've copied the link",
    "collect.doneMany": "I've copied the links",
    "collect.copiedOne": "Link copied.",
    "collect.copiedAll": "Links copied.",
    "collect.copyManually": "Select and copy the link yourself.",
    "collect.leaveOne":
      "The link won't be shown again. Leave without copying it?",
    "collect.leaveMany":
      "The links won't be shown again. Leave without copying them?",

    "collect.closeButton": "Stop collecting",
    "collect.closeTitle": "Stop collecting answers?",
    "collect.closing": "Stopping …",
    "collect.closeBody":
      "This can't be undone. The links stop working, and the answers are grouped.",
    "collect.closeNoKey":
      "No AI key is set up, so you group the answers by hand in the review.",

    "collect.fewerThan3": "fewer than 3",
    "collect.progressShared": "responses received",
    "collect.progressOfOne": "of 1 response received",
    "collect.progressOf": "of {n} responses received",
    "collect.capReached": "This game isn't taking any more answers.",
    "collect.countOnly": "You only see the count, never who has answered.",
  },
});
