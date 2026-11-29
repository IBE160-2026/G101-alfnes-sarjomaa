import { dict } from "@/lib/i18n/dict";
import { INVITE_LINKS_MAX, QUESTIONS_MAX, SUBMISSIONS_MIN } from "@/lib/limits";

// Limits are written into the error texts here, not as {placeholders}, so a service's
// Norwegian message is a dictionary value the action boundary can look up (localize).
const TOO_FEW_NB = `Du trenger minst ${SUBMISSIONS_MIN} innsendte svar før du kan stenge. Det beskytter anonymiteten.`;
const TOO_FEW_EN = `You need at least ${SUBMISSIONS_MIN} submitted answer sets before you can close. That protects everyone's anonymity.`;

export const common = dict({
  nb: {
    "common.skipToContent": "Hopp til innhold",
    "common.mainMenu": "Hovedmeny",
    "common.myGames": "Mine spill",
    "common.logOut": "Logg ut",
    "common.demoLabel": "Demomodus:",
    "common.demoNotice":
      "alt innhold er oppdiktet, og dommeren bruker lagrede avgjørelser.",
    "common.notFoundTitle": "Siden finnes ikke",
    "common.notFoundHeading": "Siden finnes ikke.",
    "common.toFrontPage": "Til forsiden",
    "common.serverErrorTitle": "Noe gikk galt",
    "common.retry": "Prøv igjen",
    "common.network": "Fikk ikke kontakt. Sjekk nettet og prøv igjen.",
    "common.loading": "Laster …",

    "error.INVALID_INPUT": "Sjekk feltene som er merket, og prøv igjen.",
    "error.INVALID_CREDENTIALS": "Feil e-post eller passord.",
    "error.EMAIL_TAKEN": "Det finnes allerede en konto med denne e-posten.",
    "error.REGISTRATION_CODE_WRONG": "Registreringskoden stemmer ikke.",
    "error.NOT_FOUND": "Vi finner ikke dette spillet.",
    "error.WRONG_STATE":
      "Spillet er i en annen fase nå. Last inn siden på nytt.",
    "error.QUESTION_CAP_REACHED": `Du har nådd maks ${QUESTIONS_MAX} spørsmål.`,
    "error.QUESTIONS_REQUIRED": "Skriv minst ett spørsmål først.",
    "error.LINK_CAP_REACHED": `Spillet har nådd maks ${INVITE_LINKS_MAX} lenker.`,
    "error.LINK_UNKNOWN": "Vi finner ikke denne lenken.",
    "error.ANSWER_SET_CAP_REACHED":
      "Spillet tar ikke imot flere svar. Si fra til den som delte lenken.",
    "error.COLLECTION_CLOSED": "Innsamlingen er stengt.",
    "error.TOO_FEW_ANSWER_SETS": `${TOO_FEW_NB} Lag flere lenker, vent litt, eller slett spillet.`,
    "error.TOO_FEW_ANSWER_SETS_SHARED": `${TOO_FEW_NB} Del lenken med flere, vent litt, eller slett spillet.`,
    "error.NO_GROUPS_ON_BOARD":
      "Minst én gruppe må være på brettet før du kan markere spørsmålet.",
    "error.QUESTIONS_UNREVIEWED": "Gjennomgå alle spørsmålene først.",
    "error.WRONG_QUESTION": "Spillet er på et annet spørsmål nå.",
    "error.ALREADY_REVEALED": "Den plassen er allerede avslørt.",
    "error.NOTHING_TO_UNDO": "Det er ingenting å angre.",
    "error.INTERNAL": "Noe gikk galt hos oss. Prøv igjen om litt.",
  },
  en: {
    "common.skipToContent": "Skip to content",
    "common.mainMenu": "Main menu",
    "common.myGames": "My games",
    "common.logOut": "Log out",
    "common.demoLabel": "Demo mode:",
    "common.demoNotice":
      "all content is made up, and the judge uses stored rulings.",
    "common.notFoundTitle": "Page not found",
    "common.notFoundHeading": "This page doesn't exist.",
    "common.toFrontPage": "Go to the front page",
    "common.serverErrorTitle": "Something went wrong",
    "common.retry": "Try again",
    "common.network": "Couldn't connect. Check your connection and try again.",
    "common.loading": "Loading …",

    "error.INVALID_INPUT": "Check the marked fields and try again.",
    "error.INVALID_CREDENTIALS": "Wrong email or password.",
    "error.EMAIL_TAKEN": "There is already an account with this email.",
    "error.REGISTRATION_CODE_WRONG": "The registration code is wrong.",
    "error.NOT_FOUND": "We can't find this game.",
    "error.WRONG_STATE":
      "The game has moved on to another stage. Reload the page.",
    "error.QUESTION_CAP_REACHED": `You've reached the maximum of ${QUESTIONS_MAX} questions.`,
    "error.QUESTIONS_REQUIRED": "Write at least one question first.",
    "error.LINK_CAP_REACHED": `This game has reached the maximum of ${INVITE_LINKS_MAX} links.`,
    "error.LINK_UNKNOWN": "We can't find this link.",
    "error.ANSWER_SET_CAP_REACHED":
      "This game isn't taking any more answers. Let the person who shared the link know.",
    "error.COLLECTION_CLOSED": "Answers are closed.",
    "error.TOO_FEW_ANSWER_SETS": `${TOO_FEW_EN} Make more links, wait a little, or delete the game.`,
    "error.TOO_FEW_ANSWER_SETS_SHARED": `${TOO_FEW_EN} Share the link with more people, wait a little, or delete the game.`,
    "error.NO_GROUPS_ON_BOARD":
      "At least one group must be on the board before you can mark the question.",
    "error.QUESTIONS_UNREVIEWED": "Review all the questions first.",
    "error.WRONG_QUESTION": "The game is on another question now.",
    "error.ALREADY_REVEALED": "That slot is already revealed.",
    "error.NOTHING_TO_UNDO": "There's nothing to undo.",
    "error.INTERNAL": "Something went wrong on our end. Try again shortly.",
  },
});
