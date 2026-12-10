import roleCallIngredients from './ingredients-rc.mjs';

export default [
  {
    id: "egregore",
    edition: "st",
    editionDescription: "SillyTavern edition with bundled display rules and a Quick Reply memory dashboard.",
    guideUrl: "#/guide/st",
    quickRepliesSource: "editions/st/plot-2.0-quick-replies.json",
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
    plot: "2.0",
    sprite: "flower",
    seedIcon: "assets/egregore-seeds-v2.png",
    seedArt: "assets/egregore-seeds-v2.png",
    source: "editions/st/plot-2.0.json",
    regexSource: "editions/st/plot-2.0-regex.json",
    tagline: "A curious collective.",
    description:
      "Three literary personalities. Characters with minds of their own. Secrets that stay where they belong. An experiment in letting the story answer back.",
    testedOn: ["Gemini 4", "DeepSeek 4", "Claude Opus 4.6-5.5"],
    notes:
      "A playground for experiments, not a promise of perfect model behavior. Other models can use the preset, but have not been tested by the author.",
    ingredients: roleCallIngredients.map(ingredient => ({
      ...ingredient,
      description: {
        cognition: 'Characters interpret what they hear and judge it against what they know. The assessment can show competing explanations and why a character favors one.',
        causal: 'The ST memory ledger keeps events and claims in separate records. Each claim links a character’s account to the relevant event. Open the Quick Reply dashboard to read the saved records.',
      }[ingredient.id] ?? ingredient.description,
    })),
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
