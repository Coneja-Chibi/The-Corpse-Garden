export const persistentVersion='plot-1-5';
export const persistentOverrides={
  mq_cot:'The assessment is split into this turn’s transient decisions and a separate memory delta. Only changed knowledge, people, attention, voices, beliefs and open threads need to be emitted. RoleCall merges those updates into saved state; omitted records remain stored. Explicit JSON Patch edits handle corrections and deletions. The original writing rules and switches still govern what the model computes.',
  'setting-name':'The imported preset uses its public plot number.',
  'setting-categories':'The export is explicitly marked as a RoleCall edition. Its Final Assembly category includes Saved state immediately before the JSON submission assembler. The existing category consolidation remains in place.',
};

export function persistentNotes(versionIds){
  const note=(id,title,kind,icon,source,before,after)=>({id,title,kind,icon,source,states:Object.fromEntries(versionIds.map(version=>[version,(version===persistentVersion||version==='plot-1-6')?after:before]))});
  const regex=(id,title,icon,sourceId,before,after)=>note(id,title,'regex',icon,{kind:'regex',ids:[sourceId]},before,after);
  return [
    note('egregore_rc_memory','Saved state is brought into the next prompt','prompts','mq_board_archivist',{kind:'prompts',ids:['egregore_rc_memory']},
      'There is no dedicated retrieval prompt for persistent RoleCall memory. Continuity relies on the records present in the conversation.',
      'A new prompt reads the existing egregore variable through state.get, immediately before the assessment instructions. It includes only enabled systems. A blank field means there is no saved record yet; unchanged saved records do not need to be repeated by the model.'),
    regex('rc-remember-memory','Remember changes without losing the rest','display-recover-contained','22efd8d9-7dac-5674-af2c-fd89ce3026ba',
      'The companion pack formats assessments but has no rule that commits an egregore memory delta into saved variables.',
      'The new memory capture validates structured JSON and merges it into egregore. Objects merge recursively, and secret records, including nested secrets, merge by stable id. Omitted records remain stored. Plain lists and tuple arrays replace when supplied. This export requests a merged snapshot inside the reply for the dashboard to format.'),
    regex('rc-remember-patch','Correct or remove a specific saved value','psd_meta_mistakes','f52bb6c2-b49c-50f6-ab85-5c7e07727485',
      'There is no dedicated rule for explicit edits to the persistent egregore variable.',
      'A separate capture accepts an egregore_patch JSON Patch array. The preset asks for guarded add, remove, replace or test operations instead of resending an entire collection. A failed identity test rejects the patch rather than editing the wrong secret. Omission alone never deletes a record.'),
    regex('rc-hide-memory-history','Send the current state once','display-prune-assessment','a128ec81-8d90-5bf0-a58d-03966f7f1af7',
      'There is no rule specifically removing historical memory and patch blocks from prompt assembly.',
      'Historical memory and patch blocks are removed from the model’s prompt at every depth. The separate retrieval prompt supplies the selected current state once. This does not delete the visible conversation or recapture old replies.'),
    regex('rc-empty-metadata','Hide an empty metadata block','display-empty','fbd870a1-8eff-5777-a747-6b301da952c1',
      'The existing empty-assessment cleanup does not cover the new memory and patch block names.',
      'An additional display-only rule hides empty-object assessment, memory or patch blocks. A reply with no changed persistent fields can emit an empty memory object without showing an empty panel.'),
    regex('rc-combine-snapshot','Show retained information inside the reply','display-panels','912a3319-d121-5ee7-a3f4-54b705fcf743',
      'There is no adapter combining a transient assessment with a hydrated persistent-memory snapshot.',
      'A display-only adapter joins the turn’s assessment with the merged memory snapshot for the original dashboard. Unchanged saved information can therefore remain visible inside that reply. Saving a variable by itself does not display it everywhere; this pack supplies the capture snapshot and display rules.'),
    regex('rc-dashboard-adapter','Keep the original dashboard renderer','display-recover-close','445fa615-78f5-54af-a9ca-b76785c4444a',
      'The existing renderer does not have a dedicated adapter for the new memory and patch tags.',
      'A display-only adapter translates the assessment, memory and patch wrappers into the format expected by the original dashboard. The original 203 rules are retained after the six new rules; this layer does not replace the authored writing preset with a separate tracker.'),
    note('rc-macros-layout','Read and edit the saved collection in Macros','settings','efa2d7ec-6425-5ced-8d45-8d14c385bd69',{kind:'settings',ids:['macros_layout']},
      'This export does not include a section schema for RoleCall’s Macros tab.',
      'The preset includes a macros_layout declaration with Knowledge, People, Attention, Voices, Beliefs and Open threads, all bound to egregore. It describes nested secrets, individual holders, stable IDs, named records and weighted fields. RoleCall’s existing Macros tab provides read, edit and JSON views, with validation and review before saving.'),
  ];
}
