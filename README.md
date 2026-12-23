# Israel rail study

An offline web app for studying the main-line trains and locomotives of Israel. Plain HTML, CSS and JavaScript, with no build step and no outside requests.

- 10 trains: Desiro HC, Bombardier double-deck coaches, Viaggio Light, IC3, and the TRAXX, Euro 4000, Euro 3200, JT 42BW, JT 42CW and G12 locomotives
- 3D models in Israeli colours that open up, come apart and move
- 11 lessons, 7 with an experiment, plus quizzes, flashcards, comparison, search and a Hebrew glossary

## Run it

    node tools/serve.js

Then open http://localhost:8124/study/. After the first visit it works without internet. It can also be hosted on GitHub Pages as it is, from the main branch and root folder.

## Change it

- `js/data.js` holds the trains and glossary, `js/lessons.js` the lessons, `js/labs.js` the experiments.
- `js/models.js` builds the 3D shapes and `js/paint.js` paints the colours. After changing either, run `node tools/render-images.js` with the server running, to redraw `images/` and the icons.
- After any change, raise `VERSION` in `sw.js`, or returning visitors keep the old copy.

## Accuracy

Models are simplified and were drawn from photos and published dimensions. They are study aids, not engineering drawings. Where sources disagree or say nothing:

- **Desiro HC:** seats, power, floor heights and body size follow the Siemens data sheet (405 or 655 seats). Railvolution gives 401 or 633 seats; its empty weights and set lengths are used. Weight on driven wheels is an estimate.
- **TRAXX:** power is given as 5.6, 6.0 or 6.4 MW in different sources. Some dimensions are those of the TRAXX family.
- **Double-deck coaches:** dimensions are family figures. A loaded coach is taken as 50 t in the experiments.
- **Euro 3200:** sources give 24 or 15 locomotives, and one calls it Euro 3000 AC.
- **IC3:** retirement is given as November 2023 or 2024.
- **G12:** dimensions were not confirmed, so the model is estimated.
- **Signalling and some general system descriptions** come from general railway knowledge, not an Israeli document.

Light rail and trams are not covered.

## Sources

- Siemens Mobility data sheets: Desiro HC Israel, Viaggio Light ISR (assets.new.siemens.com)
- Railvolution: [Israeli TRAXXes and Twindexxes](https://www.railvolution.net/news/israeli-traxxes-and-twindexxes), [First Desiro HC EMUs in Israel](https://www.railvolution.net/news/first-desiro-hc-emus-in-israel)
- Wikipedia: [Israel Railways](https://en.wikipedia.org/wiki/Israel_Railways), [Tel Aviv–Jerusalem railway](https://en.wikipedia.org/wiki/Tel_Aviv%E2%80%93Jerusalem_railway), [Bombardier Double-deck Coach](https://en.wikipedia.org/wiki/Bombardier_Double-deck_Coach), [Stadler Euro](https://en.wikipedia.org/wiki/Stadler_Euro), and the Hebrew and German articles on the same trains
- Colours were checked against photos on Wikimedia Commons. No photos are included.

An independent study aid, not affiliated with Israel Railways or any manufacturer. The Israel Railways logo belongs to its owner.
