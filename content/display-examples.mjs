// Fictional display fixtures, not generated story output or instruction text.
const collision = ["ritual/improvisation/routine", "An interrupted routine", ["Finish the task", "Follow the interruption"], 1];
export default {
  mq_eval_echo: { reaction_cue: { rule: "No incredulous questions or repetition", Mara: "Closes the seed ledger and points to the open door.", end: "No incredulous questions or repetition" } },
  mq_eval_knowledge: { knowledge: { secrets_held: [{ secret: "The missing seed is in the blue drawer", holders: ["Mara"] }], misbeliefs: ["Ivo: the seed has already been planted"] } },
  mq_eval_disclosure_weight: { disclosure_weights: [["Mara", "missing seed", 4, 8, "Protect a promise to its owner"]] },
  mq_eval_cognition: { cognition: { _current: { Ivo: { hypotheses: [["Someone moved it", 7, 6, "empty packet", "shared workbench"], ["It was planted", 2, 4, "fresh soil", "usual routine"]], select: 0 } } } },
  mq_eval_pacing: { pacing: { "Find the missing seed": "2/8", "Closing time": ["deadline", "ten minutes", "An unfinished inventory"] } },
  mq_eval_outcome: { attempt_outcome: "partial" },
  mq_eval_ensemble: { NPCs: { Mara: { want: "Finish the inventory before closing", initiative: "Moves the ledger away from the damp window" }, Ivo: { want: "Find the missing seed", attention: "The empty packet" } } },
  mq_eval_cooperation_weight: { cooperation_weights: [["Mara", "Help search the drawers", 6, 3, "Finish the inventory first"]] },
  mq_eval_chorus: { attention: { Mara: { occ: ["Sorting seed packets", 7], pre: ["Closing on time", 6], int: ["A familiar question", 3], rsp: "rtn" }, Ivo: { occ: ["Cleaning the bench", 2], pre: ["Finding a seed", 6], int: ["An empty packet", 8], rsp: "eng" } } },
  mq_eval_ec: { EC: { desire: "A small mystery with room to investigate", contribution: "A damp ring on the workbench suggests a recently moved pot" } },
  mq_eval_direction: { direction: { positive: ["quiet practical tension", "small telling details"], negative: ["everyone reacts at once", "explain the mystery immediately"] } },
  mq_eval_chronology: { chronology: { perception: ["Mara locked the blue drawer before Ivo arrived"], causality: ["The key stayed in Mara's apron"], uncertain: ["Who last handled the empty packet"] } },
  mq_eval_accent: { voices: { Mara: "brief, practical, dry humor", Ivo: "hesitant, precise questions" } },
  mq_genres_any: { genre_perception: { normal: ["unusual plants", "shared workbenches"], abnormal: ["a sealed packet found empty"] } },
  mq_sc_character: { character_collision: { Mara: collision } },
  mq_sc_narrative: { narrative_collision: collision },
  mq_sc_atmosphere: { atmosphere_collision: collision },
  mq_sc_dialogue: { dialogue_collision: { Mara: collision } },
  mq_sc_ec: { ec_collision: collision },
};
