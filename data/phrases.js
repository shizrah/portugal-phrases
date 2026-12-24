// All course content. Edit this file to add or change phrases, then run tools/make_audio.py.
//
//   id    also the audio file name: audio/<id>.mp3
//   pt    European Portuguese. {o|a} marks the ending that depends on who is speaking.
//   say   rough English-style respelling. CAPS = stressed. {..|..} works here too.
//   en    English meaning
//   note  optional tip
//   hear  true when it's something people will say to you
//
// A section without a day number is optional and isn't counted towards the 3-day course.
//
// Loaded by the page and by the service worker, so it must stay plain JavaScript.
self.COURSE = [
  {
    day: 1, title: "Be polite and get by", lessons: [
      { id: "hello", title: "Say hello", phrases: [
        { id: "ola", pt: "Olá", say: "oh-LAH", en: "Hello" },
        { id: "bom-dia", pt: "Bom dia", say: "bong DEE-uh", en: "Good morning", note: "Use it until lunchtime. Greet staff when you walk into a shop or café." },
        { id: "boa-tarde", pt: "Boa tarde", say: "BOH-uh TARD", en: "Good afternoon", note: "From lunch until it gets dark. The final e almost disappears." },
        { id: "boa-noite", pt: "Boa noite", say: "BOH-uh NOYT", en: "Good evening, or good night", note: "Works for both arriving and leaving after dark." },
        { id: "tudo-bem", pt: "Tudo bem?", say: "TOO-doo BAYNG", en: "How's it going?", note: "Casual. You can answer with the same words: Tudo bem." },
        { id: "muito-prazer", pt: "Muito prazer", say: "MWEEN-too pruh-ZEHR", en: "Nice to meet you" },
        { id: "ate-logo", pt: "Até logo", say: "uh-TEH LAW-goo", en: "See you later", note: "Fine as a friendly goodbye, even to people you won't see again." },
        { id: "adeus", pt: "Adeus", say: "uh-DEH-oosh", en: "Goodbye" }
      ] },
      { id: "polite", title: "Be polite", phrases: [
        { id: "obrigado", pt: "Obrigad{o|a}", say: "oh-bree-GAH-d{oo|uh}", en: "Thank you", note: "Men traditionally say obrigado and women obrigada. You can switch which one you practise on the Learn screen." },
        { id: "se-faz-favor", pt: "Se faz favor", say: "s' fahsh fuh-VOR", en: "Please", note: "Very common in Portugal, and also a good way to get a waiter's attention. Por favor works too." },
        { id: "de-nada", pt: "De nada", say: "d' NAH-duh", en: "You're welcome" },
        { id: "desculpe", pt: "Desculpe", say: "d'sh-KOOLP", en: "Sorry, or excuse me", note: "Use it to apologise or to start a question to a stranger." },
        { id: "com-licenca", pt: "Com licença", say: "kong lee-SEN-suh", en: "Excuse me, may I get past?" },
        { id: "sim", pt: "Sim", say: "SEENG", en: "Yes" },
        { id: "nao", pt: "Não", say: "NOWNG", en: "No", note: "Rhymes with \"now\", said partly through the nose." },
        { id: "nao-obrigado", pt: "Não, obrigad{o|a}", say: "nowng, oh-bree-GAH-d{oo|uh}", en: "No, thank you" }
      ] },
      { id: "stuck", title: "When you're stuck", phrases: [
        { id: "fala-ingles", pt: "Fala inglês?", say: "FAH-luh eeng-GLESH", en: "Do you speak English?" },
        { id: "nao-falo", pt: "Não falo português", say: "nowng FAH-loo poor-too-GESH", en: "I don't speak Portuguese" },
        { id: "um-pouco", pt: "Falo só um pouco", say: "FAH-loo SAW oong POH-koo", en: "I only speak a little" },
        { id: "nao-percebo", pt: "Não percebo", say: "nowng p'r-SEH-boo", en: "I don't understand", note: "Não entendo works too. If you just missed what someone said, say Não percebi (p'r-s'-BEE)." },
        { id: "pode-repetir", pt: "Pode repetir?", say: "PAWD r'-p'-TEER", en: "Can you say that again?" },
        { id: "mais-devagar", pt: "Mais devagar, por favor", say: "mysh d'-vuh-GAR, poor fuh-VOR", en: "More slowly, please" },
        { id: "como-se-diz", pt: "Como se diz isto?", say: "KOH-moo s' deez EESH-too", en: "How do you say this?", note: "Point at the thing while you ask." },
        { id: "casa-de-banho", pt: "Onde fica a casa de banho?", say: "ongd FEE-kuh uh KAH-zuh d' BUH-nyoo", en: "Where is the bathroom?", note: "Don't use the Brazilian word banheiro. In Portugal that's a lifeguard." }
      ] }
    ]
  },
  {
    day: 2, title: "Eat, drink and pay", lessons: [
      { id: "cafe", title: "At the café", phrases: [
        { id: "queria-cafe", pt: "Queria um café, se faz favor", say: "k'-REE-uh oong kuh-FEH, s' fahsh fuh-VOR", en: "I'd like a coffee, please", note: "Queria is the polite way to order anything. Um café is an espresso." },
        { id: "galao", pt: "Um galão", say: "oong guh-LOWNG", en: "A milky coffee in a tall glass" },
        { id: "pastel-de-nata", pt: "Um pastel de nata", say: "oong push-TEL d' NAH-tuh", en: "A custard tart" },
        { id: "agua", pt: "Uma água sem gás", say: "OO-muh AH-gwuh sayng GAHSH", en: "A still water", note: "Com gás means sparkling." },
        { id: "imperial", pt: "Uma imperial", say: "OO-muh eeng-p'-ree-AHL", en: "A small draught beer", note: "That's the word in Lisbon. In Porto, ask for um fino." },
        { id: "vinho-tinto", pt: "Um copo de vinho tinto", say: "oong KAW-poo d' VEE-nyoo TEENG-too", en: "A glass of red wine", note: "White wine is vinho branco." },
        { id: "para-levar", pt: "Para levar", say: "PUH-ruh l'-VAR", en: "To take away" },
        { id: "mais-alguma-coisa", pt: "Mais alguma coisa?", say: "myz al-GOO-muh KOY-zuh", en: "Anything else?", note: "To say that's all, answer: É tudo (eh TOO-doo).", hear: true }
      ] },
      { id: "restaurant", title: "At the restaurant", phrases: [
        { id: "mesa-para-dois", pt: "Uma mesa para dois, se faz favor", say: "OO-muh MEH-zuh PUH-ruh DOYSH, s' fahsh fuh-VOR", en: "A table for two, please" },
        { id: "ementa", pt: "A ementa, se faz favor", say: "uh ee-MEN-tuh, s' fahsh fuh-VOR", en: "The menu, please" },
        { id: "prato-do-dia", pt: "Qual é o prato do dia?", say: "kwal EH oo PRAH-too doo DEE-uh", en: "What's the dish of the day?", note: "Often the best value at lunch." },
        { id: "o-que-recomenda", pt: "O que recomenda?", say: "oo k' r'-koo-MEN-duh", en: "What do you recommend?" },
        { id: "nao-como-carne", pt: "Não como carne", say: "nowng KOH-moo KARN", en: "I don't eat meat", note: "Swap carne for peixe (fish) or marisco (shellfish)." },
        { id: "alergico", pt: "Sou alérgic{o|a} a amendoins", say: "soh uh-LEHR-zhee-k{oo|uh} uh uh-men-doo-EENGSH", en: "I'm allergic to peanuts", note: "Swap in marisco (shellfish), leite (milk) or frutos secos (nuts). Labels also say frutos de casca rija for tree nuts. For a serious allergy, also show it in writing." },
        { id: "nao-pedi-isto", pt: "Não pedi isto", say: "nowng p'-DEE EESH-too", en: "I didn't order this", note: "Bread, olives and cheese that arrive unasked are usually charged if you touch them. It's normal to send them back." },
        { id: "delicioso", pt: "Estava delicioso", say: "SHTAH-vuh d'-lee-see-OH-zoo", en: "It was delicious" }
      ] },
      { id: "paying", title: "Shop and pay", phrases: [
        { id: "a-conta", pt: "A conta, se faz favor", say: "uh KONG-tuh, s' fahsh fuh-VOR", en: "The bill, please", note: "It usually won't come until you ask." },
        { id: "quanto-custa", pt: "Quanto custa?", say: "KWANG-too KOOSH-tuh", en: "How much is it?" },
        { id: "pagar-cartao", pt: "Posso pagar com cartão?", say: "PAW-soo puh-GAR kong kur-TOWNG", en: "Can I pay by card?", note: "Carry some cash. Some small places only take cash or Portuguese bank cards." },
        { id: "dinheiro-ou-cartao", pt: "Dinheiro ou cartão?", say: "dee-NYAY-roo oh kur-TOWNG", en: "Cash or card?", hear: true },
        { id: "contribuinte", pt: "Quer contribuinte na fatura?", say: "kehr kong-tree-BWEENGT nuh fah-TOO-ruh", en: "Do you want your tax number on the receipt?", note: "You'll hear this at many tills. Visitors can just say: Não, obrigad{o|a}.", hear: true },
        { id: "multibanco", pt: "Onde há um multibanco?", say: "ongd AH oong mool-tee-BANG-koo", en: "Where is there a cash machine?" },
        { id: "recibo", pt: "Um recibo, se faz favor", say: "oong r'-SEE-boo, s' fahsh fuh-VOR", en: "A receipt, please" },
        { id: "so-a-ver", pt: "Estou só a ver, obrigad{o|a}", say: "shtoh SAW uh VEHR, oh-bree-GAH-d{oo|uh}", en: "I'm just looking, thanks" }
      ] },
      { id: "numbers", title: "Numbers and prices", phrases: [
        { id: "num-1-3", pt: "Um, dois, três", say: "oong, doysh, tresh", en: "1, 2, 3", note: "With feminine words, 1 and 2 become uma and duas: duas cervejas." },
        { id: "num-4-6", pt: "Quatro, cinco, seis", say: "KWAH-troo, SEENG-koo, saysh", en: "4, 5, 6" },
        { id: "num-7-10", pt: "Sete, oito, nove, dez", say: "set, OY-too, nawv, desh", en: "7, 8, 9, 10" },
        { id: "num-20-40", pt: "Vinte, trinta, quarenta", say: "veengt, TREENG-tuh, kwuh-REN-tuh", en: "20, 30, 40" },
        { id: "num-50-1000", pt: "Cinquenta, cem, mil", say: "seeng-KWEN-tuh, sayng, meel", en: "50, 100, 1000" },
        { id: "preco", pt: "Cinco euros e vinte", say: "SEENG-koo EH-oo-rooz ee VEENGT", en: "€5.20", note: "Prices are said as euros, then e (and), then cents.", hear: true }
      ] }
    ]
  },
  {
    day: 3, title: "Get around and get help", lessons: [
      { id: "transport", title: "Get around", phrases: [
        { id: "onde-fica-estacao", pt: "Onde fica a estação?", say: "ongd FEE-kuh uh shtuh-SOWNG", en: "Where is the station?", note: "Onde fica works for any place: a praia (beach), o hotel, o metro." },
        { id: "para-aeroporto", pt: "Para o aeroporto, se faz favor", say: "PUH-ruh oo uh-eh-raw-POR-too, s' fahsh fuh-VOR", en: "To the airport, please", note: "All a taxi driver needs. Swap in any destination." },
        { id: "bilhete", pt: "Um bilhete para o Porto, se faz favor", say: "oong bee-LYET PUH-ruh oo POR-too, s' fahsh fuh-VOR", en: "A ticket to Porto, please", note: "For Lisbon, say para Lisboa. A return ticket is de ida e volta." },
        { id: "que-horas-comboio", pt: "A que horas parte o comboio?", say: "uh kee AW-rush PART oo kong-BOY-oo", en: "What time does the train leave?", note: "Train is comboio in Portugal, not the Brazilian trem." },
        { id: "autocarro-centro", pt: "Este autocarro vai para o centro?", say: "esht ow-taw-KAH-roo VY PUH-ruh oo SEN-troo", en: "Does this bus go to the centre?" },
        { id: "esquerda-direita", pt: "À esquerda ou à direita?", say: "ah SHKEHR-duh oh ah dee-RAY-tuh", en: "On the left or on the right?" },
        { id: "sempre-em-frente", pt: "Sempre em frente", say: "SEMP-r' ayng FRENT", en: "Straight ahead", hear: true },
        { id: "parar-aqui", pt: "Pode parar aqui?", say: "PAWD puh-RAR uh-KEE", en: "Can you stop here?" }
      ] },
      { id: "hotel", title: "At the hotel", phrases: [
        { id: "reserva", pt: "Tenho uma reserva", say: "TAY-nyoo OO-muh r'-ZEHR-vuh", en: "I have a reservation" },
        { id: "o-meu-nome", pt: "O meu nome é", say: "oo MEH-oo NOHM EH", en: "My name is", note: "Then say your name." },
        { id: "quarto-livre", pt: "Tem um quarto livre?", say: "tayng oong KWAR-too LEEV-r'", en: "Do you have a room free?" },
        { id: "pequeno-almoco", pt: "A que horas é o pequeno-almoço?", say: "uh kee AW-ruz EH oo p'-KEH-noo al-MOH-soo", en: "What time is breakfast?", note: "Breakfast is pequeno-almoço, literally \"little lunch\"." },
        { id: "palavra-passe", pt: "Qual é a palavra-passe?", say: "kwal EH uh puh-LAH-vruh PAHSS", en: "What's the password?", note: "Point at your phone and add do Wi-Fi." },
        { id: "nao-funciona", pt: "Não funciona", say: "nowng foong-see-OH-nuh", en: "It doesn't work", note: "Point at the shower, the key card or the TV." },
        { id: "deixar-bagagem", pt: "Posso deixar a bagagem aqui?", say: "PAW-soo day-SHAR uh buh-GAH-zhayng uh-KEE", en: "Can I leave my luggage here?" }
      ] },
      { id: "help", title: "Get help", phrases: [
        { id: "socorro", pt: "Socorro!", say: "soo-KOH-roo", en: "Help!", note: "For emergencies only. For everyday help, say Preciso de ajuda." },
        { id: "ajuda", pt: "Preciso de ajuda", say: "pr'-SEE-zoo d' uh-ZHOO-duh", en: "I need help" },
        { id: "perdido", pt: "Estou perdid{o|a}", say: "shtoh p'r-DEE-d{oo|uh}", en: "I'm lost" },
        { id: "farmacia", pt: "Onde há uma farmácia?", say: "ongd AH OO-muh fur-MAH-see-uh", en: "Where is there a pharmacy?", note: "Look for the green cross. Pharmacists can help with minor problems." },
        { id: "medico", pt: "Preciso de um médico", say: "pr'-SEE-zoo d' oong MEH-dee-koo", en: "I need a doctor" },
        { id: "doi-me-aqui", pt: "Dói-me aqui", say: "DOY-m' uh-KEE", en: "It hurts here", note: "Point to where." },
        { id: "fui-roubado", pt: "Fui roubad{o|a}", say: "FOOY roh-BAH-d{oo|uh}", en: "I've been robbed", note: "If you just lost something: Perdi a carteira (wallet) or Perdi o telemóvel (phone)." },
        { id: "ambulancia", pt: "Chame uma ambulância!", say: "SHUHM OO-muh ahm-boo-LAHN-see-uh", en: "Call an ambulance!", note: "The emergency number is 112. It's free from any phone." }
      ] }
    ]
  },
  {
    title: "Extra: if you have time", lessons: [
      { id: "small-talk", title: "Make small talk", phrases: [
        { id: "como-esta", pt: "Como está?", say: "KOH-moo SHTAH", en: "How are you?", note: "The polite version, for people you don't know. Tudo bem? is the casual one." },
        { id: "estou-bem", pt: "Estou bem, obrigad{o|a}", say: "shtoh BAYNG, oh-bree-GAH-d{oo|uh}", en: "I'm well, thank you" },
        { id: "como-se-chama", pt: "Como se chama?", say: "KOH-moo s' SHUH-muh", en: "What's your name?" },
        { id: "de-onde-e", pt: "De onde é?", say: "d' ONGD EH", en: "Where are you from?", note: "Answer with Sou de and your city or country.", hear: true },
        { id: "sou-dos-eua", pt: "Sou dos Estados Unidos", say: "soh doosh SHTAH-dooz oo-NEE-doosh", en: "I'm from the United States", note: "Or: do Canadá, de Inglaterra, da Irlanda, da Austrália." },
        { id: "de-ferias", pt: "Estou de férias", say: "shtoh d' FEH-ree-ush", en: "I'm on holiday" },
        { id: "gosto-muito", pt: "Gosto muito de Portugal", say: "GAWSH-too MWEEN-too d' poor-too-GAHL", en: "I really like Portugal" },
        { id: "bom-ano", pt: "Bom ano!", say: "bong UH-noo", en: "Happy New Year!", note: "Said in the last days of December and the first week or so of January. Before Christmas, say Feliz Natal." }
      ] },
      { id: "quick-replies", title: "Quick replies", phrases: [
        { id: "esta-bem", pt: "Está bem", say: "shtah BAYNG", en: "OK, all right" },
        { id: "claro", pt: "Claro", say: "KLAH-roo", en: "Of course" },
        { id: "nao-sei", pt: "Não sei", say: "nowng SAY", en: "I don't know" },
        { id: "nao-faz-mal", pt: "Não faz mal", say: "nowng fahsh MAHL", en: "Never mind, no harm done", note: "The usual answer when someone apologises to you." },
        { id: "so-um-momento", pt: "Só um momento", say: "SAW oong moo-MEN-too", en: "Just a moment" },
        { id: "pode-ajudar-me", pt: "Pode ajudar-me?", say: "PAWD uh-zhoo-DAR-m'", en: "Can you help me?" },
        { id: "pode-escrever", pt: "Pode escrever?", say: "PAWD shkr'-VEHR", en: "Can you write it down?", note: "Useful for prices, addresses and times." },
        { id: "ate-amanha", pt: "Até amanhã", say: "uh-TEH ah-muh-NYANG", en: "See you tomorrow" }
      ] },
      { id: "more-food", title: "More food and drink", phrases: [
        { id: "ja-escolheram", pt: "Já escolheram?", say: "zhah shkoo-LYEH-rowng", en: "Have you decided?", note: "To one person: Já escolheu?", hear: true },
        { id: "queria-isto", pt: "Queria isto, se faz favor", say: "k'-REE-uh EESH-too, s' fahsh fuh-VOR", en: "I'd like this, please", note: "Point at the menu or the display case." },
        { id: "cerveja", pt: "Uma cerveja, se faz favor", say: "OO-muh s'r-VAY-zhuh, s' fahsh fuh-VOR", en: "A beer, please" },
        { id: "mais-um", pt: "Mais um, se faz favor", say: "myz OONG, s' fahsh fuh-VOR", en: "Another one, please", note: "Use mais uma for feminine words such as cerveja and água." },
        { id: "vegetariano", pt: "Sou vegetarian{o|a}", say: "soh v'-zh'-tuh-ree-UH-n{oo|uh}", en: "I'm vegetarian" },
        { id: "sem-gluten", pt: "Tem opções sem glúten?", say: "tayng op-SOYNGSH sayng GLOO-ten", en: "Do you have gluten-free options?" },
        { id: "podemos-sentar", pt: "Podemos sentar-nos aqui?", say: "poo-DEH-moosh sen-TAR-nooz uh-KEE", en: "Can we sit here?" },
        { id: "saude", pt: "Saúde!", say: "suh-OOD", en: "Cheers!", note: "Also said when someone sneezes." }
      ] },
      { id: "table-and-till", title: "At the table and till", phrases: [
        { id: "ementa-ingles", pt: "Tem uma ementa em inglês?", say: "tayng OO-muh ee-MEN-tuh ayng eeng-GLESH", en: "Do you have a menu in English?" },
        { id: "esta-ocupado", pt: "Está ocupado?", say: "shtah oh-koo-PAH-doo", en: "Is this taken?", note: "For a seat, a table or a toilet. Livre means free." },
        { id: "agua-torneira", pt: "Água da torneira", say: "AH-gwuh duh toor-NAY-ruh", en: "Tap water", note: "If you just ask for água, expect a bottle you pay for." },
        { id: "bom-apetite", pt: "Bom apetite!", say: "bong uh-p'-TEET", en: "Enjoy your meal!", note: "Answer with Obrigad{o|a}." },
        { id: "pode-ser", pt: "Pode ser", say: "PAWD SEHR", en: "That's fine, let's go with that", note: "A very common way to accept an offer or suggestion." },
        { id: "e-so-isso", pt: "É só isso, obrigad{o|a}", say: "EH SAW EE-soo, oh-bree-GAH-d{oo|uh}", en: "That's all, thanks", note: "Your answer to Mais alguma coisa?" },
        { id: "quanto-e", pt: "Quanto é?", say: "KWANG-too EH", en: "How much is it altogether?", note: "For the total. Quanto custa? asks the price of one item." }
      ] },
      { id: "more-shopping", title: "Shopping and opening times", phrases: [
        { id: "que-horas-abre", pt: "A que horas abre?", say: "uh kee AW-ruz AH-br'", en: "What time do you open?" },
        { id: "que-horas-fecha", pt: "A que horas fecha?", say: "uh kee AW-rush FAY-shuh", en: "What time do you close?" },
        { id: "esta-fechado", pt: "Está fechado", say: "shtah f'-SHAH-doo", en: "It's closed", note: "On a door, fechado is closed and aberto is open.", hear: true },
        { id: "que-horas-sao", pt: "Que horas são?", say: "kee AW-rush SOWNG", en: "What time is it?" },
        { id: "hoje-amanha", pt: "Hoje, amanhã, ontem", say: "OHZH, ah-muh-NYANG, ONG-tayng", en: "Today, tomorrow, yesterday" },
        { id: "muito-caro", pt: "É muito caro", say: "EH MWEEN-too KAH-roo", en: "It's very expensive" },
        { id: "posso-experimentar", pt: "Posso experimentar?", say: "PAW-soo shp'-ree-men-TAR", en: "Can I try it on?", note: "Also works for tasting something." },
        { id: "quer-saco", pt: "Quer saco?", say: "kehr SAH-koo", en: "Do you want a bag?", note: "Bags usually cost a few cents.", hear: true }
      ] },
      { id: "sightseeing", title: "Out and about", phrases: [
        { id: "e-longe", pt: "É longe?", say: "EH LONGZH", en: "Is it far?" },
        { id: "ir-a-pe", pt: "Dá para ir a pé?", say: "DAH PUH-ruh eer uh PEH", en: "Can I walk there?" },
        { id: "vire-a-direita", pt: "Vire à direita", say: "VEER ah dee-RAY-tuh", en: "Turn right", note: "Turn left is Vire à esquerda.", hear: true },
        { id: "proxima-paragem", pt: "Qual é a próxima paragem?", say: "kwal EH uh PRAW-see-muh puh-RAH-zhayng", en: "What's the next stop?", note: "A bus or tram stop is paragem, not the Brazilian parada or ponto." },
        { id: "que-linha", pt: "De que linha parte o comboio?", say: "d' k' LEE-nyuh PART oo kong-BOY-oo", en: "Which platform does the train leave from?", note: "Trains are announced by linha (track) number. You may also hear cais (platform)." },
        { id: "dois-bilhetes", pt: "Dois bilhetes, se faz favor", say: "doysh bee-LYET'SH, s' fahsh fuh-VOR", en: "Two tickets, please" },
        { id: "tirar-foto", pt: "Pode tirar-nos uma fotografia?", say: "PAWD tee-RAR-nooz OO-muh foo-too-gruh-FEE-uh", en: "Can you take a photo of us?" },
        { id: "chamar-taxi", pt: "Pode chamar-me um táxi?", say: "PAWD shuh-MAR-m' oong TAHK-see", en: "Can you call me a taxi?" }
      ] }
    ]
  }
];
