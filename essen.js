'use strict';
// Ernährungs- und Einkaufsplan: zwei Wochen im Wechsel. Woche A beginnt am Montag, 14.12.2026.
// Haupteinkauf Aldi am Samstag vor der Woche, Nachkauf Rewe am Mittwoch. Kochtage: Sonntag davor und Mittwoch.
const FOOD = {
  startA: '2026-12-14',
  rules: ['3 Mahlzeiten + 1 Snack, nach der Uhr essen, nicht nach Hunger. Kleine Portion ist okay, ausfallen lassen nicht.',
    'Jede Mahlzeit: eine Proteinquelle und etwas Grünes.', 'Kaffee zum oder nach dem Frühstück, nicht statt. Nach 14 Uhr keinen mehr.',
    'Chips, Kekse und Süßes in Großpackungen gar nicht erst kaufen.'],
  // je Tag Mo–So: [Frühstück, Mittag, Abend, Snack]
  weeks: {
    A: { title: 'Dal und Pasta e ceci', days: [
      ['2 harte Eier + Vollkornbrötchen + Mandarine (mitnehmen)', 'Dal mit Reis (Dose)', 'Dal mit Reis', 'Apfel + Handvoll Nüsse'],
      ['Brötchen mit Avocado + Spiegelei', 'Dal mit Reis', 'Tofu-Gemüse-Pfanne mit Reis (2 Portionen)', 'Joghurt mit Honig + Nüssen'],
      ['Rührei mit Spinat + Brot', 'Tofu-Pfanne (Rest)', 'Kochtag: Pasta e ceci', 'Hummus mit Karotten'],
      ['2 harte Eier + Brötchen (mitnehmen)', 'Pasta e ceci (Dose)', 'Pasta e ceci', 'Banane + Nüsse'],
      ['Brot mit Hummus + Tomate', 'Pasta e ceci', 'Airfryer-Hähnchen, Gemüse, Joghurt-Dip', 'Apfel'],
      ['Brötchen mit Avocado + Ei', 'Hähnchen-Wrap mit Salat (Rest)', 'Menemen mit Feta + Brot', '2 Riegel dunkle Schokolade'],
      ['Rührei oder Menemen (Rest)', 'Brot mit Feta, Tomate, Gurke', 'Kochtag: Chili für Woche B', 'Joghurt mit Obst']] },
    B: { title: 'Chili und Kichererbsen-Curry', days: [
      ['2 harte Eier + Vollkornbrötchen + Mandarine (mitnehmen)', 'Chili mit Reis (Dose)', 'Chili mit Reis', 'Apfel + Nüsse'],
      ['Brötchen mit Avocado + Spiegelei', 'Chili mit Reis', 'Gebratener Reis mit Ei, TK-Gemüse, Tofu', 'Joghurt mit Honig + Nüssen'],
      ['Shakshuka mit Brot', 'Gebratener Reis (Rest)', 'Kochtag: Kichererbsen-Curry mit Reis', 'Hummus mit Paprika'],
      ['2 harte Eier + Brötchen (mitnehmen)', 'Curry (Dose)', 'Curry', 'Banane + Nüsse'],
      ['Brot mit Frischkäse, Gurke, Ei', 'Curry', 'Airfryer-Lachs, Kartoffeln, Brokkoli', 'Apfel'],
      ['Brötchen mit Avocado + Ei', 'Kartoffel-Lachs-Salat mit Joghurt-Dill (Rest)', 'Spinat-Feta-Wrap aus der Pfanne', '2 Riegel dunkle Schokolade'],
      ['Rührei mit Feta + Tomate', 'Brot mit Hummus + Salat', 'Kochtag: Dal für Woche A', 'Joghurt mit Obst']] }
  },
  // Einkaufsliste je Woche: [Artikel, Menge, Laden]
  shop: {
    A: [['Eier Freiland', '2 × 10', 'Aldi'], ['Vollkorn- oder Landbrötchen', '2 Packungen (eine einfrieren)', 'Aldi'], ['Avocado', '2', 'Aldi'],
      ['H-Milch', '2 l', 'Aldi'], ['Griechischer Joghurt', '1 kg', 'Aldi'], ['Feta', '200 g', 'Aldi'], ['Hummus', '200 g', 'Aldi'], ['Hartkäse (Grana-Art)', '100 g', 'Aldi'],
      ['Kokosmilch', '400 ml', 'Aldi'], ['Kichererbsen', '2 Dosen', 'Aldi'], ['Gehackte Tomaten', '3 Dosen', 'Aldi'], ['TK-Blattspinat', '1 kg', 'Aldi'],
      ['TK-Gemüse (Asia-Mix)', '750 g', 'Aldi'], ['Tofu natur', '400 g', 'Aldi'], ['Hähnchenbrust', '400–500 g', 'Aldi'], ['Zwiebeln', '1 kg', 'Aldi'],
      ['Karotten', '1 kg', 'Aldi'], ['Paprika', '3', 'Aldi'], ['Brokkoli', '1', 'Aldi'], ['Ingwer', '100 g', 'Aldi'], ['Zitronen', '500 g', 'Aldi'],
      ['Wraps', '6 Stück', 'Aldi'], ['Äpfel, Bananen, Mandarinen', 'je 1 Packung', 'Aldi'], ['Nüsse', '200 g', 'Aldi'], ['Dunkle Schokolade 70 %', '100 g', 'Aldi'],
      ['Vollkornbrot', '500 g', 'Rewe'], ['Avocado', '1', 'Rewe'], ['Gurke, Tomaten, Feldsalat', 'je 1', 'Rewe']],
    B: [['Eier Freiland', '2 × 10', 'Aldi'], ['Vollkorn- oder Landbrötchen', '2 Packungen (eine einfrieren)', 'Aldi'], ['Avocado', '2', 'Aldi'],
      ['H-Milch', '2 l', 'Aldi'], ['Griechischer Joghurt', '1 kg', 'Aldi'], ['Feta', '200 g', 'Aldi'], ['Hummus', '200 g', 'Aldi'], ['Frischkäse', '200 g', 'Aldi'],
      ['Kokosmilch', '400 ml', 'Aldi'], ['Kichererbsen', '2 Dosen', 'Aldi'], ['Kidneybohnen', '2 Dosen', 'Aldi'], ['Mais', '1 Dose', 'Aldi'], ['Gehackte Tomaten', '4 Dosen', 'Aldi'],
      ['TK-Blattspinat', '1 kg', 'Aldi'], ['TK-Gemüse (Asia-Mix)', '750 g', 'Aldi'], ['Tofu natur', '400 g', 'Aldi'], ['Rinderhack', '500 g (Hälfte einfrieren)', 'Aldi'],
      ['TK-Lachsfilets', '2 Stück', 'Aldi'], ['Kartoffeln', '1 kg', 'Aldi'], ['Zwiebeln', '1 kg', 'Aldi'], ['Paprika', '6', 'Aldi'], ['Brokkoli', '1', 'Aldi'],
      ['Äpfel, Bananen, Mandarinen', 'je 1 Packung', 'Aldi'], ['Nüsse', '200 g', 'Aldi'], ['Dunkle Schokolade 70 %', '100 g', 'Aldi'],
      ['Vollkornbrot', '500 g', 'Rewe'], ['Avocado', '1', 'Rewe'], ['Gurke, Tomaten, Feldsalat', 'je 1', 'Rewe']]
  },
  base: [['Olivenöl', '500 ml'], ['Basmati-Reis', '1 kg'], ['Kleine Nudeln', '500 g'], ['Rote Linsen', '500 g'], ['Tomatenmark, Gemüsebrühe, Sojasauce', 'je 1'],
    ['Curry, Kreuzkümmel, Paprika edelsüß, Chiliflocken', 'je 1'], ['Knoblauch (Netz), Honig', 'je 1'], ['Kaffeebohnen', '500 g']],
  recipes: [
    ['Linsen-Dal', '2 Zwiebeln, 3 Knoblauchzehen, 1 Stück Ingwer anbraten, 2 TL Curry + 1 TL Kreuzkümmel dazu.|300 g rote Linsen, 1 Dose Tomaten, 400 ml Kokosmilch, 500 ml Wasser + Brühe. 20 Min köcheln.|300 g TK-Spinat unterrühren, mit Zitrone und Salz abschmecken.'],
    ['Pasta e ceci', '1 Zwiebel, 3 Knoblauch, 1 Karotte klein gewürfelt anbraten, 1 EL Tomatenmark.|2 Dosen Kichererbsen, 1 Dose Tomaten, 800 ml Brühe. 10 Min kochen, ein Drittel grob zerdrücken.|250 g kleine Nudeln darin garen, am Ende 200 g TK-Spinat, Pfeffer, Olivenöl, Hartkäse.'],
    ['Chili mit Bohnen', '250 g Rinderhack scharf anbraten, 2 Zwiebeln, 3 Knoblauch, 2 Paprika dazu.|2 Dosen Kidneybohnen, 1 Dose Mais, 2 Dosen Tomaten, 1 EL Tomatenmark, Paprikapulver, Kreuzkümmel, Chili. 25 Min köcheln.|Mit Reis essen, Joghurt als Topping.'],
    ['Kichererbsen-Spinat-Curry', 'Zwiebel, Knoblauch, Ingwer anbraten, 2 TL Curry + 1 TL Kreuzkümmel.|2 Dosen Kichererbsen, 1 Dose Tomaten, 400 ml Kokosmilch. 15 Min köcheln.|300 g TK-Spinat rein, mit Zitrone abschmecken, mit Reis.'],
    ['Tofu-Pfanne / Gebratener Reis', '200 g Tofu würfeln, im Airfryer 12 Min bei 200 °C.|Parallel 300 g TK-Gemüse in der Pfanne, Reis vom Vortag, 2 Eier, Sojasauce.'],
    ['Airfryer-Hähnchen', '400 g Hähnchenbrust in Streifen, Öl + Paprika + Knoblauch, 12–14 Min bei 200 °C.|Gemüse vorher 10 Min im Airfryer. Dip: Joghurt, Knoblauch, Salz.'],
    ['Airfryer-Lachs', 'TK-Lachs aufgetaut, 10–12 Min bei 190 °C.|Kartoffelspalten 20 Min bei 200 °C, Brokkoli dämpfen.'],
    ['Menemen / Shakshuka', 'Zwiebel, Paprika, 1 Dose Tomaten einkochen.|3–4 Eier darin stocken lassen, Feta drüber, Brot dazu.'],
    ['Spinat-Feta-Wrap', 'TK-Spinat mit Knoblauch und Feta mischen, in einen Wrap falten.|In der Pfanne ohne Fett von beiden Seiten braten.']
  ]
};
