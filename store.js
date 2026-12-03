/* Helyi tárolás: minden adat a telefonon marad (localStorage). */
(()=>{
const P="gainz:",ME="data/users/me/";
const keys=()=>Object.keys(localStorage).filter(k=>k.startsWith(P+ME));
const read=path=>{const v=localStorage.getItem(P+path);return v===null?null:JSON.parse(v)};
const snap=v=>({exists:v!==null,data:()=>v});
const doc=path=>({get:async()=>snap(read(path)),set:async d=>localStorage.setItem(P+path,JSON.stringify(d)),delete:async()=>localStorage.removeItem(P+path)});
const collection=path=>{const q={orderBy:()=>q,limit:()=>q,get:async()=>({docs:keys().map(k=>k.slice(P.length)).filter(k=>k.startsWith(path+"/")&&!k.slice(path.length+1).includes("/")).map(k=>snap(read(k))).sort((a,b)=>b.data().date-a.data().date)})};return q};
const db={doc,collection};
window.claude={use:async name=>{try{localStorage.setItem(P+"test","1");localStorage.removeItem(P+"test")}catch(e){return null}
 return name==="db"?db:{id:async()=>"me"}}};
window.gainzStore={
 dump:()=>({app:"gainz",version:1,saved:new Date().toISOString(),docs:Object.fromEntries(keys().map(k=>[k.slice(P.length),read(k.slice(P.length))]))}),
 check(f){if(f?.app!=="gainz"||!f.docs||!Object.entries(f.docs).every(([k,v])=>k.startsWith(ME)&&v&&typeof v==="object"))throw new Error("bad file");return f},
 restore(f){this.check(f);const old=this.dump().docs;
  const put=docs=>{keys().forEach(k=>localStorage.removeItem(k));for(const[k,v]of Object.entries(docs))localStorage.setItem(P+k,JSON.stringify(v))};
  try{put(f.docs)}catch(e){put(old);throw e}
  if(f.docs[ME+"settings"])localStorage.setItem("lang",f.docs[ME+"settings"].lang)}};
navigator.storage?.persist?.();
})();
