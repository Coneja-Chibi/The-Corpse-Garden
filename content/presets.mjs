export default [
  {
    id: "egregore",
    name: "Egregore",
    plot: "01",
    sprite: "flower",
    seedIcon: "assets/egregore-seeds-v2.png",
    seedArt: "assets/egregore-seeds-v2.png",
    source: "Exquisite Corpse - Egregore.json",
    regexSource: "Egregore RegEx.json",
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
        icon: "flower",
        short: "Three minds, one strange bloom.",
        description:
          "Choose three literary personalities and a collective disposition. One perspective becomes dominant each turn.",
        match: "Board resolver",
      },
      {
        id: "chorus",
        name: "Greek Chorus",
        icon: "bud",
        short: "Not everyone is listening.",
        description:
          "NPCs have their own occupations, interests, and weighted attention. Being present does not mean they care.",
        match: "Attention",
      },
      {
        id: "corpse",
        name: "Exquisite Corpse",
        icon: "seeds",
        short: "A little of yours. A little unknown.",
        description:
          "Interprets your creative contribution, develops it, and offers something new in return.",
        match: "Exquisite Corpse",
      },
      {
        id: "secrets",
        name: "Information Economy",
        icon: "grave",
        short: "Some things stay buried.",
        description:
          "Tracks private knowledge, nested secrets, misconceptions, and reasons to disclose or withhold information.",
        match: "Information economy",
      },
      {
        id: "cognition",
        name: "Cognitive Individuality",
        icon: "lantern",
        short: "Different minds. Different conclusions.",
        description:
          "Characters have different abilities, biases, and deductive limitations. A plausible explanation is not automatically a solved mystery.",
        match: "Cognitive individuality",
      },
      {
        id: "history",
        name: "Historical Scratchpad",
        icon: "lantern",
        short: "Remember the older roots.",
        description:
          "Reconstructs relevant distant events to help preserve continuity in long stories.",
        match: "chronology",
      },
      {
        id: "pacing",
        name: "Narrative Pacing",
        icon: "sprout",
        short: "Let the slow things grow.",
        description:
          "Adjustable turn budgets for scenes, revelations, relationships, and larger arcs.",
        match: "pacing",
      },
      {
        id: "direction",
        name: "Adaptive Direction",
        icon: "water",
        short: "A different light each turn.",
        description:
          "Scene-specific positive and negative prompts respond to the scene and recurring writing habits. This is an experimental part of the preset.",
        match: "direction",
      },
      {
        id: "psds",
        name: "Modular PSDs & Genres",
        icon: "packet",
        short: "Choose what goes in the soil.",
        description:
          "Customizable writing standards, stackable genre guidance, and narrative modifiers.",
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
