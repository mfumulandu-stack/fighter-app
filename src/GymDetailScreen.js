// Die Detail-Ansicht eines Gyms: Infos, Bewertung abgeben, Kontakt,
// und fuer Admins der Bearbeiten-Modus.
//
// Bewusst als eigene Datei ausgelagert - eine klar abgegrenzte Ansicht,
// die alles Noetige als Prop bekommt (gym, gymRatings, session, ...).
//
// HINWEIS: Der Code ist unveraendert aus App.js hierher verschoben worden.
// Die Komponente definiert SUPA_URL/SUPA_KEY weiterhin intern selbst -
// das war schon vorher so und wurde bewusst nicht angetastet, damit sich
// beim Verschieben garantiert nichts am Verhalten aendert.

import { useState, useEffect } from 'react';
import { shareLink, inviteUrl } from './growth';
import { gymDestination, routeOptions, isAppleDevice, ratingDistribution } from './gymDetailHelpers';
/* GYM-DETAIL-2 */

function GymDetailScreen({gym,gymKey,gymRatings,gymLogos,isAdmin,session,myProfile,onGymUpdate,rateGym,onClose,darkMode}){
  if(!gym)return(<div style={{position:'fixed',inset:0,background:'#F5F6F8',zIndex:250,display:'flex',alignItems:'center',justifyContent:'center'}}><button onClick={onClose} style={{padding:'12px 24px',background:'#345C85',color:'#fff',border:'none',borderRadius:10,fontSize:16,cursor:'pointer'}}>Zurück</button></div>);
  // Normalize gym data to avoid crashes with DB gyms missing fields
  gym={styles:[],members:0,rating:0,founded:'',street:'',zip:'',phone:'',website:'',hours:'',desc:'',code:'',...gym,styles:gym.styles&&gym.styles.length>0?gym.styles:[gym.style||'Kampfsport'],desc:gym.desc||gym.description||''};
  const isDark=darkMode===true;
  const bg=isDark?'#0B1420':'#F3F5F7';
  const card=isDark?'#111C2A':'#fff';
  const text=isDark?'#fff':'#101E35';
  const sub=isDark?'#89919D':'#89919D';
  const border=isDark?'#29394B':'#D5DCE5';
  const [editMode,setEditMode]=useState(false);
  const [shared,setShared]=useState(false);
  const [editName,setEditName]=useState(gym.name||'');
  const [editCity,setEditCity]=useState(gym.city||'');
  const [editAddress,setEditAddress]=useState(gym.address||'');
  const [editStyle,setEditStyle]=useState(gym.style||'');
  const [editDesc,setEditDesc]=useState(gym.desc||gym.description||'');
  const [editPhone,setEditPhone]=useState(gym.phone||'');
  const [editHours,setEditHours]=useState(gym.hours||'');
  const [saving,setSaving]=useState(false);
  const [coverUrl,setCoverUrl]=useState(gym.cover_url||'');
  const [coverBusy,setCoverBusy]=useState(false);
  const SUPA_URL='https://uykdrmymjvqgebsmndme.supabase.co';
  const SUPA_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5a2RybXltanZxZ2Vic21uZG1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2NzgzNDMsImV4cCI6MjA5MjI1NDM0M30.evhJ-C3jNPkcofVMOR50HHKR9KZ3w1k2TmY-N3jQFzk';
  // Kommentare/Rezensionen unter den Öffnungszeiten (siehe weiter unten im
  // Markup). Eigene kleine Tabelle gym_comments - bewusst getrennt von
  // gym_ratings (Sterne), weil Freitext etwas anderes ist als eine Zahl
  // und sich unabhängig voneinander ändern können soll.
  const [comments,setComments]=useState([]);
  const [loadingComments,setLoadingComments]=useState(true);
  const [commentsErr,setCommentsErr]=useState(false);
  const [commentText,setCommentText]=useState('');
  const [postingComment,setPostingComment]=useState(false);
  useEffect(()=>{
    let cancelled=false;
    setLoadingComments(true);
    fetch(SUPA_URL+'/rest/v1/gym_comments?gym_key=eq.'+encodeURIComponent(gymKey)+'&order=created_at.desc',{
      headers:{apikey:SUPA_KEY,Authorization:'Bearer '+SUPA_KEY}
    }).then(r=>r.json()).then(data=>{
      if(!cancelled){setComments(Array.isArray(data)?data:[]);setCommentsErr(!Array.isArray(data));}
    }).catch(e=>{console.error('gym_comments laden',e);if(!cancelled)setCommentsErr(true);}).finally(()=>{if(!cancelled)setLoadingComments(false);});
    return()=>{cancelled=true;};
  },[gymKey]);
  async function postComment(){
    if(!session||!commentText.trim())return;
    setPostingComment(true);
    try{
      const body={gym_key:gymKey,user_id:session.userId,author_name:myProfile?.name||'Fighter',author_avatar_url:myProfile?.avatar_url||null,comment:commentText.trim()};
      const res=await fetch(SUPA_URL+'/rest/v1/gym_comments',{
        method:'POST',
        headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+session.token,Prefer:'return=representation'},
        body:JSON.stringify(body)
      });
      if(res.ok){
        const data=await res.json();
        const created=Array.isArray(data)?data[0]:null;
        if(created)setComments(prev=>[created,...prev]);
        setCommentText('');
      }else{
        alert('Rezension konnte nicht gespeichert werden ('+res.status+').');
      }
    }catch(e){alert('Fehler: '+e.message);}
    setPostingComment(false);
  }
  async function deleteComment(id){
    if(!session)return;
    if(!window.confirm('Rezension wirklich löschen?'))return;
    try{
      const res=await fetch(SUPA_URL+'/rest/v1/gym_comments?id=eq.'+id,{
        method:'DELETE',
        headers:{apikey:SUPA_KEY,Authorization:'Bearer '+session.token}
      });
      if(res.ok){setComments(prev=>prev.filter(c=>c.id!==id));}
      else{alert('Löschen fehlgeschlagen ('+res.status+').');}
    }catch(e){alert('Fehler: '+e.message);}
  }
  // Verteilung der Sterne (5..1) aus ALLEN Bewertungen dieses Gyms, nicht nur eine Seite.
  const [dist,setDist]=useState([0,0,0,0,0]);
  const [distErr,setDistErr]=useState(false);
  const distKey=((gymRatings[gymKey]||{}).count||0)+':'+((gymRatings[gymKey]||{}).userRating||0);
  useEffect(()=>{
    let cancelled=false;
    fetch(SUPA_URL+'/rest/v1/gym_ratings?gym_key=eq.'+encodeURIComponent(gymKey)+'&select=stars&limit=5000',{
      headers:{apikey:SUPA_KEY,Authorization:'Bearer '+SUPA_KEY}
    }).then(r=>r.json()).then(rows=>{
      if(cancelled)return;
      if(Array.isArray(rows)){setDist(ratingDistribution(rows));setDistErr(false);}else setDistErr(true);
    }).catch(()=>{if(!cancelled)setDistErr(true);});
    return()=>{cancelled=true;};
  },[gymKey,distKey]);
  const destination=gymDestination(gym);
  /* ROUTE-CHOICE */
  const [routeSheet,setRouteSheet]=useState(false);
  const routeOpts=routeOptions(destination,typeof navigator!=='undefined'&&isAppleDevice(navigator.userAgent,navigator.platform,navigator.maxTouchPoints));
  const openRoute=(url)=>{setRouteSheet(false);try{const w=window.open(url,'_blank');if(!w)window.location.href=url;}catch(e){window.location.href=url;}};
  const startRoute=()=>{if(routeOpts.length===1)openRoute(routeOpts[0].url);else if(routeOpts.length>1)setRouteSheet(true);};
  const r=gymRatings[gymKey];
  const userRating=r?.userRating||0;
  const avgRating=r&&r.count>0?(r.total/r.count):gym.rating;
  const ratingCount=r?.count||0;
  const styleColors={'Boxing':'#345C85','Muay Thai':'#d35400','MMA':'#2980b9','BJJ':'#8e44ad','Kickboxing':'#e67e22','Wrestling':'#36966B','Grappling':'#16a085'};
  return(
    <div style={{position:'fixed',inset:0,background:bg,zIndex:250,overflowY:'auto',display:'flex',flexDirection:'column'}}>
      {/* HEADER */}
      <div style={{background:coverUrl?`linear-gradient(180deg,rgba(0,0,0,0.55) 0%,rgba(0,0,0,0.15) 35%,rgba(0,0,0,0.88) 100%),url("${coverUrl}") center/cover no-repeat #101E35`:`linear-gradient(135deg,#101E35,#2d2d2d)`,padding:coverUrl?'0 0 22px':'0 0 20px',minHeight:coverUrl?300:0,display:'flex',flexDirection:'column',justifyContent:'space-between',flexShrink:0}}>
        <div style={{display:'flex',alignItems:'center',padding:'calc(14px + env(safe-area-inset-top)) 16px 0',gap:10}}>
          <button onClick={onClose} style={{background:'rgba(255,255,255,0.1)',border:'none',color:'#fff',fontSize:18,cursor:'pointer',borderRadius:8,padding:'6px 12px',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700}}>←</button>
          <div style={{flex:1}}/>
          <button onClick={()=>shareLink({title:gym.name,text:'🥊 '+gym.name+(gym.city?' in '+gym.city:'')+' auf Fighter – schau dir das Gym an und finde Trainingspartner:',url:inviteUrl(myProfile&&myProfile.id),onCopied:()=>{setShared(true);setTimeout(()=>setShared(false),2500);}})} style={{background:'rgba(255,255,255,0.15)',border:'none',color:'#fff',fontSize:12,fontWeight:700,cursor:'pointer',borderRadius:8,padding:'6px 12px',fontFamily:'Barlow Condensed,sans-serif',letterSpacing:1}}>{shared?'✓ KOPIERT':'🔗 TEILEN'}</button>
          {isAdmin&&<button onClick={()=>setEditMode(e=>!e)} style={{background:editMode?'#36966B':'rgba(255,255,255,0.15)',border:'none',color:'#fff',fontSize:12,fontWeight:700,cursor:'pointer',borderRadius:8,padding:'6px 12px',fontFamily:'Barlow Condensed,sans-serif',letterSpacing:1}}>{editMode?'✓ MODUS':'✏️ BEARBEITEN'}</button>}
          <div style={{background:'rgba(255,255,255,0.08)',borderRadius:8,padding:'4px 10px'}}>
            <div style={{color:'#D4AF37',fontSize:12,fontWeight:700,display:'flex',alignItems:'center',gap:4}}>
              <span style={{fontSize:16}}>★</span>
              <span style={{fontSize:16}}>{avgRating.toFixed(1)}</span>
            </div>
          </div>
        </div>
        <div style={{padding:'16px 20px 0',textAlign:'center'}}>
          <div style={{width:72,height:72,borderRadius:20,background:'rgba(255,255,255,0.15)',border:'2px solid rgba(255,255,255,0.3)',display:'flex',alignItems:'center',justifyContent:'center',marginBottom:8,overflow:'hidden'}}>
            {(gymLogos&&gymLogos[gym.code]?.logo_url)||gym.logo_url
              ?<img loading="lazy" src={(gymLogos&&gymLogos[gym.code]?.logo_url)||gym.logo_url} style={{width:'100%',height:'100%',objectFit:'cover'}} alt=''/>
              :<div style={{color:'rgba(255,255,255,0.7)',fontSize:13,fontWeight:700,textAlign:'center',lineHeight:1.3}}>{(gym.name||'').split(' ').map(w=>w[0]).join('').slice(0,3)}</div>}
          </div>
          {editMode?(
            <div style={{width:'100%',padding:'12px 16px 0',display:'flex',flexDirection:'column',gap:8}}>
              {[['Name',editName,setEditName],['Stadt',editCity,setEditCity],['Adresse',editAddress,setEditAddress],['Stil',editStyle,setEditStyle],['Telefon',editPhone,setEditPhone],['Öffnungszeiten',editHours,setEditHours]].map(([lbl,val,set])=>(
                <div key={lbl} style={{display:'flex',gap:8,alignItems:'center'}}>
                  <div style={{color:'rgba(255,255,255,0.5)',fontSize:10,width:70,flexShrink:0}}>{lbl}</div>
                  <input value={val} onChange={e=>set(e.target.value)} style={{flex:1,padding:'6px 8px',borderRadius:6,border:'1px solid rgba(255,255,255,0.2)',background:'rgba(255,255,255,0.1)',color:'#fff',fontSize:12,outline:'none'}}/>
                </div>
              ))}
              <textarea value={editDesc} onChange={e=>setEditDesc(e.target.value)} rows={3} placeholder='Beschreibung' style={{padding:'6px 8px',borderRadius:6,border:'1px solid rgba(255,255,255,0.2)',background:'rgba(255,255,255,0.1)',color:'#fff',fontSize:12,outline:'none',resize:'none',marginTop:4}}/>
              {/* Titelbild Upload */}
              <label style={{display:'flex',alignItems:'center',gap:8,padding:'8px 10px',borderRadius:8,border:'2px dashed rgba(255,255,255,0.3)',cursor:coverBusy?'wait':'pointer',color:'rgba(255,255,255,0.7)',fontSize:12}}>
                {coverBusy?'Titelbild wird hochgeladen…':(coverUrl?'Titelbild ersetzen':'Titelbild hochladen')}
                <input type='file' accept='image/*' style={{display:'none'}} disabled={coverBusy} onChange={async(e)=>{
                  const file=e.target.files?.[0];e.target.value='';if(!file||!session)return;
                  if(!gym.id){alert('Ein Titelbild geht nur bei Gyms aus der Datenbank.');return;}
                  setCoverBusy(true);
                  try{
                    const blob=await new Promise((res,rej)=>{const img=new Image();const u=URL.createObjectURL(file);img.onload=()=>{const m=1600,sc=Math.min(1,m/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(new Error('Bild konnte nicht gelesen werden')),'image/jpeg',0.85);};img.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('Bild konnte nicht gelesen werden'));};img.src=u;});
                    const path='gyms/'+(gym.code||gym.id)+'_cover_'+Date.now()+'.jpg';
                    const up=await fetch(SUPA_URL+'/storage/v1/object/avatars/'+path,{method:'POST',headers:{apikey:SUPA_KEY,Authorization:'Bearer '+session.token,'Content-Type':'image/jpeg','x-upsert':'true'},body:blob});
                    if(!up.ok){alert('Titelbild-Upload fehlgeschlagen ('+up.status+').');setCoverBusy(false);return;}
                    const url=SUPA_URL+'/storage/v1/object/public/avatars/'+path;
                    const pr=await fetch(SUPA_URL+'/rest/v1/gyms?id=eq.'+gym.id,{method:'PATCH',headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+session.token,Prefer:'return=minimal'},body:JSON.stringify({cover_url:url})});
                    if(!pr.ok){alert('Bild hochgeladen, aber nicht gespeichert ('+pr.status+'). Fehlt die Spalte cover_url? SQL 16_gym_cover.sql ausführen.');setCoverBusy(false);return;}
                    setCoverUrl(url);
                    if(onGymUpdate)await onGymUpdate();
                  }catch(err){alert('Fehler: '+err.message);}
                  setCoverBusy(false);
                }}/>
              </label>
              {coverUrl&&<button onClick={async()=>{
                if(!gym.id||!window.confirm('Titelbild entfernen?'))return;
                const pr=await fetch(SUPA_URL+'/rest/v1/gyms?id=eq.'+gym.id,{method:'PATCH',headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+session.token,Prefer:'return=minimal'},body:JSON.stringify({cover_url:null})});
                if(pr.ok){setCoverUrl('');if(onGymUpdate)await onGymUpdate();}else alert('Entfernen fehlgeschlagen ('+pr.status+').');
              }} style={{padding:'7px 10px',borderRadius:8,border:'1px solid rgba(255,255,255,0.25)',background:'transparent',color:'rgba(255,255,255,0.7)',fontSize:12,cursor:'pointer',textAlign:'left'}}>Titelbild entfernen</button>}
              {/* Logo Upload */}
              <label style={{display:'flex',alignItems:'center',gap:8,padding:'8px 10px',borderRadius:8,border:'2px dashed rgba(255,255,255,0.3)',cursor:'pointer',color:'rgba(255,255,255,0.7)',fontSize:12}}>
                📷 Logo hochladen
                <input type='file' accept='image/*' style={{display:'none'}} onChange={async(e)=>{
                  const file=e.target.files?.[0];if(!file||!session)return;
                  try{
                    const path='gyms/'+gym.code+'_logo_'+Date.now()+'.png';
                    const up=await fetch(SUPA_URL+'/storage/v1/object/avatars/'+path,{method:'POST',headers:{apikey:SUPA_KEY,Authorization:'Bearer '+session.token,'Content-Type':file.type,'x-upsert':'true'},body:file});
                    if(!up.ok){alert('Logo-Upload fehlgeschlagen ('+up.status+'). Bitte erneut versuchen.');return;}
                    const url=SUPA_URL+'/storage/v1/object/public/avatars/'+path;
                    await fetch(SUPA_URL+'/rest/v1/gym_logos?gym_code=eq.'+gym.code,{method:'DELETE',headers:{apikey:SUPA_KEY,Authorization:'Bearer '+session.token}});
                    const ins=await fetch(SUPA_URL+'/rest/v1/gym_logos',{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+session.token,Prefer:'return=minimal'},body:JSON.stringify({gym_code:gym.code,logo_url:url,verified:true})});
                    if(!ins.ok){alert('Logo gespeichert, aber Eintrag fehlgeschlagen ('+ins.status+').');return;}
                    if(onGymUpdate)await onGymUpdate();
                    alert('✅ Logo gespeichert!');
                  }catch(err){alert('Fehler: '+err.message);}
                }}/>
              </label>
              <button disabled={saving} onClick={async()=>{
                if(!gym.id)return;
                setSaving(true);
                try{
                  await fetch(SUPA_URL+'/rest/v1/gyms?id=eq.'+gym.id,{method:'PATCH',headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+session.token,Prefer:'return=minimal'},body:JSON.stringify({name:editName,city:editCity,address:editAddress,style:editStyle,phone:editPhone,hours:editHours,description:editDesc})});
                  if(onGymUpdate)await onGymUpdate();
                  setEditMode(false);
                  alert('✅ Gespeichert!');
                }catch(e){alert('Fehler: '+e.message);}
                setSaving(false);
              }} style={{padding:'10px',borderRadius:10,background:saving?'#647184':'#36966B',border:'none',color:'#fff',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:14,cursor:'pointer',letterSpacing:1}}>
                {saving?'SPEICHERT...':'✓ ÄNDERUNGEN SPEICHERN'}
              </button>
            </div>
          ):(<>
          <div style={{fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:26,color:'#fff',letterSpacing:1,lineHeight:1.2}}>{editName||gym.name}</div>
          <div style={{color:'rgba(255,255,255,0.6)',fontSize:12,marginTop:6}}>📍 {editCity||gym.city}{gym.founded?' · gegründet '+gym.founded:''}</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:6,justifyContent:'center',marginTop:10}}>
            {(gym.styles||[gym.style||'Kampfsport']).filter(Boolean).map(s=>(
              <div key={s} style={{padding:'4px 10px',borderRadius:20,background:(styleColors[s]||'#647184')+'33',border:'1px solid '+(styleColors[s]||'#647184')+'66',color:styleColors[s]||'#fff',fontSize:11,fontWeight:700}}>{s}</div>
            ))}
          </div>
          </>)}
        </div>
      </div>

      <div style={{padding:'14px 16px 40px',maxWidth:480,margin:'0 auto',width:'100%'}}>

        {/* BEWERTUNG */}
        <div style={{background:card,borderRadius:20,padding:'16px',border:'1px solid '+border,marginBottom:12,textAlign:'center'}}>
          <div style={{fontFamily:'Barlow Condensed,sans-serif',color:text,fontSize:13,letterSpacing:2,marginBottom:10}}>BEWERTE DIESES GYM</div>
          <div style={{display:'flex',justifyContent:'center',gap:6,marginBottom:8}}>
            {[1,2,3,4,5].map(star=>(
              <button key={star} onClick={()=>rateGym(gymKey,star)}
                style={{background:'none',border:'none',cursor:'pointer',fontSize:36,
                  color:star<=userRating?'#D4AF37':'#ddd',
                  transition:'transform 0.15s',padding:'0 2px'}}
                onMouseEnter={e=>e.target.style.transform='scale(1.2)'}
                onMouseLeave={e=>e.target.style.transform='scale(1)'}>
                {star<=userRating?'★':'☆'}
              </button>
            ))}
          </div>
          <div style={{color:sub,fontSize:11}}>
            {userRating>0?`Deine Bewertung: ${userRating} Stern${userRating>1?'e':''} · `:'Noch nicht bewertet · '}
            {ratingCount>0?`${ratingCount} Bewertung${ratingCount>1?'en':''} · Ø ${avgRating.toFixed(1)}`:'Sei der Erste!'}
          </div>
          {!distErr&&dist.some(n=>n>0)&&(
            <div style={{marginTop:14,textAlign:'left'}} aria-label='Verteilung der Bewertungen'>
              {[5,4,3,2,1].map(st=>{const n=dist[st-1];const mx=Math.max(1,...dist);return(
                <div key={st} style={{display:'grid',gridTemplateColumns:'30px 1fr 30px',alignItems:'center',gap:8,margin:'6px 0'}}>
                  <span style={{color:sub,fontSize:12}}>{st} ★</span>
                  <div style={{height:8,borderRadius:4,background:isDark?'#182637':'#E8EDF2',overflow:'hidden'}}><div style={{width:(n/mx*100)+'%',height:'100%',background:'#D4AF37',borderRadius:4}}/></div>
                  <span style={{color:sub,fontSize:12,textAlign:'right'}}>{n}</span>
                </div>);})}
            </div>
          )}
        </div>

        {/* ÜBER DAS GYM */}
        <div style={{background:card,borderRadius:20,padding:'16px',border:'1px solid '+border,marginBottom:12}}>
          <div style={{fontFamily:'Barlow Condensed,sans-serif',color:text,fontSize:13,letterSpacing:2,marginBottom:10}}>ÜBER DAS GYM</div>
          <div style={{color:sub,fontSize:13,lineHeight:1.7}}>{gym.desc||gym.description||''}</div>
        </div>

        {/* STATS */}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:12}}>
          <div style={{background:card,borderRadius:12,padding:'12px',border:'1px solid '+border,textAlign:'center'}}>
            <div style={{fontSize:22,marginBottom:4}}>👥</div>
            <div style={{fontFamily:'Barlow Condensed,sans-serif',color:'#2980b9',fontSize:24}}>{gym.members}</div>
            <div style={{color:sub,fontSize:10,letterSpacing:1}}>MITGLIEDER</div>
          </div>
          <div style={{background:card,borderRadius:12,padding:'12px',border:'1px solid '+border,textAlign:'center'}}>
            <div style={{fontSize:22,marginBottom:4}}>🏆</div>
            <div style={{fontFamily:'Barlow Condensed,sans-serif',color:'#D4AF37',fontSize:24}}>{gym.founded}</div>
            <div style={{color:sub,fontSize:10,letterSpacing:1}}>GEGRÜNDET</div>
          </div>
        </div>

        {/* KONTAKT & ADRESSE */}
        <div style={{background:card,borderRadius:20,padding:'16px',border:'1px solid '+border,marginBottom:12}}>
          <div style={{fontFamily:'Barlow Condensed,sans-serif',color:text,fontSize:13,letterSpacing:2,marginBottom:12}}>KONTAKT & ADRESSE</div>
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            <div style={{display:'flex',alignItems:'flex-start',gap:12}}>
              <div style={{width:34,height:34,borderRadius:8,background:'#345C8518',border:'1px solid #345C8533',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0}}>📍</div>
              <div>
                <div style={{color:sub,fontSize:10,letterSpacing:1,marginBottom:2}}>ADRESSE</div>
                <div style={{color:text,fontSize:13,fontWeight:600}}>{gym.street}</div>
                <div style={{color:sub,fontSize:12}}>{gym.zip} {gym.city}</div>
              </div>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:12}}>
              <div style={{width:34,height:34,borderRadius:8,background:'#27ae6018',border:'1px solid #27ae6033',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0}}>📞</div>
              <div>
                <div style={{color:sub,fontSize:10,letterSpacing:1,marginBottom:2}}>TELEFON</div>
                <div style={{color:text,fontSize:13,fontWeight:600}}>{gym.phone||''}</div>
              </div>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:12}}>
              <div style={{width:34,height:34,borderRadius:8,background:'#2980b918',border:'1px solid #2980b933',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,flexShrink:0}}>🌐</div>
              <div>
                <div style={{color:sub,fontSize:10,letterSpacing:1,marginBottom:2}}>WEBSITE</div>
                <div style={{color:'#2980b9',fontSize:13,fontWeight:600}}>{gym.website}</div>
              </div>
            </div>
          </div>
        </div>

        {/* STANDORT */}
        <div style={{background:card,borderRadius:20,padding:'16px',border:'1px solid '+border,marginBottom:12}}>
          <div style={{fontFamily:'Barlow Condensed,sans-serif',color:text,fontSize:13,letterSpacing:2,marginBottom:12}}>STANDORT</div>
          {destination?(
            <>
              <div style={{color:sub,fontSize:12,marginBottom:12,overflowWrap:'anywhere'}}>{[gym.street||gym.address,[gym.zip,gym.city].filter(Boolean).join(' ')].filter(Boolean).join(', ')||gym.city}</div>
              <button onClick={startRoute} style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'center',minHeight:44,padding:'10px 14px',borderRadius:10,fontSize:14,fontWeight:700,border:'none',cursor:'pointer',background:'linear-gradient(135deg,#253B59,#345C85)',color:'#fff'}}>Route planen ↗</button>
              {routeSheet&&(
                <div onClick={()=>setRouteSheet(false)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:400,display:'flex',alignItems:'flex-end',justifyContent:'center'}}>
                  <div role='dialog' aria-label='Route öffnen mit' onClick={e=>e.stopPropagation()} style={{width:'100%',maxWidth:480,background:card,borderRadius:'20px 20px 0 0',padding:'16px 16px calc(16px + env(safe-area-inset-bottom))',borderTop:'1px solid '+border}}>
                    <div style={{fontFamily:'Barlow Condensed,sans-serif',color:text,fontSize:13,letterSpacing:2,textAlign:'center',marginBottom:12}}>ROUTE ÖFFNEN MIT</div>
                    {routeOpts.map(o=>(
                      <button key={o.key} onClick={()=>openRoute(o.url)} style={{width:'100%',minHeight:48,marginBottom:8,borderRadius:12,border:'1px solid '+border,background:isDark?'#182637':'#F3F5F7',color:text,fontSize:15,fontWeight:600,cursor:'pointer'}}>{o.label}</button>
                    ))}
                    <button onClick={()=>setRouteSheet(false)} style={{width:'100%',minHeight:44,borderRadius:12,border:'none',background:'transparent',color:sub,fontSize:14,cursor:'pointer'}}>Abbrechen</button>
                  </div>
                </div>
              )}
            </>
          ):(<div style={{color:sub,fontSize:12}}>Kein Standort hinterlegt.</div>)}
        </div>

        {/* ÖFFNUNGSZEITEN */}
        <div style={{background:card,borderRadius:20,padding:'16px',border:'1px solid '+border,marginBottom:12}}>
          <div style={{fontFamily:'Barlow Condensed,sans-serif',color:text,fontSize:13,letterSpacing:2,marginBottom:12}}>ÖFFNUNGSZEITEN</div>
          {(gym.hours||'').split(', ').filter(Boolean).map((h,i)=>{
            const [days,time]=h.split(' ').reduce((acc,w,idx)=>{
              if(idx===0||w.includes('-')&&!w.includes(':'))acc[0]+=(acc[0]?' ':'')+w;
              else acc[1]+=(acc[1]?' ':'')+w;
              return acc;
            },['','']);
            return(
              <div key={i} style={{display:'flex',justifyContent:'space-between',padding:'7px 0',borderBottom:i<(gym.hours||'').split(', ').length-1?'1px solid '+border:'none'}}>
                <div style={{color:sub,fontSize:12}}>{h.split(' ')[0]}</div>
                <div style={{color:text,fontSize:12,fontWeight:600}}>{h.split(' ').slice(1).join(' ')}</div>
              </div>
            );
          })}
        </div>

        {/* REZENSIONEN */}
        <div style={{background:card,borderRadius:20,padding:'16px',border:'1px solid '+border}}>
          <div style={{fontFamily:'Barlow Condensed,sans-serif',color:text,fontSize:13,letterSpacing:2,marginBottom:12}}>REZENSIONEN{comments.length>0?' ('+comments.length+')':''}</div>
          {session?(
            <div style={{marginBottom:14}}>
              <textarea value={commentText} onChange={e=>setCommentText(e.target.value)} placeholder='Wie war dein Training hier? Schreib eine Rezension...' rows={3} maxLength={2000}
                style={{width:'100%',padding:'10px 12px',borderRadius:10,border:'1px solid '+border,background:isDark?'#111':'#F3F5F7',color:text,fontSize:13,fontFamily:'Inter,sans-serif',resize:'none',boxSizing:'border-box'}}/>
              <div style={{textAlign:'right',color:sub,fontSize:11,marginTop:4}}>{commentText.length}/2000</div>
              <button disabled={postingComment||!commentText.trim()} onClick={postComment}
                style={{marginTop:8,padding:'9px 18px',borderRadius:8,background:postingComment||!commentText.trim()?'#89919D':'#345C85',border:'none',color:'#fff',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:13,letterSpacing:1,cursor:postingComment||!commentText.trim()?'not-allowed':'pointer'}}>
                {postingComment?'WIRD GEPOSTET...':'REZENSION POSTEN'}
              </button>
            </div>
          ):(
            <div style={{color:sub,fontSize:12,marginBottom:14}}>Melde dich an, um eine Rezension zu schreiben.</div>
          )}
          {loadingComments?(
            <div style={{color:sub,fontSize:12,textAlign:'center',padding:'10px 0'}}>Lädt...</div>
          ):commentsErr?(
            <div role='alert' style={{color:'#C94C4C',fontSize:12,textAlign:'center',padding:'10px 0'}}>Rezensionen konnten nicht geladen werden. Bitte später erneut versuchen.</div>
          ):comments.length===0?(
            <div style={{color:sub,fontSize:12,textAlign:'center',padding:'10px 0'}}>Noch keine Rezensionen. Sei der Erste!</div>
          ):(
            <div style={{display:'flex',flexDirection:'column',gap:12}}>
              {comments.map(c=>(
                <div key={c.id} style={{display:'flex',gap:10}}>
                  <div style={{width:34,height:34,borderRadius:'50%',overflow:'hidden',background:'#ddd',flexShrink:0}}>
                    {c.author_avatar_url?<img loading="lazy" src={c.author_avatar_url} style={{width:'100%',height:'100%',objectFit:'cover'}} alt=''/>:<div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14}}>👤</div>}
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                      <div style={{color:text,fontSize:12,fontWeight:700}}>{c.author_name||'Fighter'}</div>
                      <div style={{color:sub,fontSize:10}}>{new Date(c.created_at).toLocaleDateString('de-DE')}</div>
                    </div>
                    <div style={{color:sub,fontSize:12,marginTop:3,lineHeight:1.5,wordBreak:'break-word'}}>{c.comment}</div>
                    {session&&(c.user_id===session.userId||isAdmin)&&(
                      <button onClick={()=>deleteComment(c.id)} style={{marginTop:4,background:'none',border:'none',color:'#345C85',fontSize:10,cursor:'pointer',padding:0}}>Löschen</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GymDetailScreen;
