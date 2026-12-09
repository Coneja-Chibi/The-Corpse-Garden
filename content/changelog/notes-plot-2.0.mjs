const plot='plot-2-0';
const updates={
  mq_readme:'The introductory note now lists selective memory, information spread and consequences. It calls out the retirement of Exquisite Corpse and Semantic Collision and asks readers to import the matching RC regex pack.',
  mq_exquisite_corpse:'Removed Exquisite Corpse Mode. The preset no longer makes a separate pass to infer what the player secretly wants from a contribution. The Board still chooses a creative direction.',
  psd_adaptive_direction:'Removed Creative Contrast. The preset no longer generates positive and negative treatments for how to write the current scene. Genre Instincts and the Board remain.',
  mq_sc_resolver:'Removed the resolver that combined contrasting concepts into candidate treatments for a scene.',
  mq_sc_dialogue:'Removed the Dialogue & Social Expression collision toggle. Cognition now handles what a listener perceived, understood and believed in consequential exchanges.',
  psd_hygiene:'Removed the standalone checklist for habitual phrasing. Repetition & Direct Prose still asks for direct action, economical naming and less recycled language.',
  'rc-reset-pushback':'Initialization clears the new adjudication switch alongside the existing per-turn switches before the enabled prompts set them again.',
  mq_preamble:'Reorganized the opening around scene continuity, subtext, player authorship and independent world activity. The opening tells the model to judge the fiction and keep the assessment rubric out of the prose.',
  psd_handoff:'Makes the handoff explicit when the next beat requires the player’s character to react or decide. External events and direct contact can still happen before that handoff.',
  psd_economy:'Asks for one meaningful beat at a time and allows natural pauses, silence and unanswered speech. Quiet scenes can stay quiet without a compulsory cliffhanger.',
  psd_echo:'Renamed Repetition & Direct Prose. It now calls out recurring gestures, descriptors and openings, discourages rotating epithets, and asks for direct action or pronouns when identity is clear.',
  psd_pushback:'The old Pushback control becomes World Adjudication. A claimed success is still an attempt until the narrator weighs capability, opposition, timing and circumstances. The narration shows the observable ruling while hidden causes stay in the ledger. Conversational interpretation is handled under Cognition.',
  psd_metagaming:'Tracks actual opportunities for information to circulate, including offscreen. Hearing a claim does not confer belief or knowledge. Accurate transfers update holders; false beliefs remain separate. Publicized facts leave the secret list when individual access no longer matters, while private branches keep their own holders.',
  psd_cognitive_limits:'Separates what a listener heard, understood and believed. Relevant thinking can be a short conclusion, with competing hypotheses reserved for material uncertainty. A character can understand a claim and still find the evidence unconvincing.',
  psd_world_consistency:'Wraps the continuity instruction as a dedicated world consistency block and moves it among the specialty systems.',
  psd_ensemble_chorus:'Checks what each present character is already doing and what concerns them before deciding whether a new stimulus earns attention. Off-page characters can stay in the assessment without being called into the prose.',
  mq_mod_slowburn:'Wraps the Slow Burn modifier in a named prompt block and retains its instructions for delayed payoffs.',
  mq_mod_powderkeg:'Wraps the Powder Keg modifier in a named prompt block and retains its escalation guidance.',
  mq_board_invocation:'Requires one short line in the Board’s voice expressing its chosen direction. The line can be plain and need not offer alternatives, recap the scene or dictate the prose style.',
  egregore_rc_memory:'The prior record now supplies the unified causal ledger and tells the model to preserve unchanged records and unresolved arcs. Saved quotes and accusations have no authorial authority.',
  mq_cot:'The assessment now distinguishes attempt success from actual consequences, includes spoiler-safe coverage for enabled systems, and supports citations to a listener’s saved evidence. Save changed persistent fields in one memory merge or patch, including Events & Claims. Empty optional findings can be omitted.',
  'rc-macros-layout':'Events & Claims now reads from the shared causal ledger. Events record truth, causes and who knows them; claims link a speaker’s account to an event. Existing records stored under the old variable should be checked after upgrading.',
  'rc-events-capture':'The separate Events & Claims catcher is disabled. New events and claims are saved through the same memory merge or patch as the other persistent notes.',
  'rc-events-display':'Removed the old rule that sent readers to Macros for event truth. The revised assessment can display Event & Claim updates; the prompt asks it to keep private facts out of player-facing explanations.',
  'rc-remember-patch':'The patch capture also recognizes a JSON Patch array inside a think wrapper, so a misplaced wrapper can still be handled.',
  'rc-hide-memory-history':'Prompt cleanup also strips patch arrays written inside think wrappers so old amendments are not replayed as context.',
  'rc-context-windows':'Keeps assessments for the latest 10 messages (roughly five assessments) instead of 40. Invocation blocks are dropped from all message history sent to the model.',
  'rc-empty-metadata':'Extends cleanup of empty generated metadata to cover the revised wrappers.',
  'rc-combine-snapshot':'Updates the matching rules that join the current assessment and the saved memory snapshot for display.',
  'rc-updated-labels':'Updates the badges for sections changed in this reply. Empty current thinking has a separate display treatment.',
  'rc-display-matching':'Revises the older holder, attention, comprehension and tag layouts. The old standalone Reaction Commitments panel is disabled and the new bottom card handles the display.',
  'display-hypothesis':'Reworks the hypothesis presentation. New supporting rules highlight the chosen belief and distinguish positive and negative plausibility.',
  'display-social-axes':'Updates the formatting rule for dialogue collision axes already present in a reply. The preset removes the prompt that generated new dialogue collisions.',
  'display-dashboard':'Refreshes the main assessment layout for the new panels, badges and reply readouts.',
  'display-panels':'Recognizes the new top-level assessment fields so the companion can open them as separate panels.',
  'display-prune-assessment':'Older assessment blocks are removed from model context at a depth of 10 messages instead of 40. The rule recognizes the revised assessment fields.',
  'display-prune-invocation':'Removes prior invocations from model context at every message depth instead of keeping the last 10 messages.',
  'setting-continuation':'The continuation reminder now stops at a player decision and bars an assumed voluntary response. External impacts can still happen.',
  'setting-categories':'The preset reorganizes controls around writing, specialty systems, attention, chronology, outcomes and pacing. The retired systems no longer appear as selectable prompt blocks.',
};

const prompts={
  psd_anticliche:['Basic Anti-Cliché','A dedicated default prompt rejected stock twists, archetypes and vague supernatural shorthand.','Removed the standalone Basic Anti-Cliché prompt.'],
  psd_bonus:['PSD++ Spontaneity','An enabled prompt explicitly invited unexpected contributions beyond the rubric.','Removed the standalone Spontaneity prompt. The preamble still defines PSD++.'],
  psd_meta_inverse_scaling:['Inverse Scaling','An enabled prompt warned that polished generic writing can masquerade as originality.','Removed the standalone Inverse Scaling prompt.'],
  psd_consequence_integrity:['Consequence Integrity','There was no separate default-on No Plot Armor prompt.','Adds a default-on prompt allowing defeat, injury, setbacks and lasting costs. The assessment separates whether the attempt worked from whether the outcome helped or hurt. The player still supplies their character’s reaction.'],
  psd_subtlety:['Trust the reader',null,'Adds irony and jokes to the examples of what can stand on its own without an explanation.'],
  psd_momentum:['Momentum',null,'Names offscreen institutions, seasons, supply chains and personal obligations as things that keep moving during a quiet scene.'],
  psd_meta_hedging:['Hedging',null,'Tells NPCs to use their own knowledge and judgment for routine choices rather than defer them to the player.'],
  psd_meta_mistakes:['Mistakes',null,'Wraps the existing guidance on avoidable mistakes as a named writing instruction.'],
  psd_lived_culture:['Lived culture',null,'Wraps the existing lived-culture guidance as a named writing instruction.'],
  psd_viewpoint_bodies:['Viewpoint-specific description',null,'Wraps the existing description guidance in a named viewpoint block.'],
  psd_free_indirect:['Free indirect style',null,'Wraps the existing free indirect style guidance in a named viewpoint block.'],
  psd_meta_rlhf:['Creative-writing bias',null,'Calls out automatic reassurance and tidy resolutions that do not fit the people or circumstances.'],
  psd_weight_disclosure:['Disclosure weights',null,'Wraps the existing disclosure-weight instruction in a named block beside the other knowledge controls.'],
  psd_npcs:['NPC Autonomy',null,'Explicitly lets NPCs keep schedules, hold independent conversations and complete initiatives offscreen or before the player can respond.'],
  psd_chronology_audit:['Chronology Audit',null,'Focuses on consequential gaps in distant history, correcting the order and attribution while leaving unresolved gaps uncertain.'],
  psd_pacing:['Turn Budget',null,'Requires keeping established unresolved threads, including dormant and offscreen arcs. Progress and deadlines depend on what is actually established.'],
  psd_denials:['Fair outcomes and earned cooperation',null,'Separates a claim, an attempt and an established fact. Opposition and circumstance can change the result; confidence alone grants no success or cooperation.'],
  psd_weight_cooperation:['Cooperation weights',null,'Packages the existing cooperation weights in a named block beside the outcome controls.'],
  mq_board_resolver:['The Board',null,'Updates the resolver to describe the influence of the first three enabled profiles, with explicit behavior for one or two active profiles.'],
  mq_genre_resolver:['Genre Instincts',null,'Allows the Board to consider genre alternatives for meaningful decisions and removes any expectation of a proposal quota.'],
  mq_mod_solo:['Solo',null,'Wraps the existing Solo guidance in its own named modifier block.'],
  mq_mod_masquerade:['Masquerade',null,'Wraps the existing Masquerade guidance in its own named modifier block.'],
  mq_mod_crucible:['Crucible',null,'Wraps the existing Crucible guidance in its own named modifier block.'],
  mq_mod_deaddove:['Dead Dove',null,'Wraps the existing Dead Dove guidance in its own named modifier block.'],
  mq_resolver:['Narration settings',null,'Reorganizes the compiled settings for tense, point of view and other writing controls as a named settings block.'],
  mq_persona:['Persona and player authorship',null,'Specifies who writes the player character in each control mode. In the default mode the player supplies the character’s reactions and internal state.'],
};

const regexGroups=[
  ['rc-evidence-references','Saved evidence in Pushback','psd_cognitive_limits',/evidence reference|stored evidence anchors|resolved evidence ID/i,'A judgment could show a short evidence description without looking up a saved belief.','When the model cites evidence that the player already knows, the display looks up the listener’s saved belief and shows its evidence. Missing references display a short unavailable message.'],
  ['rc-selective-visibility','Conceal private facts and attention reasons','psd_metagaming',/Veil|private attention reason|public attention readout/i,'The companion shows knowledge and attention with the earlier display rules.','Adds display rules to veil secret contents and holder identities and remove private reasons from the attention readout.'],
  ['rc-information-spread-display','Show how information spreads','psd_metagaming',/Information spread|Information transmission|Misbelief owner|acquired holder|Publicization row|Transmission row/i,'Knowledge listed holders and misbeliefs without this transfer readout.','Shows sources, recipients, new holders, and newly public facts alongside Knowledge. The prompt limits the report to developments the player can know.'],
  ['rc-causal-panels','Event and claim cards','display-panels',/causal|Label (events|claims|context|kind|when|cause_ids|consequences|status|truth|established_by|evidence|known_by|previous_truths|correction_reason|speaker|assertion|event_id|accuracy|assessment)$|\b(Status|Accuracy|Established through) /i,'The earlier Events & Claims display uses a separate record.','Shows linked event and claim cards with status, claim accuracy, and how the facts were established. The rules can display an amendment alongside an assessment or on its own.'],
  ['rc-outcome-readouts','New outcome and reaction cards','display-dashboard',/\b(?:outcome|reaction|attempt ribbon|unified resolution)|(?:outcome_integrity|reaction_cue|attempt_outcome)/i,'The earlier display includes a standalone Reaction Commitments panel and the prior outcome treatment.','Shows an attempt result and its consequence separately, with a new Reaction Commitments card. Legacy formatting variants for these readouts are disabled.'],
  ['rc-character-readouts','Character readouts in the assessment','psd_cognitive_limits',/Cognition|hypothes|belief|plausibility|current thought|current thinking|Pushback|Label (heard|understood|judgment|basis)$|interpretation|Chorus|NPC objective/i,'Attention, cognition, and NPC assessments use the earlier record layouts.','Adds character cards for attention, objectives, interpretation and current thinking, plus highlights for adopted hypotheses and separate states for a judgment and its evidence.'],
  ['rc-world-rulings-display','World rulings in the reply','display-panels',/World ruling|adjudication/i,'Consequential rulings did not have this dedicated format.','Shows accepted, rejected and qualified declarations with the visible ruling and a short reason.'],
  ['rc-patch-warning','Warn when a memory patch does not render','display-recover-contained',/Unrendered patch warning/i,'There was no dedicated warning for an unrendered patch.','Shows a warning to check stored values when the reply contains a patch that did not render.'],
  ['rc-assessment-finishing','Assessment labels and section layout','display-dashboard',/.+/,'The assessment uses the earlier headings, grouping and order.','Adds section labels, icons, ordering, and empty-group cleanup across the redesigned companion.'],
];

export function selectiveNotes(previous,versions){
  const earlier=versions.find(v=>v.id==='plot-1-7');
  const latest=versions.find(v=>v.id===plot);
  const states=(before,after)=>Object.fromEntries(versions.map(v=>[v.id,v.id===plot?after:before]));
  const note=(id,title,kind,scope,icon,ids,before,after)=>({id,title,kind,scope,icon,source:{kind,ids},states:states(before,after)});
  const notes=previous.map(n=>({...n,states:{...n.states,[plot]:updates[n.id]??(n.id.startsWith('display-recover-')||/^display-(nested|fenced|mismatched|opening|closing|naked)/.test(n.id)?'Updates recovery for the revised assessment fields when a model emits misplaced wrappers or raw JSON.':n.states[earlier.id])}}));
  for(const n of notes){
    if(['mq_exquisite_corpse','psd_adaptive_direction','mq_sc_resolver'].includes(n.id))n.scope='system';
  }
  notes.push(note('rc-collision-controls','Semantic Collision switches','prompts','system','mq_sc_resolver',
    ['6ffcb4e8-d32c-5c88-aa68-20c4e2e01cdb','mq_sc_character','mq_sc_narrative','mq_sc_atmosphere','mq_sc_ec'],
    'The Semantic Collision category offers dedicated creative switches.', 'Removed the category and its Character, Narrative, Atmosphere and Exquisite Corpse switches. Dialogue & Social Expression and the resolver have their own removal notes.'));
  for(const [id,[title,before,after]] of Object.entries(prompts)){
    notes.push(note(id,title,'prompts',id==='psd_consequence_integrity'?'system':'prompt',id==='psd_consequence_integrity'?'psd_world_consistency':id,[id],
      before??'Earlier editions use the prior form of this instruction.',after));
  }
  const groups=[
    ['rc-prompt-headings','Prompt section headings','setting-categories',['3ced8f16-78ab-57ca-8c77-da7b394d9d70','4455ea03-e243-5c0c-b8a3-1dc13808d66e','5ae35000-560b-5f38-aa55-e6cc0149365f','0544c71f-4261-5f43-9ad4-ebc3e34ac507','ffe742d1-0a86-54ec-94f8-ee192b8ad7f7','267b1c3d-a154-5284-89ed-03f3380975af','029bb879-a8de-5472-9284-4a9751ab2518','1ffbd258-f07e-5402-a2f6-bae4416b1439','b5a0cba8-80d7-504a-8853-90cc4a171d20','879e7389-140f-59fa-b5ce-858273f7d7c8','cf2768cf-9761-5981-8705-7b209393de23'],'Renames or moves headings for preamble, writing standards, specialty systems, attention and pacing.'],
    ['rc-context-markers','Context and clearance blocks','mq_preamble',['mq_clearance_heavy','mq_clearance_light','mq_card','mq_wi_intro','mq_wi_close','mq_transcript_intro','mq_transcript_close'],'Names or revises the blocks that separate character cards, world information, session history and clearance instructions.'],
  ];
  for(const [id,title,icon,ids,after] of groups)notes.push(note(id,title,'prompts','setup',icon,ids,'These blocks use the earlier prompt structure.',after));
  notes.push(note('rc-invocation-display','Board invocation styling','regex','display','display-invocation',['7fc0f15f-3692-4c5b-9a63-1a22a7c73fcf'],'The standalone Board invocation uses the previous layout.','Restyles the standalone invocation in the revised companion display.'));
  const oldRules=new Set(earlier.regex.map(r=>r.id));
  const uncovered=latest.regex.filter(r=>!oldRules.has(r.id));
  for(const [id,title,icon,pattern,before,after] of regexGroups){
    const ids=uncovered.filter(r=>pattern.test(r.scriptName)).map(r=>r.id);
    const selected=new Set(ids);
    for(let i=uncovered.length-1;i>=0;i--)if(selected.has(uncovered[i].id))uncovered.splice(i,1);
    notes.push(note(id,title,'regex','display',icon,ids,before,after));
  }
  return notes;
}
