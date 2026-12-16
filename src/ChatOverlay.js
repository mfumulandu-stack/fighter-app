// Das Chat-Fenster zwischen zwei gematchten Fightern:
// Nachrichten laden/senden, Tipp-Anzeige ("schreibt gerade"), das
// Profil-Panel des Gegenübers und die Fight-Request-Funktion.
//
// Bewusst als eigene Datei ausgelagert, weil es eine klar abgegrenzte,
// in sich geschlossene Ansicht ist - App.js war mit ueber 7900 Zeilen
// kaum noch ueberschaubar.
//
// HINWEIS: Der Code ist unveraendert aus App.js hierher verschoben worden.
// Die Komponente bekommt alles Noetige als Prop (match, myProfileId,
// myName, token, ...) und greift NICHT auf App.js zurueck.

import { useState, useEffect, useRef } from 'react';
import { SUPA_URL, SUPA_KEY, RED } from './constants';
import { dbSelect, dbInsert, uploadPhoto } from './supabaseApi';
import { safeLocalNotification } from './notifications';
import LineIcon from './LineIcon';
import { replySnippet, isReplySwipe } from './chatReply'; // FX_CHAT_REPLY
/* CHAT-ROADWORK */

function ChatOverlay({match,myProfileId,myName,token,onClose,onViewProfile,darkMode,t,appLang,isAdmin}){
  // Fallback t object if not passed
  if(!t)t={fightRequest:'FIGHT REQUEST',fightType:'FIGHT TYP',date:'DATUM',placeGym:'ORT / GYM',placePlaceholder:'z.B. Tiger Gym Berlin',waitingResponse:'Warte...',sendFightRequest:'⚔️ SENDEN',fightSent:'GESENDET!',waitingFor:'Wartet auf',accept:'✅ ANNEHMEN',decline:'❌ ABLEHNEN',counterDate:'🔄 GEGEN-TERMIN',backToChat:'💬 ZURÜCK',fightAccepted:'ANGENOMMEN',fightDeclined:'ABGELEHNT',counterTerm:'GEGENVORSCHLAG',message:'Nachricht…',send:'➤',block:'🚫 Blockieren',unblock:'🚫 Entsperren',report:'⚠️ Melden',reported:'✓ Gemeldet'};
  const [messages,setMessages]=useState([]);
  const [input,setInput]=useState('');
  const [sendingPhoto,setSendingPhoto]=useState(false);
  const [lightboxImg,setLightboxImg]=useState(null);
  const [loading,setLoading]=useState(true);
  const [showProfilePanel,setShowProfilePanel]=useState(false);
  const [showFightRequest,setShowFightRequest]=useState(false);
  const [fightDate,setFightDate]=useState('');
  const [fightLocation,setFightLocation]=useState('');
  const [fightType,setFightType]=useState('Sparring');
  const [fightSent,setFightSent]=useState(false);
  const [otherTyping,setOtherTyping]=useState(false);
  // FX_CHAT_REPLY: auf eine Nachricht antworten (nach rechts ziehen,
  // lange druecken oder Doppelklick)
  const L=(de,en,fr,es)=>(({de,en,fr,es})[appLang])||de;
  const [replyTo,setReplyTo]=useState(null);
  const [swipeMsg,setSwipeMsg]=useState({id:null,dx:0});
  const msgTouchRef=useRef(null);
  const inputRef=useRef(null);
  function startReply(m){
    if(!m||String(m.id).startsWith('tmp_'))return;
    setReplyTo(m);
    try{if(navigator.vibrate)navigator.vibrate(10);}catch{}
    setTimeout(()=>{try{inputRef.current&&inputRef.current.focus();}catch{}},50);
  }
  function jumpTo(id){
    const el=document.getElementById('msg-'+id);
    if(!el)return;
    el.scrollIntoView({behavior:'smooth',block:'center'});
    el.style.transition='background 0.3s';el.style.background='rgba(52,92,133,0.18)';
    setTimeout(()=>{el.style.background='transparent';},900);
  }
  function msgTouchStart(m,e){
    const t0=e.touches&&e.touches[0];if(!t0)return;
    const lp=setTimeout(()=>{msgTouchRef.current&&(msgTouchRef.current.fired=true);startReply(m);setSwipeMsg({id:null,dx:0});},450);
    msgTouchRef.current={id:m.id,x:t0.clientX,y:t0.clientY,lp,fired:false};
  }
  function msgTouchMove(m,e){
    const r=msgTouchRef.current;const t0=e.touches&&e.touches[0];
    if(!r||r.id!==m.id||!t0)return;
    const dx=t0.clientX-r.x,dy=t0.clientY-r.y;
    if(Math.abs(dx)>8||Math.abs(dy)>8)clearTimeout(r.lp);
    if(dx>0&&Math.abs(dy)<40)setSwipeMsg({id:m.id,dx:Math.min(dx,90)});
    r.dx=dx;r.dy=dy;
  }
  function msgTouchEnd(m){
    const r=msgTouchRef.current;msgTouchRef.current=null;
    if(!r)return;
    clearTimeout(r.lp);
    if(!r.fired&&isReplySwipe(r.dx||0,r.dy||0))startReply(m);
    setSwipeMsg({id:null,dx:0});
  }
  const endRef=useRef(null);
  const pollRef=useRef(null);
  const typingRef=useRef(null);
  // WICHTIG: Kein Rueckfall auf das eigene Profil mehr. Vorher stand hier
  // "match.profile_b||match.profile_a" - falls profile_b aus irgendeinem
  // Grund mal nicht korrekt geladen war, fiel der Code faelschlich auf
  // das EIGENE Profil zurueck, wodurch man sich selbst eine Push-
  // Benachrichtigung fuer die eigene, gerade gesendete Nachricht schickte.
  const other=match.profile_a_id===myProfileId?match.profile_b:match.profile_a;
  const accent='#345C85';
  const D=darkMode===true;
  const C={bg:D?'#0B1420':'#F3F5F7',surf:D?'#111C2A':'#FFFFFF',el:D?'#182637':'#E8EDF2',bd:D?'#29394B':'#D5DCE5',tx:D?'#F5F6F8':'#101E35',mu:D?'#89919D':'#647184'};
  // Safety: if other is completely null, show loading
  if(!other)return(<div style={{position:'fixed',inset:0,background:C.bg,zIndex:200,display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:12}}><div style={{fontSize:32}} className='spin'>⏳</div><div style={{color:C.mu,fontSize:13}}>{appLang==='FR'?'Chargement...':appLang==='EN'?'Loading...':'Laden...'}</div><button onClick={onClose} style={{marginTop:8,background:'#345C85',border:'none',borderRadius:8,padding:'10px 20px',color:'#fff',fontWeight:700,cursor:'pointer'}}>{t.back}</button></div>);

  async function markAsRead(){
    try{
      await fetch(SUPA_URL+'/rest/v1/messages?match_id=eq.'+match.id+'&sender_id=neq.'+myProfileId+'&read_at=is.null',{
        method:'PATCH',
        headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+token,Prefer:'return=minimal'},
        body:JSON.stringify({read_at:new Date().toISOString()})
      });
    }catch{}
  }
  const lastMsgTime=useRef(null);

  async function loadMsgs(onlyNew=false){
    try{
      let query='match_id=eq.'+match.id+'&order=created_at.asc';
      if(onlyNew&&lastMsgTime.current){
        query+='&created_at=gt.'+encodeURIComponent(lastMsgTime.current);
      }
      const msgs=await dbSelect('messages',query,token);
      if(Array.isArray(msgs)&&msgs.length>0){
        if(onlyNew){
          setMessages(prev=>{
            const existingIds=new Set(prev.map(m=>m.id));
            const fresh=msgs.filter(m=>!existingIds.has(m.id));
            if(fresh.length>0){
              // Push für neue Nachrichten vom anderen
              const newest=fresh[fresh.length-1];
              if(newest.sender_id!==myProfileId){
                // safeLocalNotification statt sendLocalNotification: Letzteres existiert
                // nur in der Haupt-Komponente — der Aufruf hier warf einen ReferenceError
                // und crashte die App, sobald im offenen Chat eine Nachricht ankam
                safeLocalNotification('💬 Neue Nachricht',other?.name+': '+newest.content?.slice(0,60));
              }
              const updated=[...prev,...fresh];
              lastMsgTime.current=updated[updated.length-1].created_at;
              return updated;
            }
            return prev;
          });
        }else{
          setMessages(msgs);
          lastMsgTime.current=msgs[msgs.length-1]?.created_at||null;
        }
        markAsRead();
      }
    }catch{}
    setLoading(false);
  }

  useEffect(()=>{
    loadMsgs(false);
    // Schnelles Polling: 600ms für sofortige Reaktion
    pollRef.current=setInterval(async()=>{
      await loadMsgs(true);
      // Typing status
      try{
        const r=await fetch(SUPA_URL+'/rest/v1/typing_status?match_id=eq.'+match.id+'&user_id=neq.'+myProfileId,{
          headers:{apikey:SUPA_KEY,Authorization:'Bearer '+token}
        });
        const data=await r.json();
        if(Array.isArray(data)&&data[0]){
          const age=Date.now()-new Date(data[0].updated_at).getTime();
          setOtherTyping(age<4000&&data[0].is_typing===true);
        }else{setOtherTyping(false);}
      }catch{}
    },600);
    return()=>clearInterval(pollRef.current);
  },[match.id]);
  useEffect(()=>{endRef.current?.scrollIntoView({behavior:'smooth'});},[messages]);

  async function sendTypingStatus(isTyping){
    try{
      await fetch(SUPA_URL+'/rest/v1/typing_status',{
        method:'POST',
        headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+token,Prefer:'resolution=merge-duplicates'},
        body:JSON.stringify({match_id:match.id,user_id:myProfileId,is_typing:isTyping,updated_at:new Date().toISOString()})
      });
    }catch{}
  }

  async function sendPushTo(recipientUserId,title,body){
    if(!recipientUserId){
      console.error('sendPushTo: keine recipientUserId - Push wurde gar nicht erst versucht');
      return;
    }
    try{
      const r=await fetch(SUPA_URL+'/functions/v1/send-push',{
        method:'POST',
        headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+(token||SUPA_KEY)},
        body:JSON.stringify({recipientUserId,title,body})
      });
      const d=await r.json().catch(()=>({}));
      // Diagnose nur noch in der Konsole (der Hinweis kam bei jeder Nachricht)
      if(isAdmin)console.log('Push-Diagnose (Nachricht)',d);
    }catch(err){
      console.error('sendPushTo Fehler (Nachricht)',err);
    }
  }

  // Komprimiert ein Bild vor dem Hochladen (kleinere Chat-Dateien, schnellerer
  // Versand). Bewusst lokal in dieser Datei, da compressImage in App.js nicht
  // exportiert ist und ChatOverlay als eigenstaendige Datei nichts aus App.js
  // importieren soll (siehe Hinweis oben in der Datei).
  function compressChatImage(file,maxSize=1000,quality=0.8){
    return new Promise((resolve)=>{
      const img=new Image();
      const url=URL.createObjectURL(file);
      img.onload=()=>{
        let w=img.width,h=img.height;
        if(w>h&&w>maxSize){h=h*(maxSize/w);w=maxSize;}
        else if(h>maxSize){w=w*(maxSize/h);h=maxSize;}
        const canvas=document.createElement('canvas');
        canvas.width=w;canvas.height=h;
        canvas.getContext('2d').drawImage(img,0,0,w,h);
        canvas.toBlob(blob=>{URL.revokeObjectURL(url);resolve(blob||file);},'image/jpeg',quality);
      };
      img.onerror=()=>{URL.revokeObjectURL(url);resolve(file);};
      img.src=url;
    });
  }

  async function sendPhoto(file){
    if(!file||sendingPhoto)return;
    setSendingPhoto(true);
    const tmpId='tmp_'+Date.now();
    const previewUrl=URL.createObjectURL(file);
    setMessages(m=>[...m,{id:tmpId,match_id:match.id,sender_id:myProfileId,content:'',image_url:previewUrl,created_at:new Date().toISOString()}]);
    try{
      const compressed=await compressChatImage(file);
      const path='chat_'+match.id+'_'+Date.now()+'.jpg';
      const url=await uploadPhoto(compressed,path,token);
      if(!url){setMessages(m=>m.filter(msg=>msg.id!==tmpId));setSendingPhoto(false);return;}
      const saved=await dbInsert('messages',{match_id:match.id,sender_id:myProfileId,content:'',image_url:url},token);
      if(Array.isArray(saved)&&saved[0]){
        setMessages(m=>m.map(msg=>msg.id===tmpId?saved[0]:msg));
        lastMsgTime.current=saved[0].created_at;
      }
      sendPushTo(other&&other.user_id,myName||'Jemand','📷 Foto');
    }catch{
      setMessages(m=>m.filter(msg=>msg.id!==tmpId));
    }
    setSendingPhoto(false);
  }

  async function send(){
    if(!input.trim())return;
    const text=input.trim();setInput('');
    const rep=replyTo;setReplyTo(null);
    sendTypingStatus(false);
    clearTimeout(typingRef.current);
    // Sofort optimistisch anzeigen
    const tmpId='tmp_'+Date.now();
    const tmp={id:tmpId,match_id:match.id,sender_id:myProfileId,content:text,created_at:new Date().toISOString(),reply_to_id:rep?rep.id:null};
    setMessages(m=>[...m,tmp]);
    try{
      let saved=await dbInsert('messages',rep?{match_id:match.id,sender_id:myProfileId,content:text,reply_to_id:rep.id}:{match_id:match.id,sender_id:myProfileId,content:text},token);
      // Spalte reply_to_id noch nicht angelegt: ohne Bezug senden statt Nachricht zu verlieren
      if(rep&&!(Array.isArray(saved)&&saved[0]))saved=await dbInsert('messages',{match_id:match.id,sender_id:myProfileId,content:text},token);
      // tmp durch echte Nachricht ersetzen
      if(Array.isArray(saved)&&saved[0]){
        setMessages(m=>m.map(msg=>msg.id===tmpId?saved[0]:msg));
        lastMsgTime.current=saved[0].created_at;
      }
      // Push an den Empfaenger ausloesen — myName kommt als Prop aus der
      // Haupt-Komponente (myProfile existiert hier im Chat-Overlay nicht)
      sendPushTo(other&&other.user_id,myName||'Jemand',text);
    }catch{}
  }

  const wins=other?.wins||0;const losses=other?.losses||0;const draws=other?.draws||0;const ko=other?.ko||0;
  const totalFights=wins+losses+draws;const winRate=totalFights>0?Math.round((wins/totalFights)*100):0;
  return(
    <div style={{position:'fixed',inset:0,background:C.bg,zIndex:200,display:'flex',flexDirection:'column'}}>

      {/* PROFIL-PANEL — slide in von oben */}
      {showProfilePanel&&(
        <div style={{position:'absolute',inset:0,zIndex:10,background:C.bg,overflowY:'auto',display:'flex',flexDirection:'column'}}>
          {/* Hero-Bild */}
          <div style={{position:'relative',height:280,flexShrink:0,background:'#111'}}>
            {other?.avatar_url
              ?<img loading="lazy" src={other.avatar_url} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center top',opacity:0.85}} alt=''/>
              :<div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:90}}>🥊</div>}
            <div style={{position:'absolute',inset:0,background:'linear-gradient(to bottom,rgba(11,20,32,0.1) 0%,rgba(11,20,32,0.88) 100%)'}}/>
            <button onClick={()=>setShowProfilePanel(false)}
              aria-label='Zurück zum Chat' style={{position:'absolute',top:'calc(10px + env(safe-area-inset-top))',left:12,width:44,height:44,borderRadius:'50%',background:'rgba(11,20,32,0.55)',border:'1px solid rgba(245,246,248,0.18)',color:'#F5F6F8',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',backdropFilter:'blur(6px)',WebkitBackdropFilter:'blur(6px)'}}>
              <LineIcon name='back' size={22}/>
            </button>
            <div style={{position:'absolute',bottom:16,left:16,right:16}}>
              <div style={{color:'#F5F6F8',fontSize:26,fontWeight:700,lineHeight:1.15,fontFamily:'Inter,sans-serif'}}>{other?.name}{other?.age?', '+other.age:''}</div>
              {other?.gym_verified&&(
                <div style={{display:'inline-flex',alignItems:'center',gap:4,background:'rgba(39,174,96,0.2)',border:'1px solid rgba(39,174,96,0.4)',borderRadius:20,padding:'3px 10px',marginTop:4}}>
                  <span style={{color:'#36966B',fontSize:11,fontWeight:700}}>✅ Verifiziertes Mitglied</span>
                </div>
              )}
              <div style={{display:'flex',gap:8,marginTop:6,flexWrap:'wrap'}}>
                {other?.style&&<div style={{background:accent+'33',border:'1px solid '+accent+'66',borderRadius:20,padding:'3px 10px',color:accent,fontSize:11,fontWeight:700}}>{other.style}</div>}
                {other?.city&&<div style={{background:'rgba(255,255,255,0.12)',borderRadius:20,padding:'3px 10px',color:'rgba(255,255,255,0.8)',fontSize:11}}>📍 {other.city}</div>}
                {other?.gym&&<div style={{background:'rgba(255,255,255,0.12)',borderRadius:20,padding:'3px 10px',color:'rgba(255,255,255,0.8)',fontSize:11}}>🏋️ {other.gym}</div>}
              </div>
            </div>
          </div>

          <div style={{padding:'14px 14px 40px',maxWidth:480,margin:'0 auto',width:'100%'}}>

            {/* VIDEOS */}
            {other?.gallery&&(Array.isArray(other.gallery)?other.gallery:[]).length>0&&(
              <div style={{marginBottom:10}}>
                <div style={{color:C.mu,fontSize:10,letterSpacing:1,marginBottom:6,fontWeight:600}}>📸 FOTOS</div>
                <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:7}}>
                  {(Array.isArray(other.gallery)?other.gallery:[]).slice(0,3).map((g,i)=>(
                    <div key={i} style={{aspectRatio:'1/1',borderRadius:11,overflow:'hidden',background:C.el,border:'1px solid '+C.bd}}>
                      {/* kein Lightbox-Zoom hier: setLightboxImg existiert nur in der
                          Haupt-Komponente, der Aufruf hätte einen Absturz ausgelöst */}
                      <img loading="lazy" src={g} alt='' style={{width:'100%',height:'100%',objectFit:'contain'}}/>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Kampfrekord */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',marginBottom:10,background:C.surf,border:'1px solid '+C.bd,borderRadius:14}}>
              {[['Siege',wins],['Niederl.',losses],['Unentsch.',draws],['KOs',ko]].map(([label,val],k)=>(
                <div key={label} style={{padding:'12px 4px',textAlign:'center',borderLeft:k?'1px solid '+C.bd:'none'}}>
                  <div style={{color:C.tx,fontSize:22,fontWeight:700,lineHeight:1.1}}>{val}</div>
                  <div style={{color:C.mu,fontSize:11,marginTop:3}}>{label}</div>
                </div>
              ))}
            </div>

            {/* Win-Rate Bar */}
            <div style={{background:C.surf,borderRadius:14,padding:'14px',border:'1px solid '+C.bd,marginBottom:10}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:7}}>
                <div style={{color:C.mu,fontSize:12,fontWeight:600}}>Siegrate</div>
                <div style={{color:C.tx,fontWeight:700,fontSize:15}}>{winRate}%</div>
              </div>
              <div style={{height:6,background:C.el,borderRadius:3}}>
                <div style={{height:'100%',width:winRate+'%',background:'#345C85',borderRadius:3,transition:'width 0.6s ease'}}/>
              </div>
              <div style={{color:C.mu,fontSize:10,marginTop:5}}>{totalFights} Kämpfe gesamt · {ko} KO/TKO Siege</div>
            </div>

            {/* Infos */}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6,marginBottom:10}}>
              {[
                [appLang==='FR'?'CATÉGORIE':appLang==='EN'?'WEIGHT CLASS':'GEWICHTSKLASSE',other?.weight_class||'-','#2980b9'],
                [appLang==='FR'?'SALLE':'GYM',other?.gym||'-','#8e44ad'],
                ['GRÖSSE',other?.height?(other.height+'cm'):'-','#36966B'],
                ['GEWICHT',other?.weight?(other.weight+'kg'):'-','#e67e22'],
              ].map(([label,val,color])=>(
                <div key={label} style={{background:C.surf,borderRadius:12,padding:'12px',border:'1px solid '+C.bd}}>
                  <div style={{color:C.mu,fontSize:11,letterSpacing:0.5}}>{label}</div>
                  <div style={{color:C.tx,fontWeight:600,fontSize:14,marginTop:3}}>{val}</div>
                </div>
              ))}
            </div>

            {/* Bio */}
            {other?.bio&&(
              <div style={{background:C.surf,borderRadius:11,padding:'13px',border:'1px solid '+C.bd,marginBottom:10}}>
                <div style={{color:C.mu,fontSize:9,letterSpacing:1,marginBottom:6}}>ÜBER MICH</div>
                <div style={{color:C.mu,fontSize:13,fontStyle:'italic',lineHeight:1.6}}>"{other.bio}"</div>
              </div>
            )}

            {/* Zurück zum Chat Button */}
            <button onClick={()=>setShowProfilePanel(false)}
              style={{width:'100%',minHeight:48,padding:'13px',borderRadius:12,background:'linear-gradient(135deg,#253B59,#345C85)',border:'none',color:'#F5F6F8',fontWeight:700,fontSize:15,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:8}}>
              <LineIcon name='chat' size={18}/>Zurück zum Chat
            </button>
          </div>
        </div>
      )}

      {/* FIGHT REQUEST PANEL */}
      {showFightRequest&&(
        <div style={{position:'absolute',inset:0,zIndex:11,background:C.bg,overflowY:'auto',display:'flex',flexDirection:'column'}}>
          <div style={{background:'linear-gradient(135deg,#101E35,#345C85)',padding:'calc(14px + env(safe-area-inset-top)) 16px 14px',flexShrink:0,display:'flex',alignItems:'center',gap:10}}>
            <button onClick={()=>setShowFightRequest(false)} style={{background:'rgba(255,255,255,0.15)',border:'none',color:'#fff',fontSize:18,cursor:'pointer',borderRadius:8,padding:'5px 12px',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700}}>←</button>
            <div className='rj' style={{color:'#fff',fontSize:20,letterSpacing:2,flex:1}}>{t.fightRequest}</div>
            <div style={{fontSize:22}}>⚔️</div>
          </div>
          <div style={{padding:'16px',maxWidth:480,margin:'0 auto',width:'100%',display:'flex',flexDirection:'column',gap:12}}>
            <div style={{background:C.surf,borderRadius:12,padding:'14px',border:'1px solid '+C.bd,textAlign:'center'}}>
              <div style={{fontSize:40,marginBottom:6}}>{other?.emoji||''}</div>
              <div className='rj' style={{color:C.tx,fontSize:18,letterSpacing:1}}>{other?.name}</div>
              <div style={{color:C.mu,fontSize:12,marginTop:2}}>{other?.style} · {other?.weight_class||other?.weightClass||''}</div>
            </div>
            <div style={{background:C.surf,borderRadius:12,padding:'14px',border:'1px solid '+C.bd}}>
              <div style={{color:C.mu,fontSize:10,letterSpacing:1,marginBottom:10}}>{t.fightType}</div>
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {['Sparring','Amateur Wettkampf','Profi Wettkampf','Freundschaftskampf'].map(t=>(
                  <button key={t} onClick={()=>setFightType(t)} style={{padding:'7px 12px',borderRadius:20,background:fightType===t?'#345C85':'#E8EDF2',border:'1px solid '+(fightType===t?'#345C85':'#ddd'),color:fightType===t?'#fff':'#89919D',fontSize:12,fontWeight:700,cursor:'pointer'}}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div style={{background:C.surf,borderRadius:12,padding:'14px',border:'1px solid '+C.bd}}>
              <div style={{color:C.mu,fontSize:10,letterSpacing:1,marginBottom:8}}>{t.date}</div>
              <input type='date' value={fightDate} onChange={e=>setFightDate(e.target.value)}
                style={{width:'100%',background:C.bg,border:'1px solid '+C.bd,borderRadius:8,padding:'10px 12px',fontSize:14,color:C.tx,fontFamily:'Inter,sans-serif'}}/>
            </div>
            <div style={{background:C.surf,borderRadius:12,padding:'14px',border:'1px solid '+C.bd}}>
              <div style={{color:C.mu,fontSize:10,letterSpacing:1,marginBottom:8}}>{t.placeGym}</div>
              <input type='text' value={fightLocation} onChange={e=>setFightLocation(e.target.value)} placeholder={t.placePlaceholder}
                style={{width:'100%',background:C.bg,border:'1px solid '+C.bd,borderRadius:8,padding:'10px 12px',fontSize:14,color:C.tx,fontFamily:'Inter,sans-serif'}}/>
            </div>
            {fightSent?(
              <div style={{background:'#f0faf0',border:'1px solid #27ae6044',borderRadius:12,padding:'16px',textAlign:'center'}}>
                <div style={{fontSize:32,marginBottom:6}}>✅</div>
                <div style={{color:'#36966B',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:18}}>{t.fightSent}</div>
                <div style={{color:C.mu,fontSize:12,marginTop:4}}>Warte auf Antwort von {other?.name}</div>
              </div>
            ):(
              <button onClick={async()=>{
                if(!fightDate||!fightLocation){return;}
                const hasIncoming=messages.some(m=>m.content?.startsWith('⚔️ FIGHT REQUEST')&&m.sender_id!==myProfileId);
                const prefix=hasIncoming?'🔄 ALTERNATIVTERMIN':'⚔️ FIGHT REQUEST';
                const msg=`${prefix}

Typ: ${fightType}
Datum: ${new Date(fightDate).toLocaleDateString('de')}
Ort: ${fightLocation}

Bist du dabei?`;
                try{
                  await fetch(SUPA_URL+'/rest/v1/messages',{
                    method:'POST',
                    headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+token,Prefer:'return=minimal'},
                    body:JSON.stringify({match_id:match.id,sender_id:myProfileId,content:msg})
                  });
                  setFightSent(true);
                  setTimeout(()=>{setShowFightRequest(false);setFightSent(false);},2000);
                }catch{}
              }} disabled={!fightDate||!fightLocation}
                style={{width:'100%',padding:'14px',borderRadius:10,background:fightDate&&fightLocation?'linear-gradient(135deg,#345C85,#C94C4C)':'#D5DCE5',border:'none',color:fightDate&&fightLocation?'#fff':'#89919D',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:18,letterSpacing:2,cursor:fightDate&&fightLocation?'pointer':'not-allowed'}}>
                ⚔️ FIGHT REQUEST SENDEN
              </button>
            )}
          </div>
        </div>
      )}

      {/* CHAT HEADER — klickbar für Profil */}
      <div onClick={()=>setShowProfilePanel(true)} style={{display:'flex',alignItems:'center',gap:11,padding:'calc(10px + env(safe-area-inset-top)) 14px 10px',background:C.surf,borderBottom:'1px solid '+C.bd,boxShadow:'none',cursor:'pointer',userSelect:'none'}}>
        <button onClick={e=>{e.stopPropagation();onClose();}} aria-label='Zurück' style={{background:'none',border:'none',color:C.tx,cursor:'pointer',padding:'0 4px 0 0',display:'flex',alignItems:'center',flexShrink:0,minWidth:32,minHeight:44}}><LineIcon name='back' size={22}/></button>
        <div style={{position:'relative',flexShrink:0}}>
          {other?.avatar_url
            ?<img loading="lazy" src={other.avatar_url} style={{width:42,height:42,borderRadius:'50%',objectFit:'cover',border:'2px solid '+accent}} alt=''/>
            :<div style={{width:42,height:42,borderRadius:'50%',background:accent+'22',border:'2px solid '+accent,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20}}>🥊</div>}
          {other?.last_seen&&(Date.now()-new Date(other.last_seen).getTime())<300000&&(
            <div style={{position:'absolute',bottom:0,right:0,width:10,height:10,borderRadius:'50%',background:'#36966B',border:'2px solid '+C.surf}}/>
          )}
        </div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{color:C.tx,fontSize:16,fontWeight:700,lineHeight:1.2,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{other?.name}</div>
          <div style={{color:C.mu,fontSize:12,marginTop:2}}>
            {other?.last_seen&&(Date.now()-new Date(other.last_seen).getTime())<300000
              ?'Online'
              :(other?.style+' · '+other?.city)}
          </div>
        </div>
        <div style={{background:accent+'15',border:'1px solid '+accent+'33',borderRadius:8,padding:'5px 10px',flexShrink:0}}>
          <div style={{color:accent,fontSize:10,fontWeight:700}}>Profil</div>
          <div style={{color:accent,fontSize:10,textAlign:'center'}}>ansehen</div>
        </div>
      </div>

      <div style={{flex:1,overflowY:'auto',padding:'14px',display:'flex',flexDirection:'column',gap:8}}>
        {loading?<div style={{textAlign:'center',color:C.mu,marginTop:30}}>Laden…</div>
        :messages.length===0?<div style={{textAlign:'center',color:C.mu,marginTop:40}}><div style={{fontSize:36,marginBottom:10}}>⚔️</div><div style={{fontWeight:700,fontSize:14}}>Match bestätigt!</div><div style={{fontSize:12,marginTop:4}}>Schreib die erste Nachricht</div></div>
        :messages.map(m=>{
          const isMe=m.sender_id===myProfileId;
          const isFightReq=m.content&&m.content.startsWith('⚔️ FIGHT REQUEST');
          const isAccepted=m.content&&m.content.startsWith('✅ FIGHT ANGENOMMEN');
          const isDeclined=m.content&&m.content.startsWith('❌ FIGHT ABGELEHNT');
          const isCounter=m.content&&m.content.startsWith('🔄 ALTERNATIVTERMIN');

          if(isFightReq){
            const lines=m.content.split('\n').filter(Boolean);
            const typ=lines.find(l=>l.startsWith('Typ:'))?.replace('Typ: ','');
            const datum=lines.find(l=>l.startsWith('Datum:'))?.replace('Datum: ','');
            const ort=lines.find(l=>l.startsWith('Ort:'))?.replace('Ort: ','');
            return(
              <div key={m.id} style={{display:'flex',justifyContent:'center',margin:'6px 0'}}>
                <div style={{width:'90%',maxWidth:320,background:C.surf,borderRadius:14,border:'2px solid #345C8533',boxShadow:'0 2px 12px rgba(52,92,133,0.1)',overflow:'hidden'}}>
                  <div style={{background:'linear-gradient(135deg,#101E35,#345C85)',padding:'10px 14px',display:'flex',alignItems:'center',gap:8}}>
                    <span style={{fontSize:20}}>⚔️</span>
                    <div className='rj' style={{color:'#fff',fontSize:16,letterSpacing:2,flex:1}}>FIGHT REQUEST</div>
                    <div style={{color:'rgba(255,255,255,0.6)',fontSize:10}}>{isMe?'Von dir':'Von '+other?.name?.split(' ')[0]}</div>
                  </div>
                  <div style={{padding:'12px 14px'}}>
                    {[['🥊 Typ',typ],['📅 Datum',datum],['📍 Ort',ort]].map(([label,val])=>val&&(
                      <div key={label} style={{display:'flex',gap:8,marginBottom:6,alignItems:'center'}}>
                        <div style={{color:C.mu,fontSize:11,width:60,flexShrink:0}}>{label}</div>
                        <div style={{color:C.tx,fontSize:13,fontWeight:600}}>{val}</div>
                      </div>
                    ))}
                    {!isMe&&(
                      <div style={{display:'flex',gap:6,marginTop:10}}>
                        <button onClick={async()=>{
                          const reply=`✅ FIGHT ANGENOMMEN

Typ: ${typ}
Datum: ${datum}
Ort: ${ort}

Bis dann! 🥊`;
                          await fetch(SUPA_URL+'/rest/v1/messages',{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+token,Prefer:'return=minimal'},body:JSON.stringify({match_id:match.id,sender_id:myProfileId,content:reply})});
                          try{
                            await fetch(SUPA_URL+'/rest/v1/fight_history',{
                              method:'POST',
                              headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+token,Prefer:'return=minimal'},
                              body:JSON.stringify({
                                user_id:myProfileId,
                                opponent_id:other?.id||null,
                                opponent_name:other?.name||'Unbekannt',
                                opponent_style:other?.style||'',
                                fight_type:typ||'Sparring',
                                fight_date:datum||'',
                                location:ort||'',
                                status:'angenommen',
                                result:'ausstehend'
                              })
                            });
                          }catch(e){console.error('fight_history',e);}
                        }} style={{flex:1,padding:'9px',borderRadius:9,background:'linear-gradient(135deg,#36966B,#36966B)',border:'none',color:'#fff',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:13,cursor:'pointer'}}>
                          ✅ ANNEHMEN
                        </button>
                        <button onClick={async()=>{
                          const reply=`❌ FIGHT ABGELEHNT

Leider kann ich diesen Termin nicht wahrnehmen.`;
                          await fetch(SUPA_URL+'/rest/v1/messages',{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA_KEY,Authorization:'Bearer '+token,Prefer:'return=minimal'},body:JSON.stringify({match_id:match.id,sender_id:myProfileId,content:reply})});
                        }} style={{flex:1,padding:'9px',borderRadius:9,background:C.surf,border:'1px solid #C94C4C',color:'#C94C4C',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:13,cursor:'pointer'}}>
                          ❌ ABLEHNEN
                        </button>
                        <button onClick={()=>{setShowFightRequest(true);}} style={{flex:1,padding:'9px',borderRadius:9,background:C.surf,border:'1px solid #2980b9',color:'#2980b9',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:12,cursor:'pointer'}}>
                          🔄 GEGEN-TERMIN
                        </button>
                      </div>
                    )}
                    {isMe&&<div style={{color:C.mu,fontSize:11,textAlign:'center',marginTop:6}}>{t.waitingResponse}</div>}
                  </div>
                  <div style={{padding:'4px 14px 8px',textAlign:'right'}}>
                    <span style={{color:C.mu,fontSize:9}}>{new Date(m.created_at).toLocaleTimeString('de',{hour:'2-digit',minute:'2-digit'})}</span>
                  </div>
                </div>
              </div>
            );
          }

          if(isAccepted||isDeclined||isCounter){
            const isGreen=isAccepted;
            const isBlue=isCounter;
            const bg=isGreen?'#f0faf0':isBlue?'#f0f4ff':'#fff5f5';
            const border=isGreen?'#36966B':isBlue?'#2980b9':'#C94C4C';
            const icon=isAccepted?'✅':isDeclined?'❌':'🔄';
            const title=isAccepted?'FIGHT ANGENOMMEN':isDeclined?'FIGHT ABGELEHNT':'ALTERNATIVTERMIN';
            return(
              <div key={m.id} style={{display:'flex',justifyContent:'center',margin:'6px 0'}}>
                <div style={{width:'85%',maxWidth:300,background:bg,borderRadius:12,border:'1px solid '+border+'44',padding:'12px 14px'}}>
                  <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:6}}>
                    <span style={{fontSize:18}}>{icon}</span>
                    <div className='rj' style={{color:border,fontSize:14,letterSpacing:1}}>{title}</div>
                  </div>
                  <div style={{color:C.mu,fontSize:12,lineHeight:1.5}}>{m.content.split('\n').slice(1).filter(Boolean).join(' · ')}</div>
                  <div style={{color:C.mu,fontSize:9,marginTop:6,textAlign:'right'}}>{new Date(m.created_at).toLocaleTimeString('de',{hour:'2-digit',minute:'2-digit'})}</div>
                </div>
              </div>
            );
          }

          return(
            <div key={m.id} id={'msg-'+m.id}
              onTouchStart={e=>msgTouchStart(m,e)} onTouchMove={e=>msgTouchMove(m,e)} onTouchEnd={()=>msgTouchEnd(m)} onTouchCancel={()=>msgTouchEnd(m)}
              onDoubleClick={()=>startReply(m)} onContextMenu={e=>{e.preventDefault();startReply(m);}}
              style={{display:'flex',justifyContent:isMe?'flex-end':'flex-start',alignItems:'flex-end',gap:6,position:'relative',borderRadius:10,transform:swipeMsg.id===m.id?'translateX('+swipeMsg.dx+'px)':'none',transition:swipeMsg.id===m.id?'none':'transform 0.2s ease',WebkitUserSelect:'none',userSelect:'none',WebkitTouchCallout:'none'}}>
              {swipeMsg.id===m.id&&swipeMsg.dx>20&&<div aria-hidden='true' style={{position:'absolute',left:-34,top:'50%',marginTop:-13,width:26,height:26,borderRadius:'50%',background:C.el,color:C.mu,display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,opacity:Math.min(1,swipeMsg.dx/60)}}>↩</div>}
              {!isMe&&(
                <div onClick={()=>setShowProfilePanel(true)} style={{cursor:'pointer',flexShrink:0}}>
                  {other?.avatar_url
                    ?<img loading="lazy" src={other.avatar_url} style={{width:26,height:26,borderRadius:'50%',objectFit:'cover',border:'1px solid '+accent+'44'}} alt=''/>
                    :<div style={{width:26,height:26,borderRadius:'50%',background:accent+'22',border:'1px solid '+accent+'44',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12}}>🥊</div>}
                </div>
              )}
              <div style={{maxWidth:'72%',padding:m.image_url?'6px':'9px 13px',borderRadius:isMe?'14px 14px 3px 14px':'14px 14px 14px 3px',background:isMe?'linear-gradient(135deg,#253B59,#345C85)':C.surf,color:isMe?'#F5F6F8':C.tx,fontSize:14,border:isMe?'none':'1px solid '+C.bd,boxShadow:'none',overflow:'hidden'}}>
                {m.reply_to_id&&(()=>{const orig=messages.find(x=>x.id===m.reply_to_id);return(
                  <div onClick={e=>{e.stopPropagation();jumpTo(m.reply_to_id);}} style={{borderLeft:'3px solid '+(isMe?'rgba(245,246,248,0.7)':accent),background:isMe?'rgba(255,255,255,0.12)':C.el,borderRadius:6,padding:'4px 8px',marginBottom:6,cursor:'pointer'}}>
                    <div style={{fontSize:11,fontWeight:700,color:isMe?'#F5F6F8':accent}}>{orig?(orig.sender_id===myProfileId?L('Du','You','Toi','Tú'):(other?.name||'').split(' ')[0]):''}</div>
                    <div style={{fontSize:12,opacity:0.85,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',maxWidth:220}}>{orig?replySnippet(orig,60):L('Nachricht','Message','Message','Mensaje')}</div>
                  </div>);})()}
                {m.image_url&&(
                  <img loading="lazy" src={m.image_url} onClick={()=>setLightboxImg(m.image_url)} style={{width:'100%',maxWidth:220,borderRadius:10,display:'block',cursor:'zoom-in',marginBottom:m.content?6:0}} alt=''/>
                )}
                {m.content}
                <div style={{color:isMe?'rgba(245,246,248,0.6)':C.mu,fontSize:10,marginTop:3,textAlign:'right',padding:m.image_url?'0 6px':0}}>
                  {new Date(m.created_at).toLocaleTimeString('de',{hour:'2-digit',minute:'2-digit'})} {isMe&&<span style={{marginLeft:3,color:m.read_at?'#4fc3f7':'rgba(255,255,255,0.7)'}}>{m.id.startsWith('tmp_')?'✓':'✓✓'}</span>}
                </div>
              </div>
            </div>
          );
        })}
        {lightboxImg&&(
          <div onClick={()=>setLightboxImg(null)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.9)',zIndex:400,display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
            <img loading="lazy" src={lightboxImg} style={{maxWidth:'100%',maxHeight:'100%',borderRadius:10}} alt=''/>
          </div>
        )}
        {otherTyping&&(
          <div style={{display:'flex',alignItems:'flex-end',gap:6,marginLeft:4}}>
            <div onClick={()=>setShowProfilePanel(true)} style={{cursor:'pointer',flexShrink:0}}>
              {other?.avatar_url
                ?<img loading="lazy" src={other.avatar_url} style={{width:26,height:26,borderRadius:'50%',objectFit:'cover',border:'1px solid '+accent+'44'}} alt=''/>
                :<div style={{width:26,height:26,borderRadius:'50%',background:accent+'22',border:'1px solid '+accent+'44',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12}}>🥊</div>}
            </div>
            <div style={{padding:'10px 14px',borderRadius:'14px 14px 14px 3px',background:C.surf,boxShadow:'0 1px 4px rgba(0,0,0,0.08)',display:'flex',gap:4,alignItems:'center'}}>
              <div style={{width:7,height:7,borderRadius:'50%',background:'#bbb',animation:'pulse 1s ease-in-out infinite'}}/>
              <div style={{width:7,height:7,borderRadius:'50%',background:'#bbb',animation:'pulse 1s ease-in-out 0.2s infinite'}}/>
              <div style={{width:7,height:7,borderRadius:'50%',background:'#bbb',animation:'pulse 1s ease-in-out 0.4s infinite'}}/>
            </div>
          </div>
        )}
        <div ref={endRef}/>
      </div>
      <div style={{padding:'6px 12px 0',background:C.surf,borderTop:'1px solid '+C.bd}}>
        <button onClick={()=>setShowFightRequest(true)} style={{width:'100%',padding:'7px',borderRadius:8,background:'linear-gradient(135deg,#253B59,#345C85)',border:'none',color:'#F5F6F8',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:13,letterSpacing:1.5,cursor:'pointer',marginBottom:6}}>
          ⚔️ FIGHT REQUEST SENDEN
        </button>
      </div>
      {replyTo&&(
        <div style={{padding:'8px 12px 0',background:C.surf,display:'flex',alignItems:'center',gap:10}}>
          <div style={{flex:1,minWidth:0,borderLeft:'3px solid '+accent,background:C.el,borderRadius:8,padding:'6px 10px'}}>
            <div style={{fontSize:11,fontWeight:700,color:accent}}>{L('Antwort an ','Replying to ','Réponse à ','Respuesta a ')}{replyTo.sender_id===myProfileId?L('dich','yourself','toi','ti'):(other?.name||'').split(' ')[0]}</div>
            <div style={{fontSize:12,color:C.mu,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{replySnippet(replyTo,70)}</div>
          </div>
          <button onClick={()=>setReplyTo(null)} aria-label={L('Antwort abbrechen','Cancel reply','Annuler','Cancelar')} style={{width:32,height:32,borderRadius:'50%',background:C.el,border:'none',color:C.mu,fontSize:16,cursor:'pointer',flexShrink:0}}>✕</button>
        </div>
      )}
      <div style={{padding:'6px 12px calc(10px + env(safe-area-inset-bottom))',background:C.surf,display:'flex',gap:8,alignItems:'flex-end'}}>
        <label style={{width:42,height:42,borderRadius:'50%',background:C.bg,border:'1px solid '+C.bd,color:C.mu,fontSize:18,cursor:sendingPhoto?'not-allowed':'pointer',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,opacity:sendingPhoto?0.5:1}}>
          {sendingPhoto?'…':<LineIcon name='camera' size={19}/>}
          <input type='file' accept='image/*' disabled={sendingPhoto} onChange={e=>{const f=e.target.files[0];if(f)sendPhoto(f);e.target.value='';}} style={{display:'none'}}/>
        </label>
        <textarea value={input} onChange={e=>{
                setInput(e.target.value);
                if(e.target.value.length>0){
                  sendTypingStatus(true);
                  clearTimeout(typingRef.current);
                  typingRef.current=setTimeout(()=>sendTypingStatus(false),3000);
                }else{sendTypingStatus(false);}
              }}
          onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}}
          ref={inputRef} placeholder={t.message} rows={1}
          style={{flex:1,background:C.el,border:'1px solid '+C.bd,borderRadius:20,padding:'11px 14px',fontSize:16,color:C.tx,maxHeight:96,outline:'none'}}/>
        <button onClick={send} disabled={!input.trim()}
          style={{width:42,height:42,borderRadius:'50%',background:input.trim()?'linear-gradient(135deg,#253B59,#345C85)':C.el,border:'none',color:input.trim()?'#fff':'#89919D',fontSize:17,cursor:input.trim()?'pointer':'not-allowed',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
          <LineIcon name='send' size={18}/>
        </button>
      </div>
    </div>
  );
}

export default ChatOverlay;
