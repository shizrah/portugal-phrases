// Run with: node --test
const test = require("node:test"), assert = require("node:assert");
const { prepare, toEuropean, informal, key } = require("../translator/rules.js");
const each = (fn, rows) => rows.forEach(([a, b]) => assert.equal(fn(a), b));

test("adds the punctuation speech recognition leaves out", () => {
  each(t => prepare(t, "en"), [
    ["where is the station", "Where is the station?"], ["excuse me can you help me", "Excuse me, can you help me?"], ["sorry", "Sorry."],
    ["i am lost", "I am lost."], ["do not touch", "Do not touch."], ["What's that", "What's that?"], ["Hello!", "Hello!"], ["  ", ""]]);
  each(t => prepare(t, "pt"), [["onde é a estação", "Onde é a estação?"], ["tem de esperar", "Tem de esperar."]]);
});
test("rewords what the model gets wrong", () => {
  each(t => prepare(t, "en"), [["can we have the check please", "Can we have the bill please?"], ["could you bring us the check", "Could you bring us the bill?"],
    ["I want to check in", "I want to check in."], ["can you check the room", "Can you check the room?"],
    ["the lock is broken can you fix it", "The lock is broken. Can you fix it?"], ["what can you recommend", "What can you recommend?"],
    ["can you turn the music down", "Can you lower the music?"]]);
});
test("replaces Brazilian words", () => each(toEuropean, [
  ["Qual ônibus vai para a praia?", "Qual autocarro vai para a praia?"], ["Onde é o banheiro?", "Onde é a casa de banho?"],
  ["Vou ao banheiro no trem.", "Vou à casa de banho no comboio."], ["Banheiro", "Casa de banho"],
  ["A tela está quebrada.", "O ecrã está quebrado."], ["O banheiro está sujo.", "A casa de banho está suja."],
  ["O banheiro é perto?", "A casa de banho é perto?"], ["Onde fica o banheiro mais próximo?", "Onde fica a casa de banho mais próxima?"],
  ["Onde fica o ponto de ônibus?", "Onde fica a paragem de autocarro?"], ["Onde está o caixa eletrônico?", "Onde está o multibanco?"],
  ["É muito econômico, Antônio.", "É muito económico, António."], ["O estômago dói.", "O estômago dói."],
  ["Quero comprar uma passagem de comboio para o Porto.", "Quero comprar um bilhete de comboio para o Porto."], ["Há um erro no projeto de lei.", "Há um erro na conta."], ["Preciso de um fato de banho.", "Preciso de um fato de banho."]]));
test("replaces Brazilian grammar", () => each(toEuropean, [
  ["O chuveiro não está funcionando.", "O chuveiro não está a funcionar."], ["Está me ouvindo?", "Está a ouvir-me?"],
  ["Você fala inglês?", "Fala inglês?"], ["Você pode me dizer?", "Pode dizer-me?"], ["Isto é para você.", "Isto é para si."],
  ["Você e a sua mulher", "Você e a sua mulher"], ["Vocês são simpáticos.", "Vocês são simpáticos."],
  ["Me ajude, por favor.", "Ajude-me, por favor."], ["O dia está lindo.", "O dia está lindo."], ["Está quando?", "Está quando?"]]));
test("leaves European Portuguese alone", () => {
  for (const t of ["Estou à procura de uma farmácia.", "O pequeno-almoço está incluído?", "Queres vir connosco?", "Pode trazer-nos a conta?", "Se faz favor, meta aqui."])
    assert.equal(toEuropean(t), t);
});
test("matches phrases whatever the accents and punctuation", () => assert.equal(key("Olá, tudo bem?"), key("ola tudo bem")));
test("spots informal wording", () => {
  for (const t of ["Queres vir connosco?", "Eu amo-te.", "Isto é para ti."]) assert.ok(informal(t), t);
  for (const t of ["Quer vir connosco?", "Pode ajudar-me?", "Tem uma mesa?", "O tio está aqui."]) assert.ok(!informal(t), t);
});
