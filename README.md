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
- :clock: **Historical Scratchpad:** Reconstructs relevant distant events to preserve long-context continuity. (Only useful for very very long stories with big context ngl. Sometimes models just need space to sort out what they got up there.)
- :hourglass_flowing_sand: **Narrative Pacing:** Establishes adjustable turn budgets for scenes, revelations, relationships and larger arcs. (Not really anything too crazy on this one.)
- :dart: **Adaptive Direction:** Dynamic positive and negative prompts tailored to the current scene and recurring writing habits. (This is weaker but it uses image based prompting tags on what it plans to do down in the turn as if prompting itself. Idea core is good; will refine if I come back to this later/upgrade egregore.)
- :books: **Modular PSDs & Genres:** Customizable writing standards and stackable genre guidance. (Major part of the preset.)
- :tools:  **Some Other Shit Prontly:** Idk go check it out :D

Some shall will thrive. Some will return to the grave. I just be tryin stuff. (This one has ideas I will CERTAINLY) be building central presets around.)

## Downloads

- [Exquisite Corpse - Egregore.json](<Exquisite Corpse - Egregore.json>)
- [Egregore RegEx.json](<Egregore RegEx.json>)

## Website preview and setup

The packet customizer presents one source category per page, with a short guide for each. Category guides live in `content/setup-introductions.mjs`; individual option explanations live in `content/option-explanations.mjs`.

Preset preview offers **Resolved prompt** and **Original blocks** views. The resolved view uses the current setup selections and the preset's prompt order, omitting empty macro blocks. It formats instructions for reading, including labeled Board profiles. Chat context is supplied by the chat app; player names, character names and random choices remain labeled placeholders. Original blocks show the unchanged source and its original enabled states. Downloaded customizations change only editable prompt switches.

In Original blocks, every section starts collapsed, with no pagination. Expand a section to read its README, category guides and individual prompt blocks. Search opens matching sections and retains their headings for context. Prompt metadata filenames include a content hash so cached metadata from an earlier deployment cannot be reused for an updated catalogue. The catalogue is revalidated on page load.

Run `npm run check` to test and build the site, then `npm run preview` to view the build locally.

Reply examples use fictional fixtures in `content/display-examples.mjs`. The build applies the display regexes in file order, using the supported replacement behavior from [SillyTavern](https://github.com/SillyTavern/SillyTavern/blob/release/public/scripts/extensions/regex/engine.js). Example eligibility comes from the option's own variable switches. Raw text and generated HTML share one fixture. Examples open in a roomy dialog; Greek Chorus focuses on its attention ledger, while shared NPC objectives have their own example. Formatted examples run in script-free sandboxed frames with a neutral dark chat background. Host chat themes may change inherited fonts and colors. Options without a separate display panel retain their instruction preview.

The greenhouse wall and clear window share the glazing dimensions and gradients in `tokens.css`. The glass texture contains no frame lines. `features/greenhouse.js` aligns the window grid to the wall origin and updates it when their layout changes.

Example panels start expanded for quick inspection. The source display regex keeps NPC focus separate from the Greek Chorus attention ledger and lays out NPC objectives as responsive character cards; downloaded regex and generated examples use the same rules.

Growing notes sums stored counts from a real reference tokenizer selected by the reader. Tokenization runs only at build time. Whole default prompts have direct counts; custom macro combinations use pre-counted pieces and are marked approximate. Character, lore and conversation content are excluded. The guide includes screenshots captured from SillyTavern 1.19.1 using an isolated demo data root on port 8871; no API connection or personal chat data was used. RoleCall and SillyTavern links share the frontend-links component.

Cognition display marks the selected hypothesis as Current belief, distinguishes evidence (0 to 10) from personal plausibility (-10 to +10), and preserves unselected or unresolved hypotheses. The build-generated cognition, Greek Chorus and NPC objective examples were compared against the running SillyTavern 1.19.1 regex engine and matched after removing the website's expanded disclosure state.
