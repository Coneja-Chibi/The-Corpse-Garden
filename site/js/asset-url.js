const version=new URL(import.meta.url).searchParams.get('v');
export function assetUrl(url){
  return version?`${url}${url.includes('?')?'&':'?'}v=${encodeURIComponent(version)}`:url;
}
