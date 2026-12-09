// JSON object key order is not a behavioral change; array order is retained.
export function canonical(value) {
 if (Array.isArray(value)) return '['+value.map(canonical).join(',')+']';
 if (value && typeof value==='object') return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
 return JSON.stringify(value);
}
const equal=(a,b)=>canonical(a)===canonical(b);
export function changedPassages(before,after) {
 const old=before===undefined?[]:String(before).split('\n').filter(x=>x.trim());
 const next=after===undefined?[]:String(after).split('\n').filter(x=>x.trim());
 // Count repeated lines so a removed duplicate is still visible.
 const subtract=(source,other)=>{const counts=new Map();for(const line of other)counts.set(line,(counts.get(line)||0)+1);return source.filter(line=>{const count=counts.get(line)||0;if(count){counts.set(line,count-1);return false;}return true;});};
 return {removed:subtract(old,next),added:subtract(next,old)};
}
export function fields(a={},b={}) {
 return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>!equal(a[k],b[k])).map(key=>({key,before:a[key],after:b[key]}));
}
function collection(a,b,key) {
 const old=new Map(a.map(x=>[x[key],x])),next=new Map(b.map(x=>[x[key],x]));
 return {
  added:b.filter(x=>!old.has(x[key])),removed:a.filter(x=>!next.has(x[key])),
  edited:b.filter(x=>old.has(x[key])&&!equal(old.get(x[key]),x)).map(after=>({before:old.get(after[key]),after,fields:fields(old.get(after[key]),after)}))
 };
}
function moved(a,b) {
 const commonA=a.filter(x=>b.includes(x)),commonB=b.filter(x=>a.includes(x));
 const dp=Array.from({length:commonA.length+1},()=>new Uint16Array(commonB.length+1));
 for(let i=commonA.length-1;i>=0;i--)for(let j=commonB.length-1;j>=0;j--)dp[i][j]=commonA[i]===commonB[j]?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1]);
 const kept=new Set();let i=0,j=0;
 while(i<commonA.length&&j<commonB.length){
  if(commonA[i]===commonB[j]){kept.add(commonA[i]);i++;j++;continue;}
  const skipA=dp[i+1][j],skipB=dp[i][j+1];
  if(skipA>skipB||(skipA===skipB&&commonA[i]<commonB[j]))i++;
  else j++;
 }
 return commonB.filter(x=>!kept.has(x)).map(id=>({id,before:a.indexOf(id),after:b.indexOf(id)}));
}
export function compareVersions(from,to) {
 const prompts=collection(from.preset.prompts,to.preset.prompts,'identifier');
 const regex=collection(from.regex,to.regex,'id');
 prompts.moved=moved(from.preset.prompts.map(x=>x.identifier),to.preset.prompts.map(x=>x.identifier));
 regex.moved=moved(from.regex.map(x=>x.id),to.regex.map(x=>x.id));
 const settings=fields(from.preset,to.preset).filter(x=>!['prompts','prompt_order','extensions'].includes(x.key));
 const extensions=fields(from.preset.extensions,to.preset.extensions);
 const orders=collection(from.preset.prompt_order,to.preset.prompt_order,'character_id');
 const orderChanges=orders.edited.map(({before,after})=>({
  character:after.character_id,
  ...collection(before.order,after.order,'identifier'),
  moved:moved(before.order.map(x=>x.identifier),after.order.map(x=>x.identifier)),
  metadata:fields(before,after).filter(x=>x.key!=='order')
 }));
 const count=part=>part.added.length+part.removed.length+part.edited.length+part.moved.length;
 const total=count(prompts)+count(regex)+settings.length+extensions.length+orders.added.length+orders.removed.length+orderChanges.reduce((sum,x)=>sum+count(x)+x.metadata.length,0);
 return {prompts,regex,settings,extensions,orders,orderChanges,total,identical:total===0};
}
