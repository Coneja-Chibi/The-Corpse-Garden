import roleCallIngredients from './ingredients-rc.mjs';

export default [
  {
    id: "egregore",
    edition: "st",
    editionDescription: "SillyTavern edition. Also works in RoleCall.",
    additionalEditions: [{
      id: "rc",
      plot: "2.0",
      ingredients: roleCallIngredients,
      source: "editions/rc/plot-2.0.json",
      regexSource: "editions/rc/plot-2.0-regex.json",
      description: "Keeps story notes between replies, including secrets, people, beliefs and unfinished threads. Read or correct them in RoleCall’s Macros tab.",
      guideUrl: "#/guide/rc",
    }],
    changelogUrl: "data/changelog/egregore.json",
    name: "Egregore",
    socialImage: "assets/egregore-social.png",
    plot: "1.7",
    sprite: "flower",
    seedIcon: "assets/egregore-seeds-v2.png",
    seedArt: "assets/egregore-seeds-v2.png",
    source: "editions/st/plot-1.7.json",
    regexSource: "editions/st/plot-1.7-regex.json",
    tagline: "A curious collective.",
    description:
      "Three literary personalities. Characters with minds of their own. Secrets that stay where they belong. An experiment in letting the story answer back.",
    testedOn: ["Gemini 4", "DeepSeek 4", "Claude Opus 4.6-5.5"],
    notes:
      "A playground for experiments, not a promise of perfect model behavior. Other models can use the preset, but have not been tested by the author.",
    ingredients: [
      {
        id: "board",
        name: "The Board",
        art: "assets/ingredients/board.png",
        short: "Three minds, one strange bloom.",
        description:
          "Choose three literary personalities and a collective disposition. One perspective becomes dominant each turn.",
        origin: "This comes from one of my original Hawthorne ideas, crossed with my old Parallax chain of thought. The Board from Control gives it its collective voice: different literary minds pulling at the same story instead of one averaged-out perspective.",
        match: "Board resolver",
      },
      {
        id: "chorus",
        name: "Greek Chorus",
        badges: [{ label: "High Performing", tone: "performance" }],
        art: "assets/ingredients/chorus.png",
        short: "Not everyone is listening.",
        description:
          "NPCs have their own occupations, interests, and weighted attention. Being present does not mean they care.",
        origin: "I made this specifically because Gemini 4 has an annoying habit of having everyone chime in. Someone can be in the room and still be busy, distracted, uninterested, or having a conversation of their own.",
        match: "Attention",
      },
      {
        id: "corpse",
        name: "Exquisite Corpse",
        art: "assets/ingredients/corpse.png",
        short: "A little of yours. A little unknown.",
        description:
          "Interprets your creative contribution, develops it, and offers something new in return.",
        origin: "This is my experiment in authorial self-reflection: can a model work out what is going wrong at the root of a story, rather than just patching the next reply? For me, that root is more often than not boredom. I want it to engage with what I contribute and bring something of its own back.",
        match: "Exquisite Corpse",
      },
      {
        id: "secrets",
        name: "Information Economy",
        art: "assets/ingredients/secrets.png",
        badges: [{ label: "★ Author's pick", tone: "favorite" }],
        short: "Some things stay buried.",
        description:
          "Tracks private knowledge, nested secrets, misconceptions, and reasons to disclose or withhold information.",
        origin: "A refinement of one of my old BunnyMo knowledge trackers. Without it, Gemini 4 seems to leak secrets to everyone, including people who never learned them and should not know them. This one works REALLY well for me.",
        match: "Information economy",
      },
      {
        id: "cognition",
        name: "Cognitive Individuality",
        art: "assets/ingredients/cognition.png",
        short: "Different minds. Different conclusions.",
        description:
          "Characters have different abilities, biases, and deductive limitations. A plausible explanation is not automatically a solved mystery.",
        origin: "I was tired of everyone becoming a deductive genius when I was trying to have a slow-burn reveal. Characters should reach different conclusions, miss things, and be limited by what they can actually work out.",
        match: "Cognitive individuality",
      },
      {
        id: "history",
        name: "Historical Scratchpad",
        art: "assets/ingredients/history.png",
        short: "Remember the older roots.",
        description:
          "Reconstructs relevant distant events to help preserve continuity in long stories.",
        origin: "I commonly make super long stories with very long context, and I noticed better recollection when I gave the model an optional space to work things out first. That is where this came from.",
        match: "chronology",
      },
      {
        id: "pacing",
        name: "Narrative Pacing",
        art: "assets/ingredients/pacing.png",
        short: "Let the slow things grow.",
        description:
          "Adjustable turn budgets for scenes, revelations, relationships, and larger arcs.",
        origin: "A turn tracker, kind of? Not really? It paces things out and keeps a handle on the active threads you have going on. A bit finicky sometimes, but good when it works. It is also fun to see what the model is still aware of that you might have forgotten.",
        match: "pacing",
      },
      {
        id: "direction",
        name: "Adaptive Direction",
        art: "assets/ingredients/direction.png",
        short: "A different light each turn.",
        description:
          "Scene-specific positive and negative prompts respond to the scene and recurring writing habits. This is an experimental part of the preset.",
        origin: "The idea comes from image-prompting tags: have the model prompt itself about what it plans to do in the coming turn and what it should avoid. This is one of the weaker experiments right now, but I like the core idea and would refine it in a future Egregore update.",
        match: "direction",
      },
      {
        id: "psds",
        name: "Modular PSDs & Genres",
        badges: [{ label: "Core Feature", tone: "core" }],
        art: "assets/ingredients/psds.png",
        short: "Choose what goes in the soil.",
        description:
          "Customizable writing standards, stackable genre guidance, and narrative modifiers.",
        origin: "This is the core of the preset idea. It comes from Milquetoast / Chibi Gram Pacer tests and builds on making your own prompt out of the bad model habits you want to correct.",
        match: "PSD",
      },
    ],
    gallery: [
      [
        "01-knowledge-and-secrets.png",
        "Knowledge & secrets",
        "Private knowledge, nested secrets, and misconceptions in the companion assessment.",
      ],
      [
        "02-greek-chorus-attention-ledger.png",
        "Greek Chorus",
        "The character attention ledger in a real preset output.",
      ],
      [
        "03-npc-objectives-and-speech-weights.png",
        "NPC objectives",
        "Character objectives and weighted speech decisions.",
      ],
      [
        "04-creative-contrast-and-narrative-pacing.png",
        "Direction & pacing",
        "Creative contrast and narrative pacing from the companion display.",
      ],
      [
        "05-the-board-invocation.png",
        "The Board speaks",
        "The invocation display from a real preset output.",
      ],
      [
        "07-board-personalities.png",
        "Preset controls",
        "Board personality switches in the preset editor.",
      ],
    ],
  },
];
