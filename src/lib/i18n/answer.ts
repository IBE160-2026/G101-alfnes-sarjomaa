import { dict } from "@/lib/i18n/dict";
import { ANSWER_TEXT_MAX, INVITE_LINKS_MAX } from "@/lib/limits";

// The Participant's side: the invite link pages and the answer form. The four zod texts at
// the end (answerMissing, answerTooLong, linkCount, linkNotActive) are thrown by schemas in
// src/lib, so their limits are written into the text, not as {placeholders} (see common.ts).
export const answer = dict({
  nb: {
    "answer.loading": "Henter spørsmålene …",
    "answer.closedTitle": "Innsamlingen er stengt",
    "answer.closedBody":
      "Verten har stengt innsamlingen, så svar kan ikke lenger sendes inn eller endres.",
    "answer.unknownTitle": "Vi finner ikke lenken",
    "answer.unknownBody":
      "Den kan være skrevet feil eller ikke lenger gyldig. Be den som sendte deg den om en ny.",

    "answer.notice":
      "Ingen kan se hvem som skrev hvilket svar, heller ikke verten. Verten leser likevel alle svarene slik de er skrevet, og svarene kan bli sendt til en ekstern KI-tjeneste for gruppering.",
    "answer.returning":
      "Du har allerede sendt inn. Endringer lagres først når du trykker «Lagre endringer».",
    "answer.draftNotice": "Du har endringer som ikke er sendt inn.",
    "answer.discardDraft": "Forkast endringene",
    "answer.instruction":
      "Gi 1–5 svar per spørsmål. Skriv det første du kommer på i Svar 1.",
    "answer.questionOf": "Spørsmål {n} av {total}:",
    "answer.errorPrefix": "Feil:",
    "answer.answerFirst": "Svar 1",
    "answer.answerOptional": "Svar {n} (valgfritt)",
    "answer.removeAria": "Fjern svar {n}",
    "answer.remove": "Fjern",
    "answer.addAnswer": "Legg til svar",
    "answer.charsOf": "{max} av {max} tegn",
    "answer.progress": "{answered} av {total} spørsmål har svar",
    "answer.sending": "Sender …",
    "answer.saveChanges": "Lagre endringer",
    "answer.submit": "Send inn svar",
    "answer.draftHelper":
      "Utkastet lagres bare på denne enheten. Svarene du sender, kan du bare se og endre herfra.",

    "answer.missing": "{n} spørsmål mangler svar",
    "answer.questionJump": "Spørsmål {n}: {text}",
    "answer.submitFailed":
      "Fikk ikke sendt svarene. Sjekk nettet og prøv igjen. Utkastet ditt ligger fortsatt på denne enheten.",
    "answer.closedBeforeSave":
      "Innsamlingen ble stengt før svarene dine kom fram, så de ble ikke lagret.",
    "answer.savedHeading": "Svarene dine er lagret.",
    "answer.savedBody":
      "Du kan endre dem på denne enheten og i denne nettleseren helt til verten stenger innsamlingen.",
    "answer.viewOrChange": "Se eller endre svarene",

    "answer.answerMissing": "Skriv minst ett svar.",
    "answer.answerTooLong": `Svaret kan ha maks ${ANSWER_TEXT_MAX} tegn.`,
    "answer.linkCount": `Skriv et tall fra 1 til ${INVITE_LINKS_MAX}.`,
    "answer.linkNotActive":
      "Denne lenken er ikke en aktiv lenke i dette spillet.",
  },
  en: {
    "answer.loading": "Loading the questions …",
    "answer.closedTitle": "Answers are closed",
    "answer.closedBody":
      "The host has stopped collecting answers, so nothing can be submitted or changed any more.",
    "answer.unknownTitle": "We can't find the link",
    "answer.unknownBody":
      "It may have been mistyped, or it may no longer be valid. Ask whoever sent it to you for a new one.",

    "answer.notice":
      "Nobody can see who wrote which answer, not even the host. The host still reads all the answers as they were written, and the answers may be sent to an external AI service for grouping.",
    "answer.returning":
      "You've already submitted. Changes are saved only when you press “Save changes”.",
    "answer.draftNotice": "You have changes that haven't been submitted.",
    "answer.discardDraft": "Discard changes",
    "answer.instruction":
      "Give 1–5 answers per question. Put the first thing that comes to mind in Answer\u00a01.",
    "answer.questionOf": "Question {n} of {total}:",
    "answer.errorPrefix": "Error:",
    "answer.answerFirst": "Answer 1",
    "answer.answerOptional": "Answer {n} (optional)",
    "answer.removeAria": "Remove answer {n}",
    "answer.remove": "Remove",
    "answer.addAnswer": "Add answer",
    "answer.charsOf": "{max} of {max} characters",
    "answer.progress": "Questions answered: {answered} of {total}",
    "answer.sending": "Sending …",
    "answer.saveChanges": "Save changes",
    "answer.submit": "Submit answers",
    "answer.draftHelper":
      "Your draft stays on this device. After you submit, you can view or change your answers from this device only.",

    "answer.missing": "Questions missing an answer: {n}",
    "answer.questionJump": "Question {n}: {text}",
    "answer.submitFailed":
      "Couldn't send your answers. Check your connection and try again. Your draft is still on this device.",
    "answer.closedBeforeSave":
      "The host stopped collecting answers before yours came through, so they weren't saved.",
    "answer.savedHeading": "Your answers are saved.",
    "answer.savedBody":
      "You can change them on this device, in this browser, until the host stops collecting answers.",
    "answer.viewOrChange": "View or change your answers",

    "answer.answerMissing": "Write at least one answer.",
    "answer.answerTooLong": `Answers can be at most ${ANSWER_TEXT_MAX} characters.`,
    "answer.linkCount": `Enter a number from 1 to ${INVITE_LINKS_MAX}.`,
    "answer.linkNotActive": "This link isn't active in this game.",
  },
});
