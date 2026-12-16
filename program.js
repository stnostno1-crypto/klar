'use strict';
// 90-Tage-Programm: 12 Wochen in 3 Phasen. Jede Woche: eine Morgen- und eine Abendübung (Schritte: [Sekunden, Anleitung])
// und je 7 Tagebuchfragen (eine pro Tag). Grundlagen: MBRP (Bowen 2014), CBT/MET (Cochrane, Gates 2016), CANDIS,
// ACT, Selbstmitgefühl (Neff), Verhaltensaktivierung, Ablehnungstraining, CBT-I, Rückfallprävention nach Marlatt.
const PROGRAM = {
  morningQ: 'Meine Absicht für heute, in einem Satz.',
  eveningQ: 'Drei Dinge, die heute gut waren, auch kleine.',
  finalQ: '90 Tage. Schreib dir selbst ein paar Worte zum Abschluss.',
  // Antworten auf diese Fragen erscheinen später im SOS – in deinen eigenen Worten.
  sosPrompts: ['Was willst du dir heute sagen, wenn es hart wird?', 'Schreib deinen Standardsatz, um Nein zu sagen. Kurz und klar.',
    'Formuliere einen Wenn-Dann-Plan für deinen stärksten Auslöser.', 'Was ist eine hilfreiche Antwort auf „Nur heute einmal“?',
    'Welchen freundlichen Satz sagst du dir heute?', 'Was würde dein Zukunfts-Ich dir heute sagen?', 'Was ist dein Versprechen an dich selbst?'],
  phases: [[1, 2, 'Ankommen'], [3, 6, 'Neu aufbauen'], [7, 12, 'Festigen'], [13, 13, 'Dranbleiben']],
  weeks: [
    {
      title: 'Ankommen',
      why: 'Die eigene Motivation klar zu haben, stärkt die Entscheidung (Motivational Interviewing). Der Atemanker ist die Grundübung der achtsamkeitsbasierten Rückfallprävention (MBRP).',
      morning: { name: 'Atemanker', steps: [
        [20, 'Setz dich bequem und aufrecht hin. Füße auf den Boden, Hände auf die Oberschenkel.'],
        [30, 'Schließ die Augen oder senk den Blick. Spür, wo dein Körper Kontakt hat: Füße, Sitz, Hände.'],
        [60, 'Richte die Aufmerksamkeit auf den Atem. Spür, wie die Luft an der Nase ein- und ausströmt. Du musst nichts ändern.'],
        [60, 'Wenn Gedanken kommen, ist das normal. Bemerke: Denken. Und kehr freundlich zum nächsten Atemzug zurück.'],
        [20, 'Nimm drei tiefere Atemzüge. Öffne die Augen. Du bist da.']] },
      evening: { name: 'Body Scan', steps: [
        [30, 'Leg dich hin oder setz dich bequem. Lass das Gewicht sinken.'],
        [45, 'Wandere mit der Aufmerksamkeit zu den Füßen. Wärme, Kribbeln, Druck oder auch nichts. Alles ist okay.'],
        [45, 'Weiter zu Unterschenkeln, Knien und Oberschenkeln. Wo du Spannung findest, atme dorthin und lass ein wenig los.'],
        [45, 'Bauch und Brust: Spür, wie sie sich mit dem Atem heben und senken.'],
        [45, 'Schultern, Arme, Hände. Lass die Schultern sinken.'],
        [45, 'Nacken, Kiefer, Stirn. Lass den Kiefer locker.'],
        [30, 'Spür den ganzen Körper auf einmal. Du hast heute einen weiteren Tag geschafft.']] },
      mq: ['Was ist dir am wichtigsten daran, aufzuhören? Schreib es so konkret wie möglich.',
        'Auf einer Skala von 0 bis 10: Wie wichtig ist dir das Aufhören heute? Warum keine niedrigere Zahl?',
        'Was hat Cannabis dir gegeben, und was hat es dich gekostet?',
        'Wie sieht ein guter Tag in drei Monaten aus, wenn du dranbleibst?',
        'Wie zuversichtlich bist du heute (0 bis 10)? Was würde dich einen Punkt höher bringen?',
        'Welche Stärke hat dir früher schon geholfen, etwas Schwieriges durchzuziehen?',
        'Was willst du dir heute sagen, wenn es hart wird?'],
      eq: ['Wie war dein Körper heute? Welche Entzugszeichen hast du bemerkt?',
        'Wann war das Verlangen heute am stärksten, und was hast du stattdessen getan?',
        'Was war heute leichter, als du erwartet hast?',
        'Welcher Moment hat dich heute stolz gemacht?',
        'Wer oder was hat dich heute unterstützt?',
        'Wie hast du heute geschlafen und gegessen? Was kannst du morgen für deinen Körper tun?',
        'Was hast du in dieser ersten Woche über dich gelernt?']
    },
    {
      title: 'Wellen reiten',
      why: 'Urge Surfing aus der MBRP: Verlangen beobachten statt bekämpfen, bis es abflaut. Progressive Muskelentspannung hilft beim Einschlafen, das in den ersten zwei Wochen oft am schwersten ist.',
      morning: { name: 'Urge Surfing', steps: [
        [20, 'Setz dich aufrecht hin und nimm drei ruhige Atemzüge.'],
        [40, 'Erinner dich an einen Moment mit Verlangen. Lass ein bisschen davon spürbar werden.'],
        [45, 'Wo im Körper spürst du es? Brust, Bauch, Hände, Mund? Beschreib es innerlich: warm, eng, kribbelnd?'],
        [45, 'Stell dir das Verlangen als Welle vor. Du musst sie nicht stoppen. Atme und beobachte, wie sie steigt.'],
        [40, 'Nutze den Atem wie ein Surfbrett. Bleib oben, während die Welle sich bewegt. Bemerke, wie sie sich verändert.'],
        [20, 'Die Welle wird kleiner. Du hast sie geritten, ohne ihr zu folgen. Genau das kannst du heute wieder tun.']] },
      evening: { name: 'Progressive Muskelentspannung', steps: [
        [20, 'Leg dich hin. Du spannst gleich Muskeln etwa 5 Sekunden an und lässt dann bewusst los.'],
        [40, 'Hände zu Fäusten ballen, halten, und loslassen. Spür den Unterschied.'],
        [40, 'Arme anwinkeln und die Oberarme anspannen, halten, loslassen.'],
        [40, 'Schultern zu den Ohren ziehen, halten, fallen lassen.'],
        [40, 'Gesicht zusammenkneifen: Stirn, Augen, Kiefer. Halten, lösen.'],
        [40, 'Bauch anspannen, halten, loslassen und weich werden.'],
        [40, 'Beine strecken, Zehen anziehen, halten, loslassen.'],
        [40, 'Spür die Schwere und Wärme im ganzen Körper. Atme langsam aus, länger als ein.']] },
      mq: ['Welche Situation könnte heute ein Verlangen auslösen? Wie willst du reagieren?',
        'Wenn heute eine Welle kommt: Was ist dein erster Schritt in den nächsten 5 Minuten?',
        'Was beruhigt deinen Körper zuverlässig, ohne Cannabis?',
        'Welcher Gedanke kommt typischerweise kurz vor dem Konsum? Schreib ihn wörtlich auf.',
        'Wen könntest du heute anrufen oder anschreiben, wenn es schwer wird?',
        'Was wirst du heute Abend tun, damit der Abend gut wird?',
        'Was ist heute deine wichtigste Aufgabe für dich selbst?'],
      eq: ['Gab es heute eine Welle? Wie stark (1 bis 10), wie lange, und was hat geholfen?',
        'Was hast du im Körper gespürt, als das Verlangen kam?',
        'Welche Tageszeit war heute am schwierigsten? Warum?',
        'Was hat dich heute abgelenkt, das du wieder nutzen willst?',
        'Wie geht es deinem Schlaf? Was machst du heute vor dem Einschlafen anders?',
        'Was hat dich heute überrascht, an dir oder an der Situation?',
        'Zwei Wochen fast geschafft: Was ist anders als am ersten Tag?']
    },
    {
      title: 'Auslöser verstehen',
      why: 'Die Verhaltensanalyse aus der kognitiven Verhaltenstherapie (CBT) ist der Kern der am besten belegten Cannabis-Programme, etwa CANDIS. Die SOBER-Atempause aus der MBRP ist dein Werkzeug für unterwegs.',
      morning: { name: 'SOBER-Atempause', steps: [
        [20, 'S wie Stopp: Halte kurz inne, wo du gerade bist.'],
        [40, 'O wie Beobachten: Was ist gerade da? Gedanken, Gefühle, Körperempfindungen. Nur bemerken.'],
        [50, 'B wie Atem: Lenk die ganze Aufmerksamkeit auf den Atem im Bauch. Ein, und aus.'],
        [40, 'E wie Erweitern: Weite die Aufmerksamkeit auf den ganzen Körper aus, auf Geräusche und den Raum.'],
        [30, 'R wie Reagieren: Was wäre jetzt eine kluge, freundliche nächste Handlung? Diese Pause kannst du heute überall in einer Minute machen.']] },
      evening: { name: 'Ketten-Analyse', steps: [
        [30, 'Atme ein paar Mal ruhig. Du schaust gleich auf einen Moment mit Verlangen, egal wie stark.'],
        [45, 'Situation: Wo warst du, mit wem, was war vorher? Lass die Szene vor dem inneren Auge entstehen.'],
        [45, 'Gedanken: Was ging dir durch den Kopf? Welche Erlaubnis hat dein Kopf dir gegeben?'],
        [45, 'Gefühle und Körper: Was hast du gespürt? Müde, gestresst, gelangweilt, einsam?'],
        [45, 'Handlung und Folgen: Was hast du getan? Was wäre kurzfristig und langfristig die Folge gewesen?'],
        [30, 'Wo in der Kette hättest du am leichtesten aussteigen können? Das ist dein Ansatzpunkt.']] },
      mq: ['Welche drei Situationen sind für dich am riskantesten? Ordne sie nach Stärke.',
        'Welcher Ort oder welche Uhrzeit war früher fest mit Kiffen verbunden? Was machst du dort heute stattdessen?',
        'Welche Menschen machen es dir leichter, welche schwerer?',
        'Welche Gefühle sind deine stärksten Auslöser?',
        'Formuliere einen Wenn-Dann-Plan für deinen stärksten Auslöser.',
        'Welches Ritual von früher braucht einen Ersatz? Was könnte das sein?',
        'Wann legst du heute eine SOBER-Pause ein?'],
      eq: ['Beschreib einen Moment mit Verlangen heute: Situation, Gedanke, Gefühl, Handlung.',
        'Wo hättest du heute aus der Kette aussteigen können?',
        'Welcher Auslöser ist dir heute neu aufgefallen?',
        'Hast du heute eine SOBER-Pause gemacht? Was hat sich verändert?',
        'Welche kleine Entscheidung heute hat dich näher an den Konsum gebracht oder weiter weg?',
        'Was hat heute gut funktioniert, das du zur Gewohnheit machen willst?',
        'Was nimmst du aus dieser Woche über deine Auslöser mit?']
    },
    {
      title: 'Gedanken sind keine Befehle',
      why: 'Defusion aus der Akzeptanz- und Commitment-Therapie (ACT): Gedanken als Gedanken erkennen. Typische Erlaubnis-Gedanken wie „Einer ist egal“ verlieren so ihre Macht.',
      morning: { name: 'Blätter auf dem Fluss', steps: [
        [20, 'Setz dich bequem hin, Augen zu. Ein paar ruhige Atemzüge.'],
        [30, 'Stell dir einen langsamen Fluss vor, auf dem Blätter treiben.'],
        [60, 'Jeden Gedanken, der auftaucht, legst du auf ein Blatt und lässt ihn vorbeitreiben. Egal ob angenehm oder unangenehm.'],
        [50, 'Wenn du mit einem Gedanken mitgegangen bist: kein Problem. Kehr ans Ufer zurück und mach weiter.'],
        [20, 'Gedanken kommen und gehen. Du bist der, der sie beobachtet. Öffne langsam die Augen.']] },
      evening: { name: 'Gedanken entschärfen', steps: [
        [30, 'Nimm einen Gedanken, der dich Richtung Konsum zieht, zum Beispiel: Einer ist doch egal.'],
        [40, 'Sag ihn innerlich langsam. Dann noch einmal mit „Ich habe den Gedanken, dass“ davor.'],
        [40, 'Jetzt: „Mir fällt auf, dass ich den Gedanken habe, dass …“. Merk, wie etwas Abstand entsteht.'],
        [40, 'Sprich den Gedanken innerlich mit einer lustigen Stimme oder ganz langsam. Er ist nur Worte.'],
        [50, 'Frag dich: Wenn ich diesem Gedanken folge, bringt mich das zu dem Leben, das ich will?'],
        [40, 'Atme aus. Gedanken sind keine Befehle. Du entscheidest, was du tust.']] },
      mq: ['Welcher Gedanke hat dich früher am häufigsten zum Konsum überredet?',
        'Schreib drei Erlaubnis-Gedanken auf, die dein Kopf benutzt, zum Beispiel „Hab ich mir verdient“.',
        'Wie würdest du einem Freund antworten, der diesen Gedanken hat?',
        'Welche Geschichte erzählt dir dein Kopf über dich? Stimmt sie wirklich?',
        'Was würdest du heute tun, wenn deine Zweifel leiser wären?',
        'Welcher Gedanke darf heute mitfahren, ohne das Steuer zu bekommen?',
        'Was ist eine hilfreiche Antwort auf „Nur heute einmal“?'],
      eq: ['Welcher Gedanke hat sich heute am lautesten gemeldet?',
        'Konntest du heute einen Gedanken beobachten, statt ihm zu folgen? Wie war das?',
        'Welchen Gedanken hast du heute geglaubt, der sich später als falsch herausgestellt hat?',
        'Was hat dein Kopf heute über Cannabis erzählt? Was sagt deine Erfahrung?',
        'Wie hat sich „Ich habe den Gedanken, dass …“ heute angefühlt?',
        'Welcher hilfreiche Gedanke soll morgen mehr Platz bekommen?',
        'Ein Monat ist fast geschafft. Was sagst du dir dazu?']
    },
    {
      title: 'Gefühle aushalten',
      why: 'Viele kiffen gegen schwierige Gefühle an. Selbstmitgefühl (nach Kristin Neff) und die RAIN-Übung trainieren, Gefühle auszuhalten, ohne sie zu betäuben.',
      morning: { name: 'Selbstmitgefühl-Pause', steps: [
        [20, 'Setz dich hin. Denk an etwas, das dich gerade belastet. Nicht das Schwerste, etwas Mittleres.'],
        [40, 'Sag dir innerlich: Das ist gerade ein schwerer Moment. Spür, wo es im Körper sitzt.'],
        [40, 'Sag dir: Schwierigkeiten gehören zum Leben. Viele Menschen fühlen gerade ähnlich.'],
        [40, 'Leg eine Hand aufs Herz oder auf den Bauch. Spür die Wärme.'],
        [50, 'Sag dir: Möge ich freundlich zu mir sein. Möge ich mir geben, was ich gerade brauche.'],
        [20, 'Atme ein paar Mal ruhig. Diese Freundlichkeit nimmst du mit in den Tag.']] },
      evening: { name: 'RAIN', steps: [
        [30, 'Erinner dich an ein Gefühl von heute, das unangenehm war.'],
        [45, 'R wie Erkennen: Benenne es. Das ist Ärger. Das ist Traurigkeit.'],
        [45, 'A wie Annehmen: Lass es für einen Moment da sein, ohne es wegzumachen.'],
        [60, 'I wie Erforschen: Wo spürst du es im Körper? Was braucht dieses Gefühl?'],
        [60, 'N wie Nähren: Gib dir, was gebraucht wird. Einen freundlichen Satz, eine Hand aufs Herz.'],
        [30, 'Gefühle sind wie Wetter. Sie ziehen vorbei, auch die schweren.']] },
      mq: ['Welches Gefühl hast du früher am häufigsten mit Cannabis betäubt?',
        'Wie fühlst du dich gerade? Benenne es mit einem Wort.',
        'HALT-Check: Bist du gerade hungrig, wütend, einsam oder müde? Was brauchst du?',
        'Was würdest du einem guten Freund in deiner Lage sagen?',
        'Welche gesunde Art kennst du, Stress abzubauen?',
        'Welches Gefühl willst du heute bewusst zulassen, ohne wegzulaufen?',
        'Welchen freundlichen Satz sagst du dir heute?'],
      eq: ['Welches Gefühl war heute am stärksten? Was hat es ausgelöst?',
        'Wie bist du heute mit einem schwierigen Gefühl umgegangen?',
        'Warst du heute hart zu dir? Was hättest du stattdessen sagen können?',
        'Wann hast du heute Ruhe oder Freude gespürt?',
        'Was hat dein Körper dir heute gesagt?',
        'Welches Bedürfnis kam heute zu kurz? Wie erfüllst du es morgen?',
        'Was hast du diese Woche über deine Gefühle gelernt?']
    },
    {
      title: 'Neue Freuden',
      why: 'Verhaltensaktivierung: Wer gezielt angenehme Aktivitäten plant, füllt die Lücke, die Cannabis hinterlässt. Genießen ist trainierbar.',
      morning: { name: 'Genuss-Übung', steps: [
        [20, 'Nimm dir etwas Kleines: dein Getränk, ein Stück Obst oder einfach den Blick aus dem Fenster.'],
        [45, 'Schau es an, als hättest du es noch nie gesehen. Farben, Licht, Formen.'],
        [45, 'Riech daran oder spür die Temperatur. Lass dir Zeit.'],
        [45, 'Probier oder fühl ganz langsam. Was bemerkst du alles?'],
        [25, 'Genuss braucht Aufmerksamkeit, kein Cannabis. Wo kannst du heute noch etwas genießen?']] },
      evening: { name: 'Rückschau und Planen', steps: [
        [30, 'Setz dich hin und geh den Tag wie einen Film durch, vom Aufwachen bis jetzt.'],
        [60, 'Halte bei Momenten an, die gut waren oder dir Energie gegeben haben. Bleib kurz dort.'],
        [60, 'Bemerke auch, was dich Energie gekostet hat. Ohne Urteil.'],
        [60, 'Welche eine schöne Sache planst du morgen fest ein? Wann genau?'],
        [30, 'Stell dir vor, wie du das morgen machst. Wie fühlt es sich an?']] },
      mq: ['Was hat dir Spaß gemacht, bevor Cannabis eine große Rolle gespielt hat?',
        'Welche drei Aktivitäten geben dir Energie? Welche davon machst du heute?',
        'Was willst du heute zum ersten Mal seit Langem wieder tun?',
        'Mit wem könntest du diese Woche etwas unternehmen?',
        'Was kostet fast nichts und macht dir Freude?',
        'Wofür setzt du das gesparte Geld sinnvoll ein, auch für deine Schulden?',
        'Welche Bewegung tut dir gut? Wann machst du sie heute?'],
      eq: ['Was hast du heute gemacht, das dir Freude gemacht hat?',
        'Was hast du heute genossen? Beschreib es mit allen Sinnen.',
        'Von 0 bis 10: Wie viel Freude und wie viel Sinn hatte dein Tag?',
        'Welche Aktivität willst du fest in deine Woche einbauen?',
        'Was hat dich heute gelangweilt? Was wäre eine gute Alternative?',
        'Wie hat sich dein Geld diese Woche entwickelt?',
        'Halbzeit: Was ist in sechs Wochen besser geworden?']
    },
    {
      title: 'Werte',
      why: 'Werte aus der ACT geben Richtung, wenn die Motivation schwankt. Die Berg-Meditation stärkt das Gefühl, stabil zu bleiben, während innen viel los ist.',
      morning: { name: 'Werte-Kompass', steps: [
        [20, 'Setz dich hin und atme ruhig.'],
        [50, 'Stell dir vor, du bist 80 und schaust auf dein Leben zurück. Was soll man über dich sagen?'],
        [50, 'Welche Worte tauchen auf? Ehrlich, stark, liebevoll, frei, zuverlässig?'],
        [50, 'Wähle einen Wert für heute. Spür, wie er sich im Körper anfühlt.'],
        [20, 'Welche kleine Handlung heute passt zu diesem Wert?']] },
      evening: { name: 'Berg-Meditation', steps: [
        [30, 'Setz dich aufrecht hin wie ein Berg, fest auf dem Boden.'],
        [60, 'Stell dir einen Berg vor. Sein Fundament ist tief und stabil.'],
        [60, 'Über ihn ziehen Wetter, Jahreszeiten und Stürme. Der Berg bleibt.'],
        [60, 'Auch durch dich ziehen Gedanken, Gefühle und Verlangen. Du kannst stabil bleiben wie der Berg.'],
        [30, 'Atme ein paar Mal tief. Nimm diese Stabilität mit in die Nacht.']] },
      mq: ['Was ist dir in Beziehungen wirklich wichtig?',
        'Was ist dir bei Arbeit oder Ausbildung wichtig?',
        'Wie willst du mit deinem Körper und deiner Gesundheit umgehen?',
        'Welcher Wert ist durch den Konsum zu kurz gekommen?',
        'Welche kleine Handlung bringt dich heute deinen Werten näher?',
        'Wie hängt dein Umgang mit Geld mit deinen Werten zusammen?',
        'Welcher mutige Schritt würde dein zukünftiges Ich freuen?'],
      eq: ['Wo hast du heute nach deinen Werten gehandelt?',
        'Wo bist du heute von deinen Werten abgewichen? Was war da los?',
        'Was hat dich heute stabil wie ein Berg gemacht?',
        'Was hat dir heute Sinn gegeben?',
        'Welche Entscheidung heute war schwer, aber richtig?',
        'Wer ist dir wichtig, und wie hast du das heute gezeigt?',
        'Welcher Wert soll nächste Woche im Mittelpunkt stehen?']
    },
    {
      title: 'Nein sagen und Verbindung',
      why: 'Ablehnungstraining ist ein Baustein der CBT-Rückfallprävention. Gute Beziehungen schützen vor Rückfall, liebende Güte aus der MBRP stärkt sie von innen.',
      morning: { name: 'Nein üben', steps: [
        [20, 'Setz dich hin und atme ruhig.'],
        [50, 'Stell dir eine Situation vor, in der dir jemand etwas anbietet. Wo bist du, wer ist da?'],
        [50, 'Stell dir vor, wie du ruhig in die Augen schaust und klar sagst: Nein danke, ich rauche nicht mehr.'],
        [40, 'Wenn nachgehakt wird: Wiederhol es freundlich. Biete eine Alternative an oder wechsel das Thema.'],
        [30, 'Spür, wie es sich anfühlt, bei dir zu bleiben. Das ist Stärke.']] },
      evening: { name: 'Liebende Güte', steps: [
        [30, 'Setz dich bequem hin. Denk an einen Menschen, der dir gut tut.'],
        [50, 'Wünsch ihm innerlich: Mögest du glücklich sein. Mögest du gesund sein. Mögest du in Frieden leben.'],
        [50, 'Jetzt dir selbst: Möge ich glücklich sein. Möge ich gesund sein. Möge ich in Frieden leben.'],
        [50, 'Jetzt einem Menschen, mit dem es gerade schwierig ist. So gut es geht.'],
        [40, 'Und allen Menschen, die heute auch gegen eine Sucht kämpfen. Du bist nicht allein.']] },
      mq: ['Wer in deinem Umfeld kifft noch? Wie willst du mit diesen Kontakten umgehen?',
        'Schreib deinen Standardsatz, um Nein zu sagen. Kurz und klar.',
        'Wem kannst du offen sagen, dass du aufgehört hast?',
        'Welche Situation diese Woche könnte Druck von anderen bringen? Wie bereitest du dich vor?',
        'Welche Beziehung willst du stärken?',
        'Was brauchst du von deinen Freunden, und wie kannst du darum bitten?',
        'Wo musst du heute Grenzen setzen?'],
      eq: ['Gab es heute Druck von anderen? Wie lief es?',
        'Mit wem hast du heute echte Verbindung gespürt?',
        'Wem könntest du morgen eine Nachricht schreiben?',
        'Wie hat sich die Übung „Liebende Güte“ angefühlt?',
        'Welche Beziehung tut dir nicht gut? Was willst du daran ändern?',
        'Wofür bist du einem Menschen heute dankbar?',
        'Was hat sich diese Woche in deinem sozialen Leben verändert?']
    },
    {
      title: 'Stress anders lösen',
      why: 'Langsames Atmen mit etwa sechs Zügen pro Minute beruhigt das Nervensystem. Problemlösetraining ist Teil der CBT und ersetzt das alte Muster „Stress, also kiffen“.',
      morning: { name: 'Ruhiger Atem', steps: [
        [20, 'Setz dich aufrecht hin. Du atmest etwa sechs Mal pro Minute: 4 Sekunden ein, 6 Sekunden aus.'],
        [60, 'Ein, 2, 3, 4. Aus, 2, 3, 4, 5, 6. Mach in deinem Tempo weiter.'],
        [60, 'Atme durch die Nase ein und langsam durch den Mund aus, als würdest du eine Kerze sanft flackern lassen.'],
        [60, 'Spür, wie der Körper mit jedem langen Ausatmen ruhiger wird.'],
        [20, 'Diese Atmung kannst du in jedem stressigen Moment eine Minute lang nutzen.']] },
      evening: { name: 'Problem lösen in 5 Schritten', steps: [
        [30, 'Nimm ein Problem, das dich gerade stresst.'],
        [45, 'Erstens: Beschreib es in einem Satz. Was genau ist das Problem?'],
        [45, 'Zweitens: Sammle Lösungsideen, auch verrückte. Nicht bewerten.'],
        [45, 'Drittens: Wähle die Idee mit dem besten Verhältnis von Aufwand und Wirkung.'],
        [45, 'Viertens: Was ist der allererste kleine Schritt? Wann machst du ihn?'],
        [30, 'Fünftens: Später prüfst du, ob es geholfen hat. Probleme lösen wird mit Übung leichter.']] },
      mq: ['Was stresst dich gerade am meisten?',
        'Was davon kannst du beeinflussen, und was nicht?',
        'Wie hast du früher Stress mit Cannabis „gelöst“? Was war der Preis?',
        'Welche drei gesunden Strategien gegen Stress nutzt du diese Woche?',
        'Welche Aufgabe schiebst du vor dir her? Was ist der kleinste erste Schritt?',
        'Wie baust du heute Pausen ein?',
        'Gibt es ein Geld- oder Schuldenthema, das du heute angehen kannst? Was ist der erste Schritt?'],
      eq: ['Was hat dich heute gestresst, und wie hast du reagiert?',
        'Hast du heute die ruhige Atmung genutzt? Wie hat sie gewirkt?',
        'Welchen kleinen Schritt bei einem Problem hast du heute gemacht?',
        'Was hat dir heute Ruhe gegeben?',
        'Was lässt du heute Abend bewusst los, bis morgen?',
        'Was hat heute unter Stress besser geklappt als früher?',
        'Was hast du diese Woche über deinen Umgang mit Stress gelernt?']
    },
    {
      title: 'Schlaf und Körper',
      why: 'Elemente der kognitiven Verhaltenstherapie bei Schlaflosigkeit (CBT-I): fester Rhythmus, Tageslicht am Morgen, ein Ritual am Abend. Schlechter Schlaf gilt als Rückfallrisiko.',
      morning: { name: 'Körper wecken', steps: [
        [20, 'Stell dich hin, Füße hüftbreit.'],
        [40, 'Streck die Arme langsam über den Kopf und atme tief ein. Beim Ausatmen sinken lassen. Dreimal.'],
        [40, 'Roll die Schultern langsam nach hinten, dann nach vorne.'],
        [40, 'Neig dich sanft zur Seite, links und rechts, und atme in die Flanke.'],
        [40, 'Klopf mit lockeren Händen Arme, Beine und Brust ab.'],
        [20, 'Geh heute früh für ein paar Minuten ins Tageslicht. Das stabilisiert deinen Schlafrhythmus.']] },
      evening: { name: 'Einschlaf-Atmung', steps: [
        [30, 'Leg dich ins Bett, Licht gedimmt. Gleich legst du das Handy zur Seite.'],
        [60, 'Atme 4 Sekunden ein und 6 bis 8 Sekunden aus. Das lange Ausatmen beruhigt.'],
        [60, 'Mit jedem Ausatmen sinkt der Körper ein Stück tiefer in die Matratze.'],
        [60, 'Wenn Gedanken kommen, leg sie auf einen Stapel für morgen.'],
        [60, 'Du musst nicht einschlafen. Ruhen reicht. Der Schlaf kommt von allein.']] },
      mq: ['Wann bist du heute aufgestanden, und wann gehst du heute schlafen?',
        'Wie war deine Nacht (0 bis 10)? Was hat geholfen oder gestört?',
        'Wann gehst du heute ins Tageslicht?',
        'Wie bewegst du dich heute?',
        'Wie viel Koffein trinkst du, und bis wann?',
        'Was isst du heute, das dir gut tut?',
        'Wie hat sich dein Körper seit dem Aufhören verändert?'],
      eq: ['Wie sieht dein Ritual für die Stunde vor dem Schlafen aus?',
        'Wann legst du heute das Handy weg?',
        'Wie hat sich dein Körper heute angefühlt?',
        'Was beschäftigt dich noch? Schreib es auf, damit es bis morgen hier wartet.',
        'Was hat dir heute Energie gegeben?',
        'Wie haben sich Schlaf und Träume in den letzten Wochen verändert?',
        'Was willst du für einen guten Schlafrhythmus beibehalten?']
    },
    {
      title: 'Risiken vorausplanen',
      why: 'Rückfallprävention nach Marlatt: scheinbar harmlose Entscheidungen erkennen, die Balance zwischen Müssen und Wollen halten und einen Plan für Ausrutscher haben.',
      morning: { name: 'Zukunfts-Probe', steps: [
        [20, 'Setz dich hin und atme ruhig.'],
        [50, 'Stell dir eine riskante Situation in den nächsten Wochen vor: eine Party, einen Streit, einen harten Tag.'],
        [50, 'Sieh dich, wie du die ersten Anzeichen bemerkst: Gedanken, Körper, Situation.'],
        [50, 'Sieh dich, wie du deinen Plan umsetzt: SOBER-Pause, Nein sagen, gehen, jemanden anrufen.'],
        [20, 'Spür, wie es ist, diese Situation gut gemeistert zu haben.']] },
      evening: { name: 'Urge Surfing vertieft', steps: [
        [20, 'Setz dich hin. Atme ruhig.'],
        [60, 'Ruf ein Verlangen wach und beobachte es als Welle: Anfang, Anstieg, Höhepunkt.'],
        [60, 'Atme in die Stelle, wo es am stärksten ist. Werde neugierig, statt dagegen anzukämpfen.'],
        [60, 'Bemerke den Moment, in dem es nachlässt. Jede Welle bricht irgendwann.'],
        [40, 'Du bist inzwischen geübt im Surfen. Vertrau dieser Fähigkeit.']] },
      mq: ['Welche „harmlosen“ Entscheidungen könnten dich schleichend zurückführen, zum Beispiel kurz bei alten Freunden vorbeischauen?',
        'Was steht in den nächsten Wochen an, das riskant werden könnte? Wie planst du es?',
        'Wie ist dein Verhältnis von Müssen und Wollen im Alltag? Was kannst du ausgleichen?',
        'Woran würdest du merken, dass du Richtung Konsum rutschst? Nenne drei Warnzeichen.',
        'Was ist dein Plan, falls ein Ausrutscher passiert? Erste Stunde, erster Tag.',
        'Wer gehört zu deinem Notfall-Team?',
        'Welche Belohnung gönnst du dir für die drei Monate?'],
      eq: ['Welche Entscheidung heute hat dich geschützt?',
        'Hast du heute ein Warnzeichen bemerkt? Was hast du getan?',
        'Wie war heute dein Gleichgewicht zwischen Pflichten und Dingen für dich?',
        'Was würdest du deinem Ich vom ersten Tag erzählen?',
        'Welche Strategie aus den letzten Wochen hilft dir am meisten?',
        'Was ist in deinem Notfallplan noch unklar?',
        'Was hast du in elf Wochen über Rückfallprävention gelernt?']
    },
    {
      title: 'Wer du jetzt bist',
      why: 'Ein klares Bild von dir ohne Konsum festigt die Veränderung. Dankbarkeitsübungen stärken nachweislich das Wohlbefinden.',
      morning: { name: 'Zukunfts-Ich', steps: [
        [20, 'Setz dich hin und atme ruhig.'],
        [50, 'Stell dir dich in einem Jahr vor, weiterhin konsumfrei. Wo bist du, wie siehst du aus?'],
        [50, 'Wie fühlt sich dein Alltag an? Deine Beziehungen, dein Geld, dein Kopf?'],
        [50, 'Was würde dein Zukunfts-Ich dir heute sagen?'],
        [20, 'Nimm diesen Satz mit in den Tag.']] },
      evening: { name: 'Dankbarer Rückblick', steps: [
        [30, 'Setz dich bequem hin.'],
        [60, 'Denk an den Anfang deines Weges. Wie ging es dir damals?'],
        [60, 'Denk an die schwersten Tage. Du bist durch sie hindurchgegangen.'],
        [60, 'Denk an alles, was gewachsen ist: Klarheit, Schlaf, Geld, Selbstvertrauen.'],
        [40, 'Bedank dich innerlich bei dir selbst. Du hast das gemacht.']] },
      mq: ['Wer bist du ohne Cannabis? Beschreib dich in drei Sätzen.',
        'Schreib einen kurzen Brief von deinem Ich in einem Jahr an dich heute.',
        'Was willst du nach diesen 90 Tagen beibehalten: morgens, abends, in Krisen?',
        'Welches Ziel setzt du dir für die nächsten drei Monate?',
        'Wie lässt du das gesparte Geld weiter für dich arbeiten?',
        'Wem möchtest du von deinem Weg erzählen?',
        'Was ist dein Versprechen an dich selbst?'],
      eq: ['Worauf bist du in diesen Wochen am meisten stolz?',
        'Was war die wichtigste Erkenntnis der letzten drei Monate?',
        'Was hat sich in deinem Leben konkret verbessert?',
        'Welche Übung willst du weiter regelmäßig machen?',
        'Wofür bist du auf diesem Weg dankbar?',
        'Was brauchst du, um auch die nächsten Monate stabil zu bleiben?',
        'Zwölf Wochen: Welche Veränderung an dir überrascht dich am meisten?']
    },
    {
      title: 'Dranbleiben',
      why: 'Nach einigen Monaten taucht oft der Gedanke auf, „kontrolliert“ wieder zu konsumieren. Wer abhängig war, rutscht dabei häufig schnell in alte Muster. Diese Woche schaut ehrlich auf diesen Gedanken, bevor er handelt.',
      morning: { name: 'Den Gedanken surfen', steps: [
        [20, 'Setz dich aufrecht hin und atme ruhig.'],
        [45, 'Lass den Gedanken auftauchen: Vielleicht könnte ich ja ab und zu. Bemerke ihn nur.'],
        [45, 'Wo im Körper zieht er? Welche Gefühle bringt er mit: Neugier, Sehnsucht, Langeweile?'],
        [45, 'Spiel den Film zu Ende: das erste Mal, das zweite Mal, die Woche danach. Wie geht er realistisch weiter?'],
        [30, 'Atme aus. Der Gedanke darf da sein. Entscheiden tust du, nicht er.']] },
      evening: { name: 'Rückfall-Landkarte', steps: [
        [30, 'Setz dich bequem hin. Du gehst gleich deine persönliche Landkarte durch.'],
        [50, 'Frühe Warnzeichen: schlechter Schlaf, Rückzug, Gedanken wie „ich hab es im Griff“. Welche kennst du?'],
        [50, 'Riskante Orte, Menschen und Zeiten. Welche davon tauchen gerade wieder auf?'],
        [50, 'Deine Schutzfaktoren: Menschen, Routinen, Gründe. Welcher davon braucht gerade Pflege?'],
        [40, 'Atme tief ein und aus. Du kennst den Weg jetzt besser als je zuvor.']] },
      mq: ['Hast du schon mal gedacht, du könntest kontrolliert konsumieren? Was ist früher passiert, als du es versucht hast?',
        'Was würdest du verlieren, wenn du wieder anfängst? Zähl konkret auf.',
        'Welche deiner Routinen schützt dich am meisten? Wie hältst du sie diese Woche?',
        'Woran merkst du, dass du dich zu sicher fühlst?',
        'Welches neue Ziel gibt deinem Alltag gerade Richtung?',
        'Wen kannst du diese Woche einweihen oder um Unterstützung bitten?',
        'Was ist dein Versprechen an dich selbst?'],
      eq: ['Welche Warnzeichen hast du heute bei dir bemerkt, wenn überhaupt?',
        'Was hat dich heute stabil gehalten?',
        'Hat sich der Gedanke ans Wiederanfangen gemeldet? Was hast du ihm geantwortet?',
        'Wofür bist du heute dankbar, das ohne Cannabis möglich war?',
        'Was willst du in deinem Leben noch aufbauen?',
        'Wie geht es deinem Schlaf, deinem Geld und deinen Beziehungen gerade?',
        'Was nimmst du aus dieser Woche mit in die nächsten Monate?']
    }
  ],
  sources: [
    ['Bowen et al. 2014, JAMA Psychiatry: Achtsamkeitsbasierte Rückfallprävention (MBRP)', 'https://pubmed.ncbi.nlm.nih.gov/24647726/'],
    ['Gates et al. 2016, Cochrane Review: Psychosoziale Interventionen bei Cannabisstörungen', 'https://www.cochrane.org/evidence/CD005336_psychosocial-interventions-cannabis-use-disorder'],
    ['CANDIS: kognitiv-verhaltenstherapeutisches Programm für Cannabisstörungen (TU Dresden)', 'https://clinicaltrials.gov/study/NCT00673647'],
    ['Schlaf in den ersten Wochen der Cannabis-Abstinenz (2023)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10691527/'],
    ['Balban et al. 2023, Cell Reports Medicine: Seufzer-Atmung senkt Stress am stärksten', 'https://pubmed.ncbi.nlm.nih.gov/36630953/']
  ]
};

// ---------- Üben: Material für die Werkzeuge ----------
// Stimmungen, nach denen „Üben“ filtert
const TAGS = [['verlangen', 'Verlangen'], ['schlaf', 'Schlaf'], ['angst', 'Angst'], ['langeweile', 'Langeweile'], ['wut', 'Wut'], ['einsam', 'Einsam']];

// Atem-Pacer: [Name, [[Phase, Sekunden]], Hinweis]
const PACE = {
  seufzer: ['Seufzer', [['Ein', 2], ['Nachatmen', 1], ['Aus', 6]], 'Zweimal ein, lang aus. Senkt Stress am schnellsten.'],
  ruhe: ['4-6', [['Ein', 4], ['Aus', 6]], 'Langes Ausatmen bremst den Puls.'],
  box: ['Box', [['Ein', 4], ['Halten', 4], ['Aus', 4], ['Halten', 4]], 'Gleichmäßig, gut gegen Gedankenrasen.'],
  schlaf: ['4-7-8', [['Ein', 4], ['Halten', 7], ['Aus', 8]], 'Zum Einschlafen.']
};

// Meditationsbibliothek: kurze, gesprochene Anleitungen [Sekunden, Satz]
const LIB = [
  { id: 'welle', name: 'Welle reiten', sub: 'Verlangen beobachten statt bekämpfen', tags: ['verlangen'], steps: [
    [25, 'Setz dich hin. Du musst nichts tun und nichts entscheiden. Nur beobachten.'],
    [40, 'Wo im Körper sitzt das Verlangen? Brust, Bauch, Hände, Mund?'],
    [40, 'Wie fühlt es sich an? Druck, Ziehen, Unruhe? Gib ihm ein Wort.'],
    [60, 'Atme dorthin. Das Gefühl ist eine Welle, dein Atem das Brett.'],
    [60, 'Vielleicht steigt die Welle noch. Okay. Du bleibst oben.'],
    [60, 'Merk, wie sie sich verändert. Nichts bleibt gleich.'],
    [30, 'Die Welle wird kleiner. Du bist geritten, ohne zu konsumieren.']] },
  { id: 'sinne', name: '5-4-3-2-1', sub: 'Mit allen Sinnen zurück ins Jetzt', tags: ['angst', 'verlangen'], steps: [
    [30, 'Schau dich um. Fünf Dinge, die du siehst.'], [30, 'Vier Dinge, die du fühlst. Stoff, Boden, deine Hände.'],
    [30, 'Drei Dinge, die du hörst.'], [25, 'Zwei Dinge, die du riechst.'], [20, 'Eine Sache, die du schmeckst.'],
    [20, 'Du bist hier. In diesem Raum, in diesem Moment.']] },
  { id: 'kalt', name: 'Kalte Hände', sub: 'Kälte bremst den Körper sofort', tags: ['verlangen', 'wut', 'angst'], steps: [
    [15, 'Geh zum Waschbecken. Kaltes Wasser an.'], [40, 'Hände und Handgelenke unters kalte Wasser. Spür nur die Kälte.'],
    [30, 'Kaltes Wasser ins Gesicht. Lang ausatmen.'], [25, 'Abtrocknen. Merk, wie der Puls ruhiger wird.']] },
  { id: 'stopp', name: 'Stopp', sub: 'Wenn Wut übernehmen will', tags: ['wut'], steps: [
    [20, 'Stopp. Halt an, was du gerade tust.'], [40, 'Drei langsame Atemzüge. Aus länger als ein.'],
    [50, 'Wo sitzt die Wut im Körper? Was will sie dir sagen?'], [40, 'Was brauchst du gerade wirklich? Nicht die Wut, sondern du.'],
    [30, 'Mach weiter. Mit einem Schritt, den du später gut findest.']] },
  { id: 'herz', name: 'Hand aufs Herz', sub: 'Freundlich zu dir, wenn es schwer ist', tags: ['einsam', 'angst'], steps: [
    [30, 'Eine Hand auf die Brust, eine auf den Bauch. Spür die Wärme.'], [40, 'Sag dir: Das ist gerade schwer.'],
    [40, 'Anderen geht es auch so. Du bist damit nicht allein.'], [60, 'Ich darf freundlich zu mir sein. Atme in die Wärme deiner Hände.'],
    [45, 'Was würdest du einem guten Freund jetzt sagen? Sag es dir selbst.'], [15, 'Bleib noch einen Moment so.']] },
  { id: 'allein', name: 'Allein, nicht einsam', sub: 'Einsamkeit aushalten, ohne sie zu betäuben', tags: ['einsam'], steps: [
    [30, 'Setz dich hin. Du bist gerade allein. Das darf so sein.'],
    [45, 'Wie fühlt sich das Alleinsein im Körper an? Leere, Enge, Schwere? Such die Stelle.'],
    [60, 'Atme dorthin, ohne es wegzumachen. Früher hat Kiffen dieses Gefühl gedämpft. Jetzt lernst du, es zu halten.'],
    [60, 'Sag dir leise: Ich bin allein, aber ich bin bei mir.'],
    [60, 'Leg eine Hand auf die Brust. Spür deinen Herzschlag. Jemand ist hier: du.'],
    [45, 'Denk an einen Menschen, bei dem du dich gesehen gefühlt hast. Lass die Wärme kurz zu.'],
    [45, 'Einsamkeit ist ein Signal: Du brauchst Verbindung. Was ist ein kleiner Schritt dahin, heute oder morgen?'],
    [20, 'Atme aus. Das Gefühl war da, und du bist geblieben.']] },
  { id: 'verbunden', name: 'Verbunden', sub: 'Gegen das Gefühl, allein zu sein', tags: ['einsam'], steps: [
    [30, 'Denk an einen Menschen, der dir gut tut. Sieh ihn vor dir.'], [60, 'Wünsch ihm still: Mögest du gesund sein. Mögest du Ruhe finden.'],
    [60, 'Jetzt dir selbst: Möge ich gesund sein. Möge ich Ruhe finden.'], [60, 'Denk an all die Menschen, die gerade auch aufhören. Es sind Tausende.'],
    [60, 'Wünsch ihnen: Mögt ihr es schaffen.'], [30, 'Du gehörst dazu. Du bist nicht allein.']] },
  { id: 'spaziergang', name: 'Neugier-Spaziergang', sub: 'Raus, langsam, alles neu sehen', tags: ['langeweile', 'verlangen'], steps: [
    [60, 'Geh los, langsamer als sonst. Spür jeden Schritt.'], [120, 'Such fünf Farben, die dir sonst nicht auffallen.'],
    [120, 'Was ist das leiseste Geräusch, das du findest?'], [120, 'Spür die Luft auf der Haut. Temperatur, Wind.'],
    [90, 'Such etwas, das du auf diesem Weg noch nie bemerkt hast.'], [30, 'Bleib stehen. Drei Atemzüge. Dann zurück.']] },
  { id: 'bissen', name: 'Ein Bissen', sub: 'Essen, als wäre es das erste Mal', tags: ['langeweile'], steps: [
    [30, 'Nimm ein kleines Stück Essen. Eine Nuss, ein Stück Schokolade.'], [40, 'Schau es an, als hättest du so etwas nie gesehen.'],
    [30, 'Riech daran. Was passiert im Mund?'], [40, 'Leg es auf die Zunge, ohne zu kauen.'],
    [60, 'Jetzt ganz langsam kauen. Wie verändert sich der Geschmack?'], [30, 'Schluck bewusst. Spür nach.']] },
  { id: 'geraeusche', name: 'Geräusche', sub: 'Hören, ohne zu bewerten', tags: ['angst', 'schlaf'], steps: [
    [30, 'Augen zu. Lass die Ohren weit werden.'], [60, 'Hör auf die entferntesten Geräusche.'], [60, 'Jetzt die nahen. Im Raum, in deinem Körper.'],
    [60, 'Lass Geräusche kommen und gehen, ohne sie zu benennen.'], [90, 'Gedanken sind auch nur Geräusche. Sie kommen, sie gehen.'],
    [30, 'Spür die Stille zwischen den Geräuschen.']] },
  { id: 'schuetteln', name: 'Schütteln und Landen', sub: 'Unruhe rausschütteln', tags: ['wut', 'angst', 'verlangen'], steps: [
    [10, 'Steh auf.'], [45, 'Schüttel die Hände aus, dann Arme, dann Beine. Ruhig wild.'], [40, 'Jetzt den ganzen Körper. Leicht hüpfen, alles locker.'],
    [15, 'Stopp. Steh still.'], [45, 'Spür das Kribbeln. Die Energie in dir.'], [15, 'Lang ausatmen. Gelandet.']] },
  { id: 'baum', name: 'Baum', sub: 'Stehen bleiben, wenn es stürmt', tags: ['angst', 'verlangen'], steps: [
    [30, 'Steh oder sitz aufrecht. Spür die Füße.'], [60, 'Aus deinen Füßen wachsen Wurzeln, tief in die Erde.'],
    [60, 'Dein Rücken ist ein Stamm. Aufrecht, ruhig, getragen.'], [60, 'Gedanken und Gefühle sind Wind in den Blättern. Der Stamm bleibt.'],
    [60, 'Lass ruhig Wind kommen. Ein Verlangen, eine Sorge. Du stehst.'], [60, 'Wie ein Baum. Jeden Tag ein Ring mehr.'], [20, 'Augen auf. Nimm die Ruhe mit.']] },
  { id: 'stille', name: 'Stille', sub: '10 Minuten, Gong alle 2 Minuten', tags: ['angst'], steps: [
    [15, 'Setz dich. Ab jetzt nur Stille und alle zwei Minuten ein Gong.'], [120, 'Stille.'], [120, 'Stille.'], [120, 'Stille.'], [120, 'Stille.'], [105, 'Stille.']] },
  { id: 'shuffle', name: 'Kognitives Shuffeln', sub: 'Zufällige Bilder, bis der Kopf abschaltet', tags: ['schlaf'], shuffle: true },
  { id: 'atem478', name: '4-7-8 Einschlafen', sub: 'Dunkel, langsam, mit Rauschen', tags: ['schlaf'], pacer: 'schlaf' }
];
// Wörter fürs kognitive Shuffeln: neutral, bildhaft, ohne Zusammenhang
const SHUFFLE = ['Leuchtturm', 'Erdbeere', 'Fahrrad', 'Wolke', 'Teekanne', 'Giraffe', 'Bleistift', 'Brücke', 'Muschel', 'Kastanie', 'Zelt', 'Regenschirm',
  'Kompass', 'Apfel', 'Segelboot', 'Feder', 'Laterne', 'Igel', 'Gitarre', 'Kerze', 'Pinguin', 'Schneeflocke', 'Treppe', 'Ananas', 'Ballon', 'Fuchs', 'Mühle', 'Tasse'];

// Nein-Simulator: Szenen mit drei Runden, Antworten [Text, 0–2, Rückmeldung]
const NEIN = [
  { t: 'Der Kumpel', who: 'Kumpel', rounds: [
    { m: 'Ey, kommst du später rum? Hab was richtig Gutes da.', o: [
      ['Nee, ich hab aufgehört. Aber auf ne Runde Zocken hätte ich Bock.', 2, 'Klar und mit Alternative. So bleibt die Freundschaft, nicht das Kiffen.'],
      ['Heute nicht, bin müde.', 1, 'Geht, aber eine Ausrede lädt zum Nachfragen morgen ein.'],
      ['Mal sehen …', 0, '„Mal sehen“ hört er als Ja.']] },
    { m: 'Aufgehört? Seit wann das denn. Einer geht doch immer.', o: [
      ['Seit ein paar Wochen. Und genau „einer“ ist mein Problem.', 2, 'Ehrlich, ohne Rechtfertigung. Mehr musst du nicht erklären.'],
      ['Lass mal, ist kompliziert.', 1, 'Okay, aber er wird weiter bohren.'],
      ['Ja, vielleicht hast du recht …', 0, 'Hier kippt es. Du musst nicht überzeugt werden.']] },
    { m: 'Alter, du bist langweilig geworden.', o: [
      ['Kann sein. Fühlt sich trotzdem gut an. Zocken morgen?', 2, 'Humor plus Angebot. Du lässt dich nicht provozieren.'],
      ['…', 1, 'Schweigen ist okay. Du schuldest niemandem eine Antwort.'],
      ['Und du bist ein Arsch.', 0, 'Verständlich. Aber Streit ist ein klassischer Auslöser.']] }] },
  { t: 'Die Party', who: 'Jemand auf der Party', rounds: [
    { m: 'Hier, zieh mal.', o: [
      ['Nein danke, bin raus.', 2, 'Kurz, klar, freundlich. Mehr braucht es nicht.'],
      ['Später vielleicht.', 1, 'Verschiebt das Nein nur.'],
      ['Ich halt ihn mal kurz.', 0, 'Ihn zu halten ist ein halber Zug. Lass ihn weitergehen.']] },
    { m: 'Komm schon, ist doch Party.', o: [
      ['Ja, und ich hab trotzdem Spaß. Ich hol mir was zu trinken.', 2, 'Du gehst aus der Situation raus. Genau richtig.'],
      ['Ich muss morgen früh raus.', 1, 'Funktioniert, aber du musst dich nicht begründen.'],
      ['Na gut, einmal.', 0, 'Hier beginnt „einmal“. Was hilft: weggehen.']] },
    { m: 'Seit wann bist du so?', o: [
      ['Seit es mir besser geht.', 2, 'Stark. Und wahr.'],
      ['Weiß nicht, ist so ne Phase.', 1, 'Klein machen geht. Du darfst aber dazu stehen.'],
      ['Ach egal, gib her.', 0, 'Gruppendruck ist echt. Nächstes Mal: früher gehen oder mit jemandem, der Bescheid weiß.']] }] },
  { t: 'Zahltag und Online-Shop', who: 'Shop', rounds: [
    { m: 'Zahltag-Special: 15 % auf alles, nur heute.', o: [
      ['(Mail löschen, Newsletter abbestellen)', 2, 'Genau. Was nicht ankommt, musst du nicht aushalten.'],
      ['(Mail ungelesen lassen)', 1, 'Okay, aber sie bleibt da und wartet.'],
      ['(Kurz reinschauen)', 0, 'Reinschauen ist der erste Schritt in den Warenkorb.']] },
    { m: 'Dein Warenkorb wartet noch auf dich.', o: [
      ['(Konto beim Shop löschen)', 2, 'Stärkster Zug. Ohne Konto wird aus einem Klick eine halbe Stunde.'],
      ['(Shop-App vom Handy löschen)', 1, 'Gut. Das Konto gibt es aber noch.'],
      ['(Warenkorb nur ansehen)', 0, 'Ansehen macht Lust. Schließen und rausgehen.']] },
    { m: 'Letzte Chance: Angebot endet um Mitternacht.', o: [
      ['Das Geld ist schon auf meinem Sparkonto.', 2, 'Zahltag-Plan umgesetzt. Was weg ist, kann nicht ausgegeben werden.'],
      ['Ich warte bis morgen und schau dann.', 1, 'Besser als jetzt. Morgen ist das Verlangen meist kleiner.'],
      ['Na gut, nur eine kleine Bestellung.', 0, 'Auch die kleinste Bestellung ist eine. Spul den Film zu Ende.']] }] },
  { t: 'Die Stimme im Kopf', who: 'Deine innere Stimme', rounds: [
    { m: 'Harter Tag. Du hast dir was verdient.', o: [
      ['Stimmt. Einen guten Abend. Ohne.', 2, 'Du gibst dem Bedürfnis recht, aber nicht dem Mittel.'],
      ['Halt die Klappe.', 1, 'Kämpfen kostet Kraft. Bemerken reicht: „Ah, der Gedanke wieder.“'],
      ['Vielleicht hast du recht.', 0, 'Die Stimme klingt immer vernünftig. Hör sie, folg ihr nicht.']] },
    { m: 'Nur heute. Morgen hörst du wieder auf.', o: [
      ['Kenn ich. Ich spul den Film zu Ende.', 2, 'Genau. Morgen fühlt sich „nur heute“ ganz anders an.'],
      ['Ich warte 20 Minuten und entscheide dann.', 1, 'Gut. Verlangen sinkt meist in dieser Zeit.'],
      ['Einmal ist ja kein Rückfall.', 0, 'Einmal ist meistens der Anfang vom nächsten Mal.']] },
    { m: 'Du hältst das eh nicht durch.', o: [
      ['Ich muss nur heute durchhalten. Und heute schaffe ich.', 2, 'Ein Tag ist machbar. Daraus werden Wochen.'],
      ['Mal sehen.', 1, 'Gib dir mehr Kredit. Du bist schon weit gekommen.'],
      ['Stimmt wahrscheinlich.', 0, 'Das ist die Sucht, die spricht. Schau auf deine Tage.']] }] }
];

// Craving-Rad: kleine Sofort-Aktionen (dazu kommen deine eigenen unter Ich)
const WHEEL = ['20 Liegestütze', 'Kalt duschen', 'Ein Glas Wasser, ganz langsam', '10 Minuten raus, egal wohin', 'Ein Lied laut mitsingen',
  'Jemandem eine Sprachnachricht schicken', 'Eine Ecke aufräumen', 'Etwas Scharfes oder Saures essen', 'Zähne putzen', 'Fünfmal die Treppe hoch',
  'Ein Foto von etwas Schönem machen', 'Seufzer-Atmung, 1 Minute'];

// Ketten-Baukasten (Verhaltensanalyse): pro Glied Auswahl und Ideen, wie man es bricht
const CHAIN = [
  { k: 'Situation', q: 'Wann wird es eng?', o: ['Zahltag', 'Feierabend allein', 'Wochenende ohne Plan', 'Nach Streit', 'Freunde kiffen', 'Kann nicht schlafen', 'Stress bei der Arbeit'],
    fix: ['Den Abend vorher planen', 'Nicht allein bleiben, jemanden treffen', 'Direkt nach Feierabend Sport'] },
  { k: 'Gedanke', q: 'Was sagt dein Kopf dann?', o: ['Hab ich mir verdient', 'Nur einmal', 'Sonst halte ich das nicht aus', 'Ist eh egal', 'Sonst schlafe ich nicht'],
    fix: ['Den Film zu Ende spielen', 'Den Gedanken nur bemerken: „Ah, der wieder“', 'Mir sagen: Einmal ist nie einmal'] },
  { k: 'Gefühl', q: 'Was fühlst du?', o: ['Leere', 'Druck', 'Wut', 'Traurigkeit', 'Unruhe', 'Einsamkeit'],
    fix: ['Welle reiten, 6 Minuten', 'Seufzer-Atmung', 'Jemanden anrufen'] },
  { k: 'Handlung', q: 'Was tust du dann?', o: ['Online bestellen', 'Zu Freunden fahren', 'Reste suchen', 'Rumsitzen und grübeln'],
    fix: ['Shop-Konto löschen', '20 Minuten warten, dann neu entscheiden', 'Raus aus der Wohnung'] },
  { k: 'Folge', q: 'Und am Ende?', o: ['Konsum', 'Schlechtes Gewissen', 'Abend verloren', 'Schlecht geschlafen'] }
];

// Abendplan: Ideen für den Abend
const EVENING = ['Sport', 'Kochen', 'Freunde treffen', 'Spazieren', 'Serie mit Tee', 'Zocken', 'Lesen', 'Musik', 'Baden oder Duschen', 'Früh ins Bett', 'Aufräumen', 'Telefonieren'];

// Wertekarten (ACT): was dir im Leben wichtig ist
const VALUES = ['Freiheit', 'Gesundheit', 'Familie', 'Freundschaft', 'Kreativität', 'Ehrlichkeit', 'Abenteuer', 'Ruhe', 'Lernen', 'Verlässlichkeit',
  'Humor', 'Mut', 'Unabhängigkeit', 'Liebe', 'Natur', 'Erfolg', 'Für andere da sein', 'Spaß', 'Selbstrespekt', 'Klarheit'];

// Mythen-Quiz: [Aussage, stimmt?, Erklärung]
const QUIZ = [
  ['Von Cannabis wird man nicht abhängig.', false, 'Etwa jede zehnte Person, die kifft, wird abhängig. Bei täglichem Konsum deutlich mehr.'],
  ['Einen Cannabis-Entzug gibt es nicht.', false, 'Rund die Hälfte der regelmäßig Konsumierenden bekommt Entzugssymptome: Reizbarkeit, Unruhe, schlechter Schlaf.'],
  ['Am härtesten sind meist die Tage 2 bis 6.', true, 'Dann sind die Symptome für viele am stärksten. Danach wird es spürbar leichter.'],
  ['Wilde Träume nach dem Aufhören sind ein schlechtes Zeichen.', false, 'THC unterdrückt den Traumschlaf. Ohne holt das Gehirn ihn nach. Ein Zeichen, dass es sich erholt.'],
  ['Schlafprobleme können ein paar Wochen dauern.', true, 'Schlaf braucht oft am längsten. Feste Zeiten und der Schlafmodus helfen.'],
  ['Ein Ausrutscher heißt: alles umsonst.', false, 'Ausrutscher sind häufig. Entscheidend ist, wie schnell du weitermachst. Deine Tage bleiben.'],
  ['Verlangen wird immer stärker, bis man nachgibt.', false, 'Verlangen kommt in Wellen und flacht meist nach einigen Minuten wieder ab.'],
  ['Bewegung kann Entzug und Verlangen lindern.', true, 'Sport hebt die Stimmung, verbessert den Schlaf und lenkt ab. Schon 10 Minuten zählen.'],
  ['Ein paar Bier statt Gras sind eine gute Lösung.', false, 'Das verschiebt das Problem nur. Alkohol senkt außerdem die Hemmschwelle für Rückfälle.'],
  ['Mit Gras schlafe ich besser.', false, 'Einschlafen geht schneller, aber die Schlafqualität leidet und du brauchst immer mehr.'],
  ['Nach ein paar Wochen ohne denken viele klarer.', true, 'Gedächtnis und Konzentration erholen sich bei vielen schon innerhalb weniger Wochen.'],
  ['Wer aufhört, muss auch seine Freunde aufgeben.', false, 'Nicht unbedingt. Oft reicht es, andere Treffen vorzuschlagen und klar Nein zu sagen. Übe es im Nein-Training.']
];
