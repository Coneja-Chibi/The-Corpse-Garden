const rc='plot-1-7',st='plot-1-7-st';
const changes={
  egregore_rc_memory:'Added a line that reads the saved current-thinking roster when Cognition is off. This lets the model clear an old active roster instead of leaving yesterday’s thoughts on display. It does not remove the character’s held beliefs or earlier records.',
  mq_cot:'Added instructions separating current thinking from held assumptions. Only characters facing a relevant uncertainty or acting on a belief need a current entry; an uneventful turn can have none. Each turn replaces the complete current-thinking roster through the existing memory patch, so uninvolved characters drop out of that view. Consequential beliefs are saved separately with stable IDs, their evidence and links to beliefs they revise. Returning characters keep relevant, unsuperseded beliefs until accessible evidence or changed incentives justify revision. Turning Cognition off clears only the current roster. The existing hypothesis scores and selection rules remain.',
  'rc-macros-layout':'Changed the Beliefs section to separate Current thinking, Held assumptions by character, and earlier saved assumptions. A held record can include its topic, belief, when it formed, available evidence, hypotheses and the IDs of beliefs it revises. Earlier character records remain in place rather than being rewritten or discarded.',
};

export function cognitionNotes(previous){
  const notes=previous.map(note=>({...note,states:{...note.states,[st]:note.states['plot-1-6-st'],[rc]:changes[note.id]??note.states['plot-1-6']}}));
  notes.push({
    id:'rc-current-cognition',title:'Show current thinking without replaying old beliefs',kind:'regex',scope:'display',icon:'psd_cognitive_limits',
    source:{kind:'regex',ids:['a790bc3c-9cd8-5caa-ae10-0ec090cc790f']},
    states:Object.fromEntries(Object.keys(notes[0].states).map(version=>[version,version===rc
      ?'Added an enabled display rule that shows only the current-thinking entries in new-format Cognition panels. Held assumptions and earlier saved records stay in Macros rather than being repeated as if everyone were thinking about them now. Older replies without the new current-thinking field retain their original display. This is a display change; it does not delete saved beliefs.'
      :'There is no separate display rule for a current-thinking roster. Saved cognition can include earlier character records without distinguishing them from this turn’s active thinking.'])),
  });
  return notes;
}
