# Phase 1 review: questions and record sheet

Planned for three reviewers, about 25 minutes each; round 1 ran with one (T1, 2026-12-22), who knows the work. Read T1's answers as expert feedback, not a first-time visitor test. The direction is set (see "Layered reading" in `notes.md`), so this review finds out what works, what breaks and what people expect. It does not pick a winner. Never ask which version someone prefers.

**This repo is public.** Record reviewers as T1, T2 and T3 only: no names, employers or anything that identifies them. If you need private notes, keep them in `CLAUDE.local.md`.

## Before you start

- **Run:** `npm run sketch:unreasonable`, `npm run sketch:stretch` and `npm run sketch`. Each needs `sketch:data` to have been run once. Open each in its own tab before the reviewer arrives.
- **Opening states:** Unreasonable at its default (smallest scale). Stretch at its default (opens on the rake warning). Plausible at `#/sg50?step=1`, then `#/bowl`.
- **Say only this:** "This is a portfolio of computational design work, part-built. Please think aloud. Nothing you do is wrong; if something confuses you, that's on the site, not you."
- **While they work:** don't explain, point or rescue. If they ask, reply "What do you think it is?" Write down what they *do* as well as what they *say*; when the two disagree, what they do is the finding.
- **Each question** has a note on what to listen for (for you, never read aloud) and the decision it feeds.

|                                             | T1          | T2  | T3  |
| ------------------------------------------- | ----------- | --- | --- |
| Date                                        | 22 dec      |     |     |
| Role (client / student / colleague / other) | other       |     |     |
| Knows the work already? (y/n)               | y           |     |     |
| Device, screen width, browser               | 1920 x 1080 |     |     |
| Input (mouse / trackpad / touch / keyboard) | mouse       |     |     |

---

## Part A: Arriving (Unreasonable)

**A1. Before you scroll: what do you think this site is about?**
_Listen for:_ any mention of size, scale or measurement. _Feeds:_ whether the opening frame needs words.

- T1: scale of objects
- T2:
- T3:

**A2. Scroll for a while and describe what's changing as you go.**
_Listen for:_ "it's zooming out" and "things are shown at real size". _Feeds:_ the core premise.

- T1:each project shown relative size to all others - reminds me of the the smithsons video
- T2:
- T3:

**A3. Find a project about stadiums.** (Time it. Note their route: scroll, jump buttons or keyboard.)
_Listen for:_ hesitation, overshooting, missing the jump buttons. _Feeds:_ zoom speed, how visible the jump buttons are, the 10-minute learnability test.

- T1: __3_ s, route:
- T2: ___ s, route:
- T3: ___ s, route:

**A4. (Watch, don't ask, as they pass the empty stretch between about 3 km and 1,800 km.) Afterwards: what was going on in that part?**
_Listen for:_ "suspense / a sense of distance" (honest tempo) versus "nothing there / is it broken?" (dead scroll). Note whether they sped up, slowed down or stopped. _Feeds:_ whether to compress the empty range.

- T1: behaviour: / said: err not seeing much here can we scroll faster or in a non linerar way
- T2: behaviour: / said:
- T3: behaviour: / said:

**A5. What's the biggest thing here, and the smallest? How big are they? What does "≈" next to a size mean?**
_Listen for:_ whether they believe the sizes and whether they read "≈" as an estimate. _Feeds:_ the size field in the content model (Phase 2) and label wording.

- T1: a tile a country and apporx
- T2:
- T3:

**A6. What does the strip of dates tell you?**
_Listen for:_ whether they link the dates to what's in the frame. _Feeds:_ keep, change or drop the time strip.

- T1:where the projects are in time - would be nice to hover and clikc here too - the lines a re a bit chunky should be finer
- T2:
- T3:

**A7. Click the project you'd most like to know more about. (Nothing will happen.) Why that one, and what did you expect to see?**
_Listen for:_ their exact words about what they expected: a new page, the square opening up, a 3D model, text first? _Feeds:_ the zoom-to-page handoff design (not yet sketched).

- T1: chose: / expected: SG50 i was expecting a pop up or a new page - those with acutal geometry are more interesting
- T2: chose: / expected:
- T3: chose: / expected:

---

## Part B: A page that shows a consequence (Stretch)

Introduce it as: "This is a page for one of those projects."

**B1. (First 10 seconds, silent.) Tell me what you're looking at.**
_Listen for:_ what they read first. Is it the warning, the drawing or the numbers? _Feeds:_ hierarchy on consequence pages.

- T1: its a section of a seating bowl - the section si the firts thing
- T2:
- T3:

**B2. What is the highlighted message telling you? Is something wrong?**
_Listen for:_ "this design breaks a limit" (it lands) versus "the site is broken / I did something wrong" (it alarms). _Feeds:_ whether the page opens on the warning or on a safe state.

- T1:the warning is too small or the wrong color it should not be black when its a warning
- T2:
- T3:

**B3. Change something so the warning goes away.** (Time it. Note which control they try first.)
_Listen for:_ whether they find the control that matters, and whether they can see the effect without reading. _Feeds:_ control labelling and order.

- T1: ___ s, control: 10s thye jsut fiddle with the sliders
- T2: ___ s, control:
- T3: ___ s, control:

**B4. What did that change cost you?**
_Listen for:_ whether they notice the trade-off (capacity, height, distance), the dashed ghost of the previous state, or the signed deltas. _Feeds:_ whether "what changed" reads without colour; this is a kill criterion.

- T1:shallower view worse view
- T2:
- T3:

**B5. In your own words, what does "C-value" do?**
_Listen for:_ a correct gist (how well each row sees over the row in front). _Feeds:_ the kill criterion "can find what the numbers mean", and whether terms need inline definitions.

- T1: its the height form the sightling down to the eye point of the spectaclor infront
- T2:
- T3:

---

## Part C: Process and object pages (Plausible deep links)

Introduce it as: "Two more pages from the same site."

**C1. (SG50, step 1.) Step through this. Before you read any caption: what changed between steps?**
_Listen for:_ whether they notice the change from the accent alone, before the text. _Feeds:_ the "what changed" treatment and the accent colour's job.

- T1:number of members color of memebers geometry some show memebr geometry some show the layout geometry system
- T2:
- T3:

**C2. What does this sequence tell you about how the project was made?**
_Listen for:_ "it was refined in stages / decisions were made" versus "it's an animation". _Feeds:_ the visible-process rule.

- T1:iterative refieniment
- T2:
- T3:

**C3. (Bowl.) What do you think the colours show?**
_Listen for:_ analysis ("sightlines, quality, distance") versus decoration ("it's pretty"). _Feeds:_ the priority of recovering the lost legend.

- T1:bolw is sideways - z vector is not right but the colour is view quality
- T2:
- T3:

**C4. What's the large flat shape?**
_Listen for:_ "the pitch" versus confusion. _Feeds:_ whether to label or exclude the pitch polygon.

- T1:  pitch - playing area
- T2:
- T3:

**C5. Describe the lettering's tone of voice in three words.**
_Listen for:_ whether the words say confident or shouting. _Feeds:_ the font and type scale in tokens (1.3).

- T1: its bog and bold - it says what the thing is but not what the thing shows
- T2:
- T3:

---

## Part D: Close (all sketches closed)

**D1. In one or two sentences, what does Lacunae do?**
_Feeds:_ the 10-minute learnability test.

- T1: stuff with buildings and computers
- T2:
- T3:

**D2. Name one decision you saw and what it changed.**
_Feeds:_ the kill criterion "someone notices a consequence".

- T1: decision making through geometrey
- T2:
- T3:

**D3. If you had a brief that fitted this work, what would you do next on this site?**
_Listen for:_ "get in touch", "look for more projects", "nothing". _Feeds:_ the contact path and the end of each page.

- T1:i want to play more I want to download tools
- T2:
- T3:

**D4. What confused you or felt broken?**

- T1:orientation the the seating bowl. line wieght need to be refiend. the font that reads "A generated stadium bowl, analysed for view" is too generic I think is should be a monotype font simple. the classifcation by scale is great. Are threre any other ways to classfiy the work
- T2:
- T3:

---

## Findings to decisions (round 1: one reviewer; confirmed by Roly 2026-12-22)

**Rule with one reviewer:** the 2-of-3 rule can't apply. Act on a finding if it (a) confirms something we already found, (b) is cheap and low-risk, or (c) goes to the heart of the brief's provocation. Anything that is taste alone stays a hypothesis for the next reviewer. T1 knows the work, so their answers can't tell us whether a first-time visitor can learn the site (the 10-minute test).

| Kill criterion | Met? (y/n, evidence) |
|---|---|
| Reviewers can find what the numbers mean (B5, A5) | **y, with a caveat:** B5 gave a correct definition of C-value; A5 read "≈" as approximate. T1 knows the domain, so this proves little for newcomers |
| At least one reviewer notices a consequence unprompted (B4, C1, D2) | **Partial:** C1 spotted the changes without the caption, and B4 named the trade-off (shallower rake, worse view) but only when asked. D2 gave no specific decision ("decision making through geometry"), so no consequence stuck |

| Question(s) | Finding (T1)                                                                                                                                                         | Decision / action (proposed)                                                                                                                                                                                                     | Task ID                                                                                                        |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| A1, A2 | The premise landed at once: "scale of objects", each project "relative size to all others". Reminded T1 of the Eameses' *Powers of Ten* (confirmed) | Keep. *Powers of Ten* is a famous precedent, so our version has to earn its difference through real project geometry, not just the zoom gesture | 1.5 |
| A3, A4      | Found a stadium project in 3 s, but the empty range read as dead scroll: "not seeing much here, can we scroll faster or in a non-linear way"                         | **Act:** make scroll speed depend on content, so empty ranges compress and full ones slow down, or snap between occupied scales. This confirms Unreasonable finding 1                                                            | 1.5                                                                                                            |
| A5          | Smallest "a tile", biggest "a country"; read "≈" as approximate                                                                                                      | Keep the "(measured)" / "≈" labels. A size field goes into the content model                                                                                                                                                     | 2.2                                                                                                            |
| A6          | The strip read correctly as time. Wants hover and click on it; lines too chunky                                                                                      | **Act:** keep the strip, make it interactive (hover to highlight, click to fly to that project), use finer lines                                                                                                                 | 1.5                                                                                                            |
| A7          | Chose SG50, expected "a pop-up or a new page"; "those with actual geometry are more interesting"                                                                     | Handoff: test a preview card in place, then the page. Show real geometry in more squares, which needs the Phase 4 converters to cover more projects                                                                              | 1.5, 1.6, 4.2                                                                                                  |
| B1, B2      | Read the section drawing first (good hierarchy). The warning didn't read as one: "too small, or the wrong colour; it should not be black"                            | **Act:** give warnings a distinct state that doesn't rely on colour: larger, labelled, marked. Decide in tokens whether the hot accent covers warnings or a second colour does (the brief allows one accent, for "what changed") | 1.3                                                                                                            |
| B3          | Took 10 s and fiddled with sliders until the warning cleared; no single control stood out                                                                            | Mark the lever that matters most (C-value); consider a hint showing which control fixes the current warning                                                                                                                      | 1.6                                                                                                            |
| B4          | Named the trade-off when asked: "shallower, worse view"                                                                                                              | The consequence is there but doesn't announce itself. Write the delta as a sentence at the top of the page, not only in the readouts                                                                                             | 1.6                                                                                                            |
| B5          | Correct C-value definition (sightline clearance over the eye of the spectator in front)                                                                              | Inline definitions are still needed for newcomers; untested                                                                                                                                                                      | 1.3                                                                                                            |
| C1, C2      | Noticed changes in member count, member colour, and member geometry versus layout geometry; read the sequence as "iterative refinement"                              | The visible-process rule works. Keep the "different layer" state                                                                                                                                                                 | 4.4                                                                                                            |
| C3, C4      | **Bowl is sideways ("z vector is not right").** Read the colours as view quality; identified the pitch                                                               | **Act:** fix the Z-up to Y-up orientation (confirms Unreasonable finding 4). The legend is still needed for newcomers. The pitch can stay if labelled                                                                            | 4.1, 4.3                                                                                                       |
| C5, D4      | **"It says what the thing is but not what the thing shows."** Display type is big and bold; the descriptive line is "too generic", a simple monospace suggested      | **Act:** headings state the consequence, not the object (straight from the provocation). Type hypothesis for 1.3: heavy display type plus a monospace for captions and data. Font choice stays open for the next reviewer        | 1.3                                                                                                            |
| A6, D4      | Line weights need refining (mentioned twice)                                                                                                                         | **Act:** a hairline/fine line-weight scale in the tokens                                                                                                                                                                         | 1.3                                                                                                            |
| D1          | "Stuff with buildings and computers"                                                                                                                                 | **Fails, even for an insider.** The home page needs a one-line statement of what Lacunae does                                                                                                                                    | 1.4                                                                                                            |
| D3 | "I want to play more, I want to download tools" | The interactive tools are the draw: prioritise ports in 4.5. **Decided:** host no downloads; link out to the TORO plugin and the live Clima Colombia and climate classification results sites (URLs checked in the 2.5 link audit; never the dead `clima-colombia.org`) | 4.5, 2.5, 6.1, 6.2 |
| D4          | "Classification by scale is great. Are there any other ways to classify the work?"                                                                                   | Keep scale as the single spine and time as the second axis (already in). Other facets (type of work: tool, analysis, structure) go in as filters on the index, not as rival navigation                                           | 1.4                                                                                                            |
