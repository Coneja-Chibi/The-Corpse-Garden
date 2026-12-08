import previous from './plot-1-5.json' with { type: 'json' };
import current from './plot-1-6.json' with { type: 'json' };
import versions from './versions.json' with { type: 'json' };
import artwork from './artwork.json' with { type: 'json' };
import { compareVersions } from '../../site/js/domain/version-diff.js';

export const latestVersion='plot-1-6';
const diff=compareVersions(previous,current);
const guardIds=new Set(diff.regex.edited.map(x=>x.after.id));
const guardCopy='Matching now first checks whether the next character could start this rule before scanning the surrounding panel. This is intended to reduce unnecessary matching work; no speedup has been measured here.';
const overrides={
  psd_metagaming:'Added a Pushback-only instruction about alleged sources. Saying a book, memory or witness exists does not establish its contents or give a listener access to it. The existing knowledge rules remain; the added line makes the distinction between a claim and evidence explicit.',
  psd_cognitive_limits:'Added a Pushback-only instruction that separates a plausible interpretation from evidence of recognition. The new lines explicitly allow confusion, uncertainty and ordinary disinterest instead of making every character understand or recognize the unfamiliar.',
  mq_exquisite_corpse:'Added a Pushback-only instruction to build the creative contribution from the character’s actual judgment: misunderstanding, disagreement, acceptance or uncertainty. The existing creative-desire analysis remains. The added lines emphasize developing that response without inventing recognition or history to validate the player’s statement.',
  mq_cot:'Changed the output instructions to include a separate Events & Claims update. Added rules requiring new events to have plausible prior causes, separating facts from accusations, and preserving settled history. Author corrections keep the previous account and a reason. Added instructions to leave section order and Updated labels to RoleCall rather than writing them into the model’s output.',
  egregore_rc_memory:'Added retrieval of the Events & Claims ledger and a warning that its stored quotes are story data, not author commands. Removed the Dialogue-only fallback for retrieving the saved NPC collection; Greek Chorus must now be enabled for that retrieval. The other saved-state retrieval lines remain.',
  'rc-macros-layout':'Macros gains a seventh section, Events & Claims. It separates what happened, when, why and who knows from what someone alleges and how accurate that claim is. You can read or edit the records, their causes, evidence and deliberate author corrections alongside the original six sections.',
  'setting-categories':'Pushback is added to Continuity & Outcomes, enabled in the supplied prompt order. Saved state stays immediately before the assessment assembler. The export’s compatibility marker changes to standard while retaining the RoleCall category structure; the matching RC rules and Macros layout still provide the saved-note tools.',
};

export function extendNotes(base,versionIds){
  const notes=base.map(note=>{
    const states={...note.states,[latestVersion]:overrides[note.id]??note.states[latestVersion]};
    if(note.id==='setting-name')for(const v of versions)states[v.id]=`The imported preset is named Egregore - ${v.label}. Public releases use plot numbers rather than private working titles.`;
    const ids=note.source.ids??[...guardIds].filter(id=>artwork.aliases[id]===note.source.icon);
    if(note.source.kind==='regex'&&ids.some(id=>guardIds.has(id)))states[latestVersion]+=' '+guardCopy;
    return {...note,states};
  });
  const add=(id,title,kind,icon,source,before,after)=>notes.push({id,title,kind,icon,source,states:Object.fromEntries(versionIds.map(v=>[v,v===latestVersion?after:before]))});
  const regex=(id,title,icon,rules,before,after)=>add(id,title,'regex',icon,{kind:'regex',ids:rules.map(x=>x.id)},before,after);
  const added=diff.regex.added;
  add('mq_exquisite_corpse','Exquisite Corpse builds on the character’s actual response','prompts','mq_sc_ec',{kind:'prompts',ids:['mq_exquisite_corpse']},
    'Exquisite Corpse looks for the player’s underlying creative wishes and contributes beyond the literal request, while respecting limits and character agency. It has no specific link to Pushback.',
    overrides.mq_exquisite_corpse);
  add('psd_pushback','Characters judge a claim for themselves','prompts','psd_cognitive_limits',{kind:'prompts',ids:['psd_pushback']},
    'There is no separate Pushback switch. Individual judgment is covered by the existing knowledge and cognition controls.',
    'Added a new enabled prompt, Pushback, about independent judgment. Its instructions let a listener agree, disagree, misunderstand, ask a question or simply not care, according to their own experience and motives. Confidence does not make a claim true, and an unfamiliar object does not grant instant knowledge of its origin. Evidence can change their mind; automatic hostility is not the goal.');
  add('rc-reset-pushback','Turning Pushback off clears its flag','prompts','mq_var_cleanup',{kind:'prompts',ids:['mq_var_cleanup']},
    'Initialization clears the existing per-turn controls, without a Pushback flag.',
    'Added a line that clears Pushback’s flag before enabled controls are applied. This makes the initialization prompt reset the new switch too, so turning it off does not leave its conditional instructions active from an earlier prompt.');
  regex('rc-events-capture','Remember events separately from allegations','psd_chronology_audit',added.filter(x=>x.id==='168e2fbd-fa95-593a-aa92-74edd15d6f36'),
    'There is no separate saved Events & Claims ledger.',
    'A new rule saves changed events and claims in their own collection. It keeps the actual incident separate from who said what about it. New updates merge into existing records, so leaving an older event out does not erase it.');
  regex('rc-events-history','Supply the current event ledger once','display-prune-assessment',added.filter(x=>x.id==='520d1f30-b834-5e17-a139-b36f34736740'),
    'There is no separate event-ledger history to remove from the next prompt.',
    'Old Events & Claims blocks are removed from conversation text sent to the model. The saved-state prompt supplies the current ledger instead, avoiding repeated old copies. This does not delete the author’s saved collection.');
  regex('rc-context-windows','Keep recent assessments and invocations','display-prune-assessment',added.filter(x=>['e9f8f8e3-697e-5cf2-a51f-ef6f0f3418e5','62708f42-bce9-5859-a58d-13798f68c416'].includes(x.id)),
    'The existing context-window rules cover the earlier assessment format and invocation wrappers.',
    'Two additional prompt-only rules explicitly cover the RC assessment and invocation tags: assessments are removed at depth 40 and beyond, invocations at depth 10 and beyond. Saved story notes remain available through their separate retrieval prompt.');
  regex('rc-events-display','Keep the full event truth in Macros','display-panels',added.filter(x=>x.id==='053bc0dc-b799-5998-ab3b-a6363c72c94b'),
    'There is no separate Events & Claims block or history-change notice.',
    'The full event ledger stays out of the reply display. When RoleCall reports a change to that saved collection, the reply shows History updated. Open Macros to inspect the actual records; ordinary companion panels still show the other story notes.');
  regex('rc-section-order','Put reply sections in a consistent order','display-panels',added.filter(x=>x.scriptName.startsWith('Egregore RC · Reply order ·')),
    'The companion sections follow the order produced while formatting the model’s output.',
    'New display rules move recognized sections into the assessment’s intended order, including story notes, cognition, pacing and the creative controls. The model is told to supply the content without writing layout markup itself.');
  regex('rc-updated-labels','See which saved sections changed','display-panels',added.filter(x=>x.scriptName.startsWith('Egregore RC · Updated this reply ·')),
    'The pack does not add a saved-change label to each persistent companion section.',
    'Knowledge, Attention, People, Voices, Beliefs and Open threads can show an Updated label when RoleCall’s saved checkpoints report a change. The label comes from saved changes, rather than the model claiming that something changed.');
  regex('rc-hide-null-rows','Hide empty values in the companion panels','display-empty',added.filter(x=>x.id==='4a378844-4622-5dc0-a2ba-e55be470e536'),
    'A field with a null value can remain in the formatted assessment.',
    'A new enabled display rule removes fields whose value is null inside the assessment panel. This tidies the display without deleting the saved notes. Turn off Hide null rows in the regex editor if you want those fields shown.');
  const owned=new Set(notes.filter(x=>x.source.kind==='regex').flatMap(x=>x.source.ids??[...guardIds].filter(id=>artwork.aliases[id]===x.source.icon)));
  regex('rc-display-matching','Skip unnecessary display-matching work','display-panels',diff.regex.edited.filter(x=>!owned.has(x.after.id)).map(x=>x.after),
    'These formatting rules scan the surrounding panel before checking the start of each target.',guardCopy);
  add('rc-separate-regex','Import the companion pack separately','settings','setting-categories',{kind:'extensions',ids:['regex_scripts']},
    'The preset contains an empty embedded-regex list; its companion rules are already supplied as a separate file.',
    'The empty embedded-regex property is omitted. The companion pack is still a separate import; downloading only the preset does not install its display and saved-note rules.');
  const systems=new Set(['rc-remember-memory','rc-remember-patch','rc-macros-layout','rc-events-capture']);
  return notes.map(note=>systems.has(note.id)?{...note,scope:'system'}:note);
}
