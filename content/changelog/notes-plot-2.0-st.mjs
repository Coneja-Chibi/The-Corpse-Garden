const st='plot-2-0-st';
const descriptions={
  mq_readme:'The setup note asks for the bundled preset regex and the Deltas Quick Reply set.',
  mq_cot:'The companion assessment shows what matters this turn. The model saves a compact update for changed records and can leave the update out when nothing changed.',
  egregore_rc_memory:'The next prompt receives one assembled memory ledger. Quick Replies rebuild it from the selected chat history and any manual edits.',
  'rc-macros-layout':'Open the Egregore memory dashboard in the Quick Replies bar to inspect your saved records, edit a field, or add and delete supported records.',
  'rc-remember-memory':'The ST Quick Reply set reads completed replies and applies updates by record ID. A reply that only changes one record leaves the other records stored.',
  'rc-remember-patch':'A saved update can replace a record or explicitly remove it. You can also open the memory dashboard and correct a record yourself.',
  'rc-hide-memory-history':'ST hides private update blocks and old memory snapshots from ordinary history. It supplies the assembled ledger once.',
  'rc-combine-snapshot':'The assessment shows details from this reply. Open the dashboard to inspect the full saved ledger.',
  'rc-dashboard-adapter':'Uses SillyTavern-compatible CSS for the assessment. The card styling works on saved replies after reimporting the preset.',
  'rc-events-capture':'Events and claims use their own record IDs in the ST memory ledger. Claims link to the relevant event.',
  'rc-events-history':'Saved events and claims arrive as part of the assembled ST ledger.',
  'rc-updated-labels':'ST keeps the assessment badges it can derive from the reply. Manual edits also get an optional expandable chat notice.',
  'rc-evidence-references':'The ST assessment can show evidence written in the reply. Automatic lookups of RC saved belief citations are specific to RoleCall.',
  'rc-patch-warning':'The dashboard reports when a manual edit is recorded but cannot be applied. The replay status identifies memory limits or invalid updates.',
  'rc-separate-regex':'ST bundles the companion regex inside the preset. Allow the bundled rules when importing. The standalone pack is available for a manual install.',
  'rc-display-matching':'The display checks likely field names and shapes before scanning the assessment. This makes large assessments faster to format.',
  'setting-categories':'The prompt list groups this edition’s controls into writing, specialty systems, attention, chronology, outcomes and pacing.',
};

export function stDeltasNotes(previous,versions){
  const notes=previous.map(note=>({...note,states:{...note.states,[st]:descriptions[note.id]??note.states['plot-2-0']}}));
  const add=(id,title,kind,scope,icon,ids,before,after)=>notes.push({
    id,title,kind,scope,icon,source:{kind,ids},
    states:Object.fromEntries(versions.map(v=>[v.id,v.id===st?after:before])),
  });
  add('st-memory-notices','Memory edit notices','regex','system','display-dashboard',
    ['94d03be6-d507-4a32-ba8b-a4a3ce49e4cc','77fb993d-dcb9-4a96-b9c9-2bc6bd3b8338'],
    'This edition does not use the ST Deltas dashboard notices.',
    'Click a notice to open the saved version of that record. Use Edit notices in the dashboard to hide or show notices for this chat. The private updates are still available to memory replay.');
  add('st-native-controls','Player control, viewpoint and length','prompts','setup','setting-categories',
    ['mq_control_user','mq_pov_1st','mq_pov_2nd','mq_pov_3rd','mq_len_short','mq_len_adaptive','mq_len_long'],
    'The controls use the earlier preset’s settings.',
    'These controls set flags that SillyTavern can read when assembling the selected player role, point of view and response length.');
  add('st-legacy-contrast-heading','Legacy Creative Contrast heading','regex','display','display-panels',
    ['d1291baf-213b-40e6-b0cb-f7296e84dc0d'],
    'Older companions may have a Creative Contrast heading.',
    'The retained label rule can format older replies. Plot 2.0 retires the Creative Contrast writing system.');
  return notes;
}
