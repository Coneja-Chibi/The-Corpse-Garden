# The Corpse Garden

For anyone using Gemini 4 right now who would like to try a new preset; test drive something I've been working on. (You can use it for other models too but I haven't tested that so good luck!)

:headstone: **Introducing: Exquisite Corpse!** :sewing_needle:

Exquisite Corpse is my new experimental preset series! Unlike my more thematically focused presets, these are a playground for whatever concepts, mechanics, and peculiar little ideas I have that I stitch together to see how I feel. For now this series will grow with random entries and side entries as I try new things, some might be good, most will be bad. Some will be small, (most will be small.)

:brain: You might recognize pieces of my other presets, resurrected old experiments, or reimagined mechanics.

:thread: Each Grave Plot is its own little universe, without necessarily having an overarching theme. Depending on what works and what shakes out, some might eventually grow into their own fully themed presets that get my full love and attention.

## Egregore Features:

- :eye: **The Board:** Select three literary personalities and a collective disposition. One becomes dominant each turn, creating contrasting creative perspectives. (Yes, it is modeled after the Board from Control.)
- :performing_arts: **Greek Chorus:** NPCs have independent occupations, interests and weighted attention. Being present doesn't mean they care. (A problem I noticed when using Gemini.)
- :sewing_needle: **Exquisite Corpse:** Interprets your creative contribution, develops it, and offers something new in return. (No more are you automatically adhered to cause you said something. Fuck bias; we're corpsing.)
- :closed_lock_with_key: **Information Economy:** Tracks private knowledge, nested secrets, misconceptions and incentives for disclosure. (Knowledge soup combattance.)
- :brain: **Cognitive Individuality:** Characters have different intellectual abilities, biases and deductive limitations. (I'm tired of everyone being a deductive genius when I'm tryna have a slowburn reveal.)
- :clock: **Historical Scratchpad:** Reconstructs relevant distant events to preserve long-context continuity. (I commonly make super long stories with very long context and noticed better recollection when I gave the model an optional space to work things out first.)
- :hourglass_flowing_sand: **Narrative Pacing:** Paces scenes, revelations, relationships and larger arcs while keeping track of active threads. (A turn tracker, kind of? Not really? A bit finicky sometimes, but good when it works. It is fun to see what the model is still aware of that you might have forgotten.)
- :dart: **Adaptive Direction:** Dynamic positive and negative prompts tailored to the current scene and recurring writing habits. (This is weaker but it uses image based prompting tags on what it plans to do down in the turn as if prompting itself. Idea core is good; will refine if I come back to this later/upgrade egregore.)
- :books: **Modular PSDs & Genres:** Customizable writing standards and stackable genre guidance. (The core of the preset idea, from Milquetoast / Chibi Gram Pacer tests: make your own prompt out of the bad model habits you want to correct.)
- :tools:  **Some Other Shit Prontly:** Idk go check it out :D

### Where these ideas came from

The Board comes from one of my original Hawthorne ideas, mixed with my old Parallax chain of thought and the collective voice of the Board from Control. Greek Chorus was made specifically because Gemini 4 has an annoying habit of making everyone chime in.

Exquisite Corpse is an experiment in authorial self-reflection: can a model tackle the roots of a story's problems as they appear? In my case, that root is more often than not boredom.

Information Economy refines one of my old BunnyMo knowledge trackers. Without it, Gemini 4 seems to leak secrets to everyone, including characters who did not learn them and should not know them. This one works REALLY well for me, so it gets the author's-pick star on the site.

The website's ingredient descriptions and personal notes live in `content/presets.mjs`. Each ingredient has its own generated botanical illustration in `site/assets/ingredients/`; the generation prompts are recorded with the assets. The remaining origins follow my feature notes above, including the limitations of Historical Scratchpad and Adaptive Direction.

Some shall will thrive. Some will return to the grave. I just be tryin stuff. (This one has ideas I will CERTAINLY) be building central presets around.)

## Downloads

Both editions are on **Plot 2.0**. Each uses its frontend's own memory tools.

**SillyTavern (ST)**

- [Plot 2.0 ST preset with bundled display regex](editions/st/plot-2.0.json)
- [Plot 2.0 ST Quick Replies for memory and the dashboard](editions/st/plot-2.0-quick-replies.json)
- [Plot 2.0 ST standalone regex for manual installs](editions/st/plot-2.0-regex.json)
- [SillyTavern setup guide](https://coneja-chibi.github.io/The-Corpse-Garden/#/guide/st)

**RoleCall (RC)**

- [Plot 2.0 RC preset](editions/rc/plot-2.0.json)
- [Plot 2.0 RC companion display](editions/rc/plot-2.0-regex.json)
- [RoleCall setup guide](https://coneja-chibi.github.io/The-Corpse-Garden/#/guide/rc)

Both editions include Events & Claims and Consequence Integrity. RC resolves saved evidence references through its own memory tools. Plot 2.0 retires Exquisite Corpse, Semantic Collision, and Creative Contrast. See the [change journal](https://coneja-chibi.github.io/The-Corpse-Garden/#/changes/egregore) for prompt-by-prompt changes and upgrade notes.

The RC edition keeps story notes between replies. Events & Claims separates what
happened from what someone alleges, with time, causes and available evidence.
Read or correct the notes in Prompting > Macros. The model can still make mistakes.

Use the [RC quick start](https://coneja-chibi.github.io/The-Corpse-Garden/#/guide/rc)
or [compare releases on the quest board](https://coneja-chibi.github.io/The-Corpse-Garden/#/changes/egregore).
The website customizer currently edits the ST edition.

## Website preview and setup

Share Egregore with https://coneja-chibi.github.io/The-Corpse-Garden/egregore.html for its greenhouse artwork and preset-specific link preview. The build derives this entry page from the shared site template and `content/presets.mjs`; existing hash links continue to work.

The packet customizer presents one source category per page, with a short guide for each. Category guides live in `content/setup-introductions.mjs`; individual option explanations live in `content/option-explanations.mjs`.

Preset preview offers **Resolved prompt** and **Original blocks** views. The resolved view uses the current setup selections and the preset's prompt order, omitting empty macro blocks. It formats instructions for reading, including labeled Board profiles. Chat context is supplied by the chat app; player names, character names and random choices remain labeled placeholders. Original blocks show the unchanged source and its original enabled states. Downloaded customizations change only editable prompt switches.

In Original blocks, every section starts collapsed, with no pagination. Expand a section to read its README, category guides and individual prompt blocks. Search opens matching sections and retains their headings for context. Prompt metadata filenames include a content hash so cached metadata from an earlier deployment cannot be reused for an updated catalogue. The catalogue is revalidated on page load.

Run `npm run check` to test and build the site, then `npm run preview` to view the build locally.

Reply examples use fictional fixtures in `content/display-examples.mjs`. The build applies the display regexes in file order, using the supported replacement behavior from [SillyTavern](https://github.com/SillyTavern/SillyTavern/blob/release/public/scripts/extensions/regex/engine.js). Example eligibility comes from the option's own variable switches. Raw text and generated HTML share one fixture. Examples open in a roomy dialog; Greek Chorus focuses on its attention ledger, while shared NPC objectives have their own example. Formatted examples run in script-free sandboxed frames with a neutral dark chat background. Host chat themes may change inherited fonts and colors. Options without a separate display panel retain their instruction preview.

The greenhouse wall and clear window share the glazing dimensions and gradients in `tokens.css`. The glass texture contains no frame lines. `features/greenhouse.js` aligns the window grid to the wall origin and updates it when their layout changes.

Example panels start expanded for quick inspection. The source display regex keeps NPC focus separate from the Greek Chorus attention ledger and lays out NPC objectives as responsive character cards; downloaded regex and generated examples use the same rules.

Growing notes sums stored counts from a real reference tokenizer selected by the reader. Tokenization runs only at build time. Whole default prompts have direct counts; custom macro combinations use pre-counted pieces and are marked approximate. Character, lore and conversation content are excluded. The guide includes screenshots captured from SillyTavern 1.19.1 using an isolated demo data root on port 8871; no API connection or personal chat data was used. RoleCall and SillyTavern links share the frontend-links component.

Cognition display marks the selected hypothesis as Current belief, distinguishes evidence (0 to 10) from personal plausibility (-10 to +10), and preserves unselected or unresolved hypotheses. The build-generated cognition, Greek Chorus and NPC objective examples were compared against the running SillyTavern 1.19.1 regex engine and matched after removing the website's expanded disclosure state.
