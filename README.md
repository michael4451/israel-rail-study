# Israel rail study

An offline web app for studying the main-line trains and locomotives of Israel. Plain HTML, CSS and JavaScript, with no build step and no outside requests.

- 6 trains: Desiro HC, Bombardier double-deck coaches, Viaggio Light, and the TRAXX, Euro 4000 and Euro 3200 locomotives. Four more (IC3, JT 42BW, JT 42CW, G12) are in the git history, up to commit e7824fb
- 3D models in Israeli colours that open up, come apart and move
- 11 lessons, 7 with an experiment, plus quizzes, flashcards, comparison, search and a Hebrew glossary

## Run it

    node tools/serve.js

Then open http://localhost:8124/study/. After the first visit it works without internet. It can also be hosted on GitHub Pages as it is, from the main branch and root folder.

## Change it

- `js/data.js` holds the trains and glossary, `js/lessons.js` the lessons, `js/labs.js` the experiments.
- `js/models.js` builds the 3D shapes and `js/paint.js` paints the colours. The Desiro HC and the double-deck coaches have their own files for both, `js/desiro.js` and `js/ddeck.js`. After changing either, run `node tools/render-images.js` with the server running, to redraw `images/` and the icons.
- After any change, raise `VERSION` in `sw.js`, or returning visitors keep the old copy.

## Accuracy

Models are simplified and were drawn from photos and published dimensions. They are study aids, not engineering drawings. Where sources disagree or say nothing:

- **Desiro HC:** seats, power, floor heights and body size follow the Siemens data sheet (405 or 655 seats). Railvolution gives 401 or 633 seats; its empty weights and set lengths are used. Weight on driven wheels is an estimate.
- **Desiro HC model:** shape, colours, windows, doors, roof and front were matched by eye and by measuring about 30 photos, using the known car length, bogie spacing and height as scale. Details measured this way can be off by around 10 cm. The cab interior, seat positions and the equipment under the covers are simplified. The two middle cars are drawn alike.
- **TRAXX:** power is given as 5.6, 6.0 or 6.4 MW in different sources. Some dimensions are those of the TRAXX family.
- **Double-deck model:** shape, colours, windows, doors, grilles, roof and front were matched by eye and by measuring about 45 photos, using the family length and height as scale. Details can be off by around 10 cm. The driving car drawn is the older type with a generator. The cab interior, seats, generator and bogies are simplified, and the tube above the cab is assumed to be the horn.
- **Double-deck coaches:** dimensions are family figures. A loaded coach is taken as 50 t in the experiments.
- **Euro 3200:** sources give 24 or 15 locomotives, and one calls it Euro 3000 AC.
- **Signalling and some general system descriptions** come from general railway knowledge, not an Israeli document.

Light rail and trams are not covered.

## Sources

- Siemens Mobility data sheets: Desiro HC Israel, Viaggio Light ISR (assets.new.siemens.com)
- Railvolution: [Israeli TRAXXes and Twindexxes](https://www.railvolution.net/news/israeli-traxxes-and-twindexxes), [First Desiro HC EMUs in Israel](https://www.railvolution.net/news/first-desiro-hc-emus-in-israel)
- Wikipedia: [Israel Railways](https://en.wikipedia.org/wiki/Israel_Railways), [Tel Aviv–Jerusalem railway](https://en.wikipedia.org/wiki/Tel_Aviv%E2%80%93Jerusalem_railway), [Bombardier Double-deck Coach](https://en.wikipedia.org/wiki/Bombardier_Double-deck_Coach), [Stadler Euro](https://en.wikipedia.org/wiki/Stadler_Euro), and the Hebrew and German articles on the same trains
- Desiro HC photos used for measuring: [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Siemens_Desiro_HC_of_Israel_Railways), Railcolor News, Railvolution, Railway Gazette, RailPictures.Net, Railway Technology and the Siemens data sheet. Double-deck photos: [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Bombardier_Double-deck_Coach_of_Israel_Railways) and RailPictures.Net. The other trains were checked against Wikimedia Commons. No photos are included.

An independent study aid, not affiliated with Israel Railways or any manufacturer. The Israel Railways logo belongs to its owner.
