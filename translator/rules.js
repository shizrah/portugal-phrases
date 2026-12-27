// Text clean-up around the translation model. No browser features here, so tests/rules.test.js can run it in Node.
//
// The model was trained on both kinds of Portuguese. It mostly writes European Portuguese,
// but sometimes slips into Brazilian words and grammar, which toEuropean() corrects.
(root => {
"use strict";

/* ---------- before translating: speech arrives without punctuation, and the model needs it ---------- */
const ASKS = {
  en: /^(?:(?:excuse me|sorry|hello|hi|please|and|so)[, ]+)*(?:where|what|when|who|whose|why|how|which|is|are|am|do|does|did|can|could|would|will|shall|should|may|has|was|were|have you|have we)(?:'s|'re)?\s(?!not\b)/i,
  pt: /^(?:(?:olá|desculpe|e|então|mas)[, ]+)*(?:onde|quando|quant[oa]s?|quem|qual|quais|como|porquê|porque é que|o que|que horas|a que horas|de onde|para onde|quer|querem|deseja|desejam|posso)\s/i
};
function punctuate(text, from) {
  text = text.trim().replace(/\s+/g, " ");
  if (!text) return "";
  text = text[0].toUpperCase() + text.slice(1);
  if (from === "en") text = text.replace(/^(excuse me|sorry|hello|hi)(?= \S+ )/i, "$1,").replace(/\bi\b(?=['’ ])/g, "I");
  // "my door is broken can you fix it" is two sentences
  if (from === "en" && !/[.?!]/.test(text) && !ASKS.en.test(text)) text = text.replace(/(\S{2,}),? (?=(?:can|could|would) you )/i, "$1. ")
    .replace(/\. [a-z]/, m => m.toUpperCase());
  return /[.?!…]$/.test(text) ? text : text + (ASKS[from].test(text.split(". ").pop() + " ") ? "?" : ".");
}

// English words the model is known to get wrong, and Portuguese expressions it takes too literally.
const BEFORE = {
  en: [
    [/\bcheck(?=,? please\b)/gi, "bill"],
    [/\b((?:bring|get|have|give|pay|want|need|see|ask for)(?: (?:me|us))?(?: (?:the|our|my))) check\b(?!-| in| out)/gi, "$1 bill"],
    [/\bpastr(y|ies)\b/gi, (_, end) => end === "y" ? "cake" : "cakes"],
    [/\bdraft beer/gi, "beer"],
    [/\bturn (the music|the volume|the sound|it|that) down\b/gi, "lower $1"],
    [/\btake ((?:credit |debit )?cards?)\b/gi, "accept $1"],
    [/\bI(?:'|’)?ll have (the|an?|two|three)\b/gi, "I would like $1"],
    [/\b(?:ATM|cash machine|cashpoint)\b/gi, "ATM"]
  ],
  pt: [
    [/\bcomboy(s?)\b/gi, "comboio$1"], [/\bmultibano\b/gi, "multibanco"], // the app's own speech recognition slips
    [/\bse faz favor\b/gi, "por favor"],
    [/\bao fundo à (direita|esquerda)/gi, "no fim do corredor à $1"],
    [/\bao fundo d(a|o)\b/gi, "no fim d$1"],
    [/\bao pé d/gi, "perto d"],
    [/\bcomer cá\b/gi, "comer aqui"],
    [/\bcom (?:número de )?contribuinte\b/gi, "com número fiscal"],
    [/\bfactura/gi, "fatura"],
    [/\bnão faz mal\b/gi, "não há problema"],
    [/\bnão dá\b(?=[.!?]|$)/gi, "não é possível"],
    [/\b(o|do|no|ao|um) el[ée]c?trico\b/gi, "$1 bonde"],
    [/\bbocadinho\b/gi, "momento"]
  ]
};
const prepare = (text, from) => BEFORE[from].reduce((t, [find, put]) => t.replace(find, put), punctuate(text, from));

/* ---------- after translating: Brazilian to European ---------- */
// \b doesn't know accented letters, so words are matched with these instead.
const L = "(?<![\\p{L}-])", R = "(?![\\p{L}])";
const word = source => new RegExp(L + "(?:" + source + ")" + R, "giu");
const like = (model, text) => model[0] !== model[0].toLowerCase() ? text[0].toUpperCase() + text.slice(1) : text;

// Same gender in both, so only the word changes. Words that also exist in Portugal, such as "legal", are left alone.
const WORDS = {
  "ônibus": "autocarro", "trem": "comboio", "trens": "comboios", "suco": "sumo", "sucos": "sumos",
  "sorvete": "gelado", "sorvetes": "gelados", "celular": "telemóvel", "celulares": "telemóveis",
  "café da manhã": "pequeno-almoço", "bonde": "elétrico", "bondes": "elétricos", "xícara": "chávena", "xícaras": "chávenas",
  "abacaxi": "ananás", "esporte": "desporto", "esportes": "desportos", "aluguel": "aluguer", "terno": "fato",
  "garçom": "empregado de mesa", "garçonete": "empregada de mesa", "aeromoça": "hospedeira", "açougue": "talho",
  "carteira de motorista": "carta de condução", "delegacia": "esquadra", "equipe": "equipa", "registro": "registo",
  "contato": "contacto", "contatos": "contactos", "de fato": "de facto", "caixa eletrônico": "multibanco",
  "caixa eletrónico": "multibanco", "caixa automático": "multibanco", "caixas eletrônicos": "multibancos", "atm": "multibanco",
  "bebê": "bebé", "bebês": "bebés", "metrô": "metro", "pedestre": "peão", "pedestres": "peões", "planejar": "planear",
  "eléctrico": "elétrico", "eléctricos": "elétricos", "de draft": "de pressão",
  "maiô": "fato de banho", "secretária eletrônica": "atendedor de chamadas", "usuário": "utilizador", "senha do wifi": "palavra-passe do wi-fi", "senha do wi-fi": "palavra-passe do wi-fi",
  "número de imposto": "número de contribuinte", "número fiscal": "número de contribuinte", "vovó": "avó", "vovô": "avô"
};
const wordsRe = word(Object.keys(WORDS).sort((a, b) => b.length - a.length).join("|"));

// Gender changes too, so the little word in front has to follow. [Brazilian, European]
const PAIR = { o: "a", os: "as", um: "uma", do: "da", dos: "das", no: "na", nos: "nas", ao: "à", aos: "às", pelo: "pela", num: "numa", dum: "duma",
  este: "esta", esse: "essa", aquele: "aquela", neste: "nesta", nesse: "nessa", deste: "desta", desse: "dessa", outro: "outra", meu: "minha", seu: "sua", nosso: "nossa" };
const BACK = Object.fromEntries(Object.entries(PAIR).map(([m, f]) => [f, m]));
// An adjective that has to agree: "a tela está quebrada" -> "o ecrã está quebrado"
const ADJECTIVE = "((?: não)? (?:está|estava|é|era|foi) (?!perto|agora|fora|cerca|quando|como)| (?:mais )?(?=(?:próxim|públic|privad|limp|suj|pequen)[oa]))?(?:(?<=\\s)(\\p{L}+)([oa])(?!\\p{L}))?";
const SWITCH = [
  ["banheiros", "casas de banho", PAIR], ["banheiro", "casa de banho", PAIR], ["ponto de autocarro", "paragem de autocarro", PAIR],
  ["cardápio", "ementa", PAIR], ["projeto de lei", "conta", PAIR], ["passagem(?= de (?:comboio|autocarro|avião|ida|barco))", "bilhete", BACK], ["passagens(?= de (?:comboio|autocarro|avião|ida|barco))", "bilhetes", BACK], ["geladeira", "frigorífico", BACK], ["tela", "ecrã", BACK], ["balsa", "ferry", BACK]
].map(([from, to, map]) => [new RegExp(`${L}((?:(?:${Object.keys(map).join("|")}) ){0,2})${from}${R}${ADJECTIVE}`, "giu"), to, map]);

const VERB_END = { ando: "ar", endo: "er", indo: "ir" };
const infinitive = g => ({ vindo: "vir", pondo: "pôr" })[g] ?? g.slice(0, -4) + VERB_END[g.slice(-4)];
const NOT_GERUND = "(?!(?:quando|lindo|tremendo|horrendo|estupendo|infindo|brando|bem-vindo)(?!\\p{L}))";
const GERUND = `${NOT_GERUND}(\\p{L}*(?:[aei]ndo))`;
const TO_BE = "est(?:ou|ás|á|amos|ão|ava|avas|ávamos|avam|ive|eve|ar)|continu(?:o|a|as|amos|am)|fic(?:o|a|amos|am|ou|ar)|and(?:o|a|amos|am)";
const PRONOUN = "me|te|nos|lhe|lhes|se";
const CAN = "pod(?:e|es|em|emos|ia|iam|eria|eriam)|posso|quer|queres|querem|quero|queremos|vai|vais|vou|vamos|vão|consegue|consegues|consigo";

function toEuropean(text) {
  text = text
    .replace(wordsRe, m => like(m, WORDS[m.toLowerCase()]))
    // econômico -> económico, tênis -> ténis, but estômago and fêmea are the same in Portugal
    .replace(/(?<!est)ô(?=[mn][iaeo])/g, "ó").replace(/(?<!f)ê(?=[mn][iaeo])/g, "é").replace(/Ô(?=[mn][iaeo])/g, "Ó");
  for (const [find, to, map] of SWITCH) text = text.replace(find, (all, before, link = "", stem = "", end = "") => {
    const swapped = before.trim().split(" ").filter(Boolean).map(w => like(w, map[w.toLowerCase()]));
    const noun = swapped.length ? swapped.join(" ") + " " + to : like(all, to);
    return noun + link + stem + (link && end ? (map === PAIR ? "a" : "o") : end);
  });
  return text
    // está funcionando -> está a funcionar, está me ouvindo -> está a ouvir-me
    .replace(word(`(${TO_BE})((?: (?:não|já|ainda|sempre|também|só))?) (?:(${PRONOUN}) )?${GERUND}`),
      (_, be, adverb, pronoun, verb) => `${be}${adverb} a ${infinitive(verb)}${pronoun ? "-" + pronoun : ""}`)
    // para você -> para si
    .replace(word("com você"), "consigo").replace(word("(para|por|de|a|sem|sobre) você"), "$1 si")
    // Você fala inglês? -> Fala inglês?
    .replace(/(?<!\p{L})você (?!(?:e|ou|também)(?!\p{L})|mesm|próp)(?=\p{L})/giu, "")
    // pode me dizer -> pode dizer-me
    .replace(word(`(${CAN}) (${PRONOUN}) (\\p{L}+[aei]r)`), "$1 $3-$2")
    // Me ajude -> Ajude-me
    .replace(/(^|[.!?] |, )(Me|me|Te|te) (\p{L}+)(?!\p{L})/gu, (all, start, pronoun, verb) =>
      /(?:rei|ria|rá)$/.test(verb) ? all : start + like(pronoun, verb) + "-" + pronoun.toLowerCase())
    .replace(/(^|[.!?] )(\p{Ll})/gu, (_, start, letter) => start + letter.toUpperCase());
}

/* ---------- phrases already in the course ---------- */
const key = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// "tu" forms, which are too familiar for strangers.
const TU = word("tu|te|ti|contigo|teus?|tuas?|queres|podes|consegues|estás|tens|vais|sabes|gostas|gostaste|\\p{L}+-te");
const informal = text => text.search(TU) >= 0;

root.Rules = { prepare, toEuropean, informal, key };
if (typeof module === "object") module.exports = root.Rules;
})(typeof self === "object" ? self : globalThis);
