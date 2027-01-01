const $=i=>document.getElementById(i),say=t=>$('msg').textContent=t;let db,cur={items:[]};
const url=p=>db.getPublicUrl(p).data.publicUrl;
async function put(name,body,type){const{error}=await db.upload(name,body,{upsert:true,contentType:type,cacheControl:'0'});if(error)throw error;return url(name)}
function list(){$('list').replaceChildren(...cur.items.map((m,i)=>{const d=document.createElement('div'),e=document.createElement(m.video?'video':'img'),b=document.createElement('button');e.src=m.src;b.textContent='Remove';b.onclick=()=>{cur.items.splice(i,1);list();say('Removed. Press Save.')};d.append(e,b);return d}))}
async function shrink(f){if(!/^image\/(jpeg|png|webp)$/.test(f.type))return f;const i=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1600/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return new Promise(ok=>c.toBlob(ok,'image/jpeg',.85))}
(async()=>{try{db=supabase.createClient(SUPABASE_URL,SUPABASE_KEY).storage.from('gift');
const r=await fetch(url('gift.json')+'?t='+Date.now());if(r.ok)cur=await r.json();cur.items=cur.items||[];
$('mute').checked=!!cur.mute;$('mv').value=cur.mv??15;$('cut').value=cur.cut||'';list();$('save').disabled=false;say('Ready.')}catch(e){say('Check config.js: '+e.message)}})();
$('save').onclick=async()=>{$('save').disabled=true;try{let n=0;
for(const f of $('media').files){if(/\.hei[cf]$/i.test(f.name))throw Error(f.name+' is HEIC. Convert it to JPG.');say('Uploading '+f.name+'…');const b=await shrink(f),ext=b===f?f.name.split('.').pop().toLowerCase():'jpg';
cur.items.push({video:f.type.startsWith('video'),src:await put(Date.now()+'-'+(n++)+'.'+ext,b,b.type)});list()}$('media').value='';
const s=$('song').files[0];if(s){say('Uploading song…');cur.song=await put('song-'+Date.now()+'.'+s.name.split('.').pop(),s,s.type);$('song').value=''}
cur.mute=$('mute').checked;cur.mv=+$('mv').value;cur.cut=+$('cut').value||0;
await put('gift.json',new Blob([JSON.stringify(cur)],{type:'application/json'}),'application/json');say('Saved. Reload her site to see it.')}catch(e){say('Not saved: '+e.message)}$('save').disabled=false};
