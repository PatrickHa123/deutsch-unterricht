/* Rechtschreib-Mission – Inhalte
   Markup in Texten:
   [a|b:i]      Lücke mit Auswahl, i = Index der richtigen Lösung; [a|b:i>k] = vorbelegt mit k
   {wort*}      Wort muss großgeschrieben werden (Nominalisierung)
   {wort}       Wort bleibt klein (Falle)
   {^wort}      Wort wird zunächst großgeschrieben angezeigt (z. B. KI-Fehlertext)
   ,            hier muss ein Komma stehen        (nur in Komma-Aufgaben)
   (,)          Komma darf stehen, muss aber nicht
   ,+           Komma muss stehen und ist schon gesetzt
   #            Komma ist gesetzt, ist aber falsch
*/
window.RS = {
  titel: "Rechtschreib-Mission",
  untertitel: "Deutsch · Jahrgang 7 · Übungsstunde nach der Klassenarbeit",
  storageKey: "kas-deutsch7-rechtschreibmission-v1",

  raenge: [
    { xp: 0,   name: "Komma-Küken",          icon: "🐣" },
    { xp: 80,  name: "Regel-Rookie",         icon: "📘" },
    { xp: 180, name: "Satz-Detektiv:in",     icon: "🕵️" },
    { xp: 300, name: "Grammatik-Ninja",      icon: "🥷" },
    { xp: 420, name: "Rechtschreib-Legende", icon: "👑" }
  ],

  glossar: [
    ["Artikel (Begleiter)", "Kleines Wort vor einem Nomen: der, die, das, ein, eine.", "<b>das</b> Fahrrad"],
    ["Nomen", "Namenwort, wird großgeschrieben. Man kann einen Artikel davorsetzen.", "der Hund, die Freude"],
    ["Nominalisierung", "Ein Verb oder Adjektiv wird wie ein Nomen benutzt und deshalb großgeschrieben.", "beim <b>L</b>aufen, etwas <b>S</b>chönes"],
    ["Signalwort", "Wort, das dir einen Hinweis gibt – z. B. auf Großschreibung oder auf ein Komma.", "beim, zum, viel, etwas · weil, dass, aber"],
    ["Prädikat", "Das gebeugte (konjugierte) Verb im Satz. Jeder Satz hat eins.", "Mia <b>liest</b>."],
    ["Subjekt", "Wer oder was tut etwas?", "<b>Mia</b> liest."],
    ["Hauptsatz", "Satz, der allein stehen kann. Das Prädikat steht an 2. Stelle.", "Ich <b>bleibe</b> zu Hause."],
    ["Nebensatz", "Satz, der nicht allein stehen kann. Das Prädikat steht am Ende.", "…, weil es <b>regnet</b>."],
    ["Satzreihe", "Hauptsatz + Hauptsatz.", "Es regnet, aber wir gehen raus."],
    ["Satzgefüge", "Hauptsatz + Nebensatz.", "Wir gehen raus, obwohl es regnet."],
    ["Konjunktion", "Bindewort, das Wörter oder Sätze verbindet.", "und, aber, denn · weil, dass, wenn"],
    ["Relativpronomen", "Leitet einen Nebensatz ein, der ein Nomen genauer beschreibt. Ersatzprobe: welcher, welche, welches.", "das Rad, <b>das</b> (welches) mir gehört"],
    ["Ersatzprobe", "Du tauschst ein Wort aus, um zu prüfen, was es ist.", "das → dieses / welches? Dann „das“."]
  ],

  checkin: [
    { q: "Ich weiß, ___ ich das kann.", opts: ["das", "dass"], a: 1, mission: 0,
      why: "„dass“ ist hier eine Konjunktion. „dieses“ oder „welches“ passt nicht." },
    { q: "Welches Wort muss hier großgeschrieben werden? „Wir treffen uns beim schwimmen.“", opts: ["treffen", "uns", "schwimmen"], a: 2, mission: 1,
      why: "„beim“ (= bei dem) steckt einen Artikel. Darum wird „Schwimmen“ zum Nomen." },
    { q: "Wo fehlt das Komma? „Ich wollte kommen aber ich war krank.“", opts: ["vor „aber“", "nach „aber“", "Es fehlt kein Komma."], a: 0,  mission: 2,
      why: "Vor „aber“ zwischen zwei Hauptsätzen steht immer ein Komma." },
    { q: "Wo fehlt das Komma? „Ich lese gern wenn es regnet.“", opts: ["vor „gern“", "vor „wenn“", "Es fehlt kein Komma."], a: 1, mission: 3,
      why: "„wenn es regnet“ ist ein Nebensatz. Er wird mit Komma abgetrennt." }
  ],

  missionen: [
    /* ---------------- MISSION 1 ---------------- */
    {
      id: "dass", icon: "🐙", farbe: "#7b1fa2",
      titel: "das oder dass?", thema: "Tierische Rekorde",
      regel: `
        <p><b>das</b> mit einem s ist …</p>
        <ul>
          <li>ein <b>Artikel</b>: <i>das Faultier</i> → steht vor einem Nomen</li>
          <li>ein <b>Relativpronomen</b>: <i>das Tier, das am schnellsten ist</i> → Ersatzprobe: <b>welches</b></li>
          <li>ein <b>Demonstrativpronomen</b>: <i>Das wusste ich nicht!</i> → Ersatzprobe: <b>dieses</b></li>
        </ul>
        <p><b>dass</b> mit ss ist eine <b>Konjunktion</b>. Sie leitet einen Nebensatz ein. Man kann sie <b>nicht</b> ersetzen.<br>
        Typisch nach: <i>sagen, wissen, glauben, hoffen, finden, sicher sein …</i></p>
        <p class="merke">🔑 Merke: Passt <b>dieses</b> oder <b>welches</b>? → <b>das</b>. Passt nichts? → <b>dass</b>.</p>`,
      level: [
        { stufe: 0, typ: "text", xp: 20,
          auftrag: "Tippe auf jede Lücke, bis das richtige Wort dasteht. Dann prüfe.",
          text: "Wusstest du, [das|dass:1] ein Oktopus drei Herzen hat? [Das|Dass:0] Faultier bewegt sich so langsam, [das|dass:1] auf seinem Fell Algen wachsen. Das Tier, [das|dass:0] am schnellsten rennt, ist der Gepard. Forscher haben herausgefunden, [das|dass:1] Krähen Werkzeuge benutzen. Ich hoffe, [das|dass:1] ich [das|dass:0] Video über Pinguine wiederfinde.",
          tipps: ["Mach bei jeder Lücke die Ersatzprobe: Passt „dieses“ oder „welches“?", "Nach „Wusstest du“, „herausgefunden“ und „hoffe“ folgt meist ein Nebensatz mit „dass“."] },
        { stufe: 1, typ: "mc", xp: 30,
          auftrag: "Mach die Ersatzprobe: Welche Wortart steckt in der Lücke?",
          fragen: [
            { q: "Das Handy, ___ auf dem Tisch liegt, gehört Mia.", opts: ["das (= welches)", "das (= dieses)", "das (Artikel)", "dass (Konjunktion)"], a: 0, why: "„Das Handy, welches auf dem Tisch liegt“ – ein Relativpronomen." },
            { q: "Mia sagt, ___ sie es gestern gesucht hat.", opts: ["das (= welches)", "das (= dieses)", "das (Artikel)", "dass (Konjunktion)"], a: 3, why: "„welches“ oder „dieses“ passen nicht → Konjunktion „dass“." },
            { q: "___ hätte ich nie gedacht!", opts: ["Das (= dieses)", "Das (Artikel)", "Dass (Konjunktion)"], a: 0, why: "„Dieses hätte ich nie gedacht“ – ein Demonstrativpronomen." },
            { q: "Ich habe ___ neue Spiel schon durchgespielt.", opts: ["das (= welches)", "das (Artikel)", "dass (Konjunktion)"], a: 1, why: "„das Spiel“ – der Artikel steht vor einem Nomen." },
            { q: "Es ist wichtig, ___ man genug schläft.", opts: ["das (= dieses)", "das (Artikel)", "dass (Konjunktion)"], a: 2, why: "Keine Ersatzprobe passt → „dass“." }
          ],
          tipps: ["Setze nacheinander „welches“, „dieses“ und „ein“ ein und lies den Satz laut.", "Steht direkt danach ein Nomen? Dann ist es oft der Artikel."] },
        { stufe: 2, typ: "text", xp: 40,
          auftrag: "Leons Text enthält 4 Fehler bei das/dass. Tippe auf die falschen Wörter, um sie zu verbessern.",
          text: "Leon erzählt, [das|dass:1>0] er am Wochenende ein Turnier gespielt hat. [Das|Dass:0>0] Spiel, [das|dass:0>1] er am liebsten mag, heißt „Sky Racer“. Er glaubt, [das|dass:1>1] er dieses Jahr gewinnen kann. [Das|Dass:0>1] Training, [das|dass:0>0] er jeden Tag macht, ist anstrengend. Trotzdem ist er sicher, [das|dass:1>1] es sich lohnt. Seine Mutter findet, [das|dass:1>0] er öfter draußen spielen sollte – [das|dass:0>0] sieht Leon allerdings anders.",
          tipps: ["Prüfe jedes das/dass mit der Ersatzprobe – auch die, die richtig aussehen.", "Gesucht sind zwei falsche „das“ und zwei falsche „dass“."] }
      ]
    },

    /* ---------------- MISSION 2 ---------------- */
    {
      id: "nomen", icon: "🏃", farbe: "#e65100",
      titel: "Nominalisierungen", thema: "Sportfest",
      regel: `
        <p>Verben und Adjektive schreibt man <b>groß</b>, wenn sie als <b>Nomen</b> gebraucht werden.</p>
        <p>Achte auf <b>Signalwörter</b> davor:</p>
        <ul>
          <li>Artikel: <i>das <b>L</b>aufen, ein <b>S</b>prung</i></li>
          <li>Präposition + Artikel: <i><b>beim</b> (= bei dem) Laufen, <b>zum</b> Aufwärmen, <b>vom</b> Gewinnen, <b>im</b> Sitzen</i></li>
          <li>Mengenwörter: <i>viel <b>G</b>utes, etwas <b>N</b>eues, nichts <b>B</b>esonderes, alles <b>L</b>iebe</i></li>
          <li>Pronomen: <i>mein <b>W</b>erfen, dein <b>L</b>achen</i></li>
        </ul>
        <p class="merke">⚠️ Falle: Gehört das Adjektiv zu einem Nomen dahinter, bleibt es klein: <i>das <b>s</b>chnelle Pferd</i>.</p>`,
      level: [
        { stufe: 0, typ: "text", xp: 20,
          auftrag: "Tippe auf die Wörter, die großgeschrieben werden müssen. Vorsicht: Nicht alle unterstrichenen Wörter sind gemeint!",
          text: "Beim {laufen*} muss man gleichmäßig {atmen}. Das {springen*} macht Ella am meisten Spaß. Zum {aufwärmen*} {joggen} alle zwei Runden. Der Trainer wünscht allen viel {gutes*}. Ella ist heute besonders {schnell}.",
          tipps: ["Suche vor jedem unterstrichenen Wort ein Signalwort: das, beim, zum, viel …", "Vier Wörter müssen groß werden."] },
        { stufe: 1, typ: "text", xp: 30,
          auftrag: "Tippe auf die Wörter, die großgeschrieben werden müssen.",
          text: "Nach dem Sportfest gibt es etwas {leckeres*} zu essen. Ben erzählt vom {gewinnen*}, Lea vom {verlieren*}. Beim {zuhören*} {lachen} alle {laut}. „Für mich ist das nichts {neues*}“, sagt Lea. „Aber mein {werfen*} war heute richtig {gut}.“",
          tipps: ["„vom“ = von dem, „beim“ = bei dem – darin steckt ein Artikel.", "Sechs Wörter müssen groß werden. Auch nach „etwas“, „nichts“ und „mein“."] },
        { stufe: 2, typ: "text", xp: 40,
          auftrag: "Profi-Fallen! Tippe nur auf die Wörter, die großgeschrieben werden müssen.",
          text: "Das {schnelle} Pferd hat gewonnen. Beim {reiten*} braucht man viel Geduld. Das {schwierigste*} am Training ist das {frühe} {aufstehen*}. Viele {junge} Reiterinnen träumen vom {siegen*}. Der Trainer ruft: „Ich wünsche euch alles {gute*}!“ Doch zum {ausruhen*} bleibt wenig Zeit.",
          tipps: ["Frag dich: Folgt nach dem Wort noch ein Nomen, zu dem es gehört? Dann bleibt es klein.", "„das frühe Aufstehen“: „frühe“ beschreibt „Aufstehen“ – nur eins der beiden Wörter wird groß."] }
      ]
    },

    /* ---------------- MISSION 3 ---------------- */
    {
      id: "reihe", icon: "🏖️", farbe: "#0277bd",
      titel: "Komma in der Satzreihe", thema: "Ausflug an den See",
      regel: `
        <p>Eine <b>Satzreihe</b> besteht aus zwei oder mehr <b>Hauptsätzen</b>. Zwischen ihnen steht ein <b>Komma</b>.</p>
        <p><i>Die Sonne scheint<b>,</b> die Klasse fährt an den See.</i></p>
        <ul>
          <li>Vor <b>aber, doch, sondern, denn</b> steht <b>immer</b> ein Komma.</li>
          <li>Vor <b>und, oder</b> <b>kann</b> ein Komma stehen – es muss aber nicht.</li>
          <li>Kein zweiter Hauptsatz (kein neues Subjekt mit Prädikat)? Dann <b>kein</b> Komma vor „und“: <i>Paul holt den Ball und spielt.</i></li>
        </ul>
        <p class="merke">🔑 Tipp: Markiere zuerst alle Prädikate (gebeugte Verben). Jedes Prädikat gehört zu einem eigenen Satz.</p>`,
      level: [
        { stufe: 0, typ: "text", komma: true, xp: 20,
          auftrag: "Tippe auf die Lücke zwischen zwei Wörtern, um ein Komma zu setzen (nochmal tippen = wieder weg). Es fehlen 5 Kommas.",
          text: "Die Sonne scheint , die Klasse 7b fährt an den See. Tom wollte schwimmen , aber das Wasser war zu kalt. Wir packen die Picknickdecke aus , denn alle haben Hunger. Mia liest ein Buch , Jonas spielt Frisbee , Ali schläft in der Sonne.",
          tipps: ["Suche die Prädikate: scheint, fährt, wollte, war …", "Achte auf aber und denn – davor steht immer ein Komma."] },
        { stufe: 1, typ: "text", komma: true, xp: 30,
          auftrag: "Setze alle Kommas, die stehen müssen. Vorsicht bei „und“ und „oder“!",
          text: "Am Nachmittag ziehen Wolken auf , doch niemand will nach Hause. Paul holt den Ball und spielt mit den anderen Fußball. Die Lehrerin ruft , die Gruppe sammelt sich am Bus. Es donnert schon (,) und die ersten Tropfen fallen. Alle rennen los , denn keiner will nass werden. Im Bus singen einige Lieder (,) oder sie schauen aus dem Fenster.",
          tipps: ["Bei „und“/„oder“: Folgt danach ein vollständiger Hauptsatz mit eigenem Subjekt? Dann darfst du ein Komma setzen – musst aber nicht.", "„Paul holt den Ball und spielt …“ – hier gibt es nur ein Subjekt. Also kein Komma."] },
        { stufe: 2, typ: "mc", xp: 40,
          auftrag: "Expert:innen-Fragen zur Satzreihe.",
          fragen: [
            { q: "Verbinde mit „aber“: „Ich mag Pizza. Mein Bruder isst lieber Nudeln.“", opts: ["Ich mag Pizza, aber mein Bruder isst lieber Nudeln.", "Ich mag Pizza aber, mein Bruder isst lieber Nudeln.", "Ich mag Pizza aber mein Bruder isst lieber Nudeln."], a: 0, why: "Das Komma steht vor der Konjunktion „aber“." },
            { q: "Verbinde mit „denn“: „Lena trainiert jeden Tag. Sie will das Turnier gewinnen.“", opts: ["Lena trainiert jeden Tag denn sie will das Turnier gewinnen.", "Lena trainiert jeden Tag, denn sie will das Turnier gewinnen.", "Lena trainiert jeden Tag, denn, sie will das Turnier gewinnen."], a: 1, why: "Vor „denn“ steht immer ein Komma – danach nicht." },
            { q: "Welcher Satz ist FALSCH?", opts: ["Max steht auf und putzt sich die Zähne.", "Max steht auf, und putzt sich die Zähne.", "Max steht auf, und seine Schwester schläft noch.", "Max steht auf und seine Schwester schläft noch."], a: 1, why: "„putzt sich die Zähne“ hat kein eigenes Subjekt – das ist kein zweiter Hauptsatz. Also kein Komma." },
            { q: "In welchem Satz MUSS ein Komma ergänzt werden?", opts: ["Es regnet doch wir gehen raus.", "Es regnet und wir gehen trotzdem raus.", "Wir ziehen Jacken an und gehen raus."], a: 0, why: "Vor „doch“ zwischen zwei Hauptsätzen muss ein Komma stehen." },
            { q: "Warum steht hier ein Komma? „Wir gehen nicht ins Kino, sondern wir spielen Minigolf.“", opts: ["Weil vor „sondern“ zwischen zwei Hauptsätzen immer ein Komma steht.", "Weil der Satz sonst zu lang wäre.", "Weil „wir“ zweimal vorkommt."], a: 0, why: "aber, doch, sondern, denn → immer Komma." }
          ],
          tipps: ["Erinnere dich: aber, doch, sondern, denn → immer Komma.", "Komma vor „und“ nur, wenn danach ein ganzer Hauptsatz mit eigenem Subjekt kommt."] }
      ]
    },

    /* ---------------- MISSION 4 ---------------- */
    {
      id: "gefuege", icon: "🐌", farbe: "#2e7d32",
      titel: "Komma im Satzgefüge", thema: "Schnecken-Grand-Prix",
      regel: `
        <p>Ein <b>Satzgefüge</b> besteht aus <b>Hauptsatz + Nebensatz</b>. Der Nebensatz wird immer durch <b>Komma</b> abgetrennt.</p>
        <p>So erkennst du den Nebensatz:</p>
        <ul>
          <li>Er beginnt mit einem <b>Signalwort</b>:<br>
            Konjunktion: <i>weil, dass, wenn, als, ob, obwohl, nachdem, während, damit, bis</i><br>
            Relativpronomen: <i>der, die, das, welcher, welche, welches</i></li>
          <li>Das <b>Prädikat steht am Ende</b>: <i>…, weil es <b>regnet</b>.</i></li>
        </ul>
        <p>Der Nebensatz kann vorne, hinten oder in der Mitte stehen. In der Mitte braucht er <b>zwei</b> Kommas:<br>
        <i>Der Hund<b>,</b> der im Park spielt<b>,</b> gehört mir.</i></p>
        <p class="merke">🔑 Signalwort am Anfang + Verb am Ende = Nebensatz → Komma drumherum!</p>`,
      level: [
        { stufe: 0, typ: "text", komma: true, xp: 20,
          auftrag: "Setze die fehlenden Kommas. Es fehlen 5.",
          text: "Ich bleibe drinnen , weil es regnet. Wenn die Schule aus ist , gehen wir ins Schwimmbad. Der Hund , der im Park spielt , gehört meiner Nachbarin. Mila freut sich , dass ihre Freundin zu Besuch kommt.",
          tipps: ["Suche die Signalwörter: weil, wenn, der, dass.", "Ein Nebensatz in der Mitte braucht ein Komma davor und eins danach."] },
        { stufe: 1, typ: "text", komma: true, xp: 30,
          auftrag: "Setze alle Kommas im Rennbericht.",
          text: "Als der Startschuss fiel , krochen die Schnecken los. Die Schnecke , die vorne lag , hieß Turbo. Alle hofften , dass Turbo gewinnt. Doch kurz vor dem Ziel machte Turbo eine Pause , weil sie ein Salatblatt entdeckt hatte. Während Turbo fraß , zog Schnecke Lilly an ihr vorbei. Das Publikum jubelte , als Lilly ins Ziel kroch.",
          tipps: ["Signalwörter: als, die, dass, weil, während.", "Es sind 7 Kommas – eins davon gehört zu einem Nebensatz in der Mitte."] },
        { stufe: 2, typ: "text", komma: true, xp: 40,
          auftrag: "Expert:innen-Text: Setze alle Kommas. Achtung, nicht jedes „die“ oder „das“ leitet einen Nebensatz ein!",
          text: "Die Schüler , die beim Sponsorenlauf mitmachen , sammeln Geld für ein Tierheim. Jede Runde , die sie laufen , bringt einen Euro. Sie wissen , dass das Tierheim dringend neue Hundehütten braucht. Nachdem alle gestartet sind , feuern die Eltern die Läufer an. Die Kinder laufen so lange , bis sie nicht mehr können. Am Ende zählt die Lehrerin die Runden und verkündet das Ergebnis. Ob es für drei Hütten reicht , erfahren sie morgen.",
          tipps: ["Artikel oder Relativpronomen? Steht danach direkt ein Nomen (die Läufer, das Tierheim), ist es ein Artikel.", "Es sind 8 Kommas. Im Satz mit „und verkündet“ steht keins."] }
      ]
    }
  ],

  boss: {
    titel: "Bossrunde: KorrekTOR 3000", icon: "🤖",
    versteckt: true,
    intro: "Der Chatbot KorrekTOR 3000 hat einen Text über unser Schulfest „verbessert“. Er behauptet: „Jetzt ist alles fehlerfrei!“ Stimmt das? Finde und verbessere seine <b>8 Fehler</b>: Tippe auf Lücken, um Kommas zu setzen oder zu löschen, und auf Wörter, um sie zu ändern.",
    teil1: { typ: "text", komma: true, xp: 60,
      auftrag: "Finde die 8 Fehler des Chatbots (Kommas, das/dass, Groß- und Kleinschreibung).",
      text: "Unsere Klasse plant ein Schulfest ,+ denn wir wollen Geld für einen Ausflug sammeln. Wir hoffen , [das|dass:1>0] viele Gäste kommen. Beim {backen*} helfen alle mit. Das {^leckere} Buffet , [das|dass:0>0] Frau Yilmaz organisiert ,+ steht in der Aula. Für die Gäste gibt es auch etwas {süßes*} ,+ aber Getränke kosten einen Euro. Alle sind sicher , [das|dass:1>1] das Fest ein Erfolg wird. Nach dem {^aufräumen*} gehen wir # müde nach Hause.",
      tipps: ["Gesucht: 3 fehlende Kommas, 1 überflüssiges Komma, 1 falsches das/dass und 3 Fehler bei Groß-/Kleinschreibung.", "Schau besonders nach „hoffen“, „Buffet“, „sicher“ und vor „müde“."] },
    teil2: { typ: "mc", xp: 40,
      auftrag: "Blitz-Mix: Beantworte die Fragen.",
      fragen: [
        { q: "Was zeigt dir der KorrekTOR-Text?", opts: ["Chatbots machen keine Rechtschreibfehler.", "KI-Korrekturen muss ich selbst prüfen – dafür brauche ich die Regeln.", "Rechtschreibung muss man heute nicht mehr lernen."], a: 1, why: "KI-Werkzeuge können Fehler machen und klingen dabei sehr sicher. Wer die Regeln kennt, kann sie kontrollieren." },
        { q: "Welcher Satz ist komplett richtig?", opts: ["Ich glaube, das beim Schwimmen Ausdauer wichtig ist.", "Ich glaube, dass beim Schwimmen Ausdauer wichtig ist.", "Ich glaube dass beim schwimmen Ausdauer wichtig ist."], a: 1, why: "Komma vor dem Nebensatz, „dass“ als Konjunktion, „beim Schwimmen“ groß." },
        { q: "Welcher Satz ist komplett richtig?", opts: ["Das Buch, das ich lese, ist spannend.", "Das Buch das ich lese, ist spannend.", "Das Buch, dass ich lese, ist spannend."], a: 0, why: "Relativsatz in der Mitte → zwei Kommas; „das“ = welches." },
        { q: "Welcher Satz ist komplett richtig?", opts: ["Wir wünschen dir alles gute, aber pass auf dich auf.", "Wir wünschen dir alles Gute aber, pass auf dich auf.", "Wir wünschen dir alles Gute, aber pass auf dich auf."], a: 2, why: "„alles Gute“ wird großgeschrieben, vor „aber“ steht ein Komma." },
        { q: "Welcher Satz ist komplett richtig?", opts: ["Nach dem Essen, gehen wir spazieren.", "Nach dem Essen gehen wir spazieren, weil die Sonne scheint.", "Nach dem essen gehen wir spazieren, weil die Sonne scheint."], a: 1, why: "„Nach dem Essen“ ist kein Nebensatz (kein Prädikat) → kein Komma. „Essen“ groß wegen „dem“." }
      ],
      tipps: ["Prüfe jeden Satz auf alle drei Dinge: Kommas, das/dass, Groß-/Kleinschreibung.", "Ein Komma braucht immer einen Grund: Hauptsatz/Hauptsatz oder Nebensatz."] }
  }
};
