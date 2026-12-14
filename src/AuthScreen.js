// Der Anmelde-Bildschirm: Login, Registrierung und Passwort-vergessen.
//
// Bewusst als eigene Datei ausgelagert - eine in sich geschlossene Ansicht,
// die nur zwei Dinge von aussen bekommt: onSession (wird nach erfolgreicher
// Anmeldung mit den Zugangsdaten aufgerufen) und appLang (Sprache).
//
// Die eigenen Uebersetzungen (T_AUTH) liegen bewusst hier in der Datei -
// sie werden nur von diesem Bildschirm gebraucht. Die uebrigen Texte der
// App stehen in translations.js.

import { useState, useEffect } from 'react';
import { SUPA_URL, SUPA_KEY, RED } from './constants';
import { authSignIn, authSignUp } from './supabaseApi';
import { authErrorInfo } from './authErrors';
import { makeL } from './lang';
import { css } from './styles';
import { Inp } from './uiHelpers';
/* AUTH-ROADWORK */

function AuthScreen({ onSession, appLang, onGuest, initialMode }) {
  const T_AUTH = {
    DE: {login:'Einloggen',register:'Registrieren',loginBtn:'LOGIN',registerBtn:'REGISTRIEREN',forgotPw:'Passwort vergessen?',sendLink:'LINK SENDEN',cancel:'Abbrechen',pwReset:'PASSWORT RESET',pwResetSub:'Wir senden dir einen Reset-Link per E-Mail.'},
    EN: {login:'Log in',register:'Register',loginBtn:'LOGIN',registerBtn:'REGISTER',forgotPw:'Forgot password?',sendLink:'SEND LINK',cancel:'Cancel',pwReset:'PASSWORD RESET',pwResetSub:'We will send you a reset link by email.'},
    FR: {login:'Connexion',register:"S'inscrire",loginBtn:'CONNEXION',registerBtn:"S'INSCRIRE",forgotPw:'Mot de passe oublié ?',sendLink:'ENVOYER LE LIEN',cancel:'Annuler',pwReset:'RÉINITIALISER LE MOT DE PASSE',pwResetSub:"Nous t'envoyons un lien de réinitialisation par e-mail."},
    ES: {login:'Iniciar sesión',register:'Registrarse',loginBtn:'ENTRAR',registerBtn:'REGISTRARSE',forgotPw:'¿Olvidaste tu contraseña?',sendLink:'ENVIAR ENLACE',cancel:'Cancelar',pwReset:'RESTABLECER CONTRASEÑA',pwResetSub:'Te enviaremos un enlace para restablecerla por correo.'},
  };
  const t = T_AUTH[appLang]||T_AUTH.DE;
  const L = makeL(appLang);
  const [mode,setMode]=useState(initialMode==='register'?'register':'login');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [loading,setLoading]=useState(false);
  const [err,setErr]=useState('');
  const [info,setInfo]=useState('');const [privacy,setPrivacy]=useState(false);
  const [needConfirm,setNeedConfirm]=useState(false);
  const [agbAccepted,setAgbAccepted]=useState(false);
  const [showAGB,setShowAGB]=useState(false);
  const [showDatenschutz,setShowDatenschutz]=useState(false);
  const [showForgot,setShowForgot]=useState(false);
  const [oauthLoading,setOauthLoading]=useState(false);

  useEffect(()=>{
    let removeListener=null;
    (async()=>{
      try{
        const {Capacitor}=await import('@capacitor/core');
        if(!Capacitor.isNativePlatform())return;
        const {App}=await import('@capacitor/app');
        const sub=await App.addListener('appUrlOpen',async({url})=>{
          if(!url||!url.includes('access_token'))return;
          const hash=url.split('#')[1]||url.split('?')[1]||'';
          const params=new URLSearchParams(hash);
          const access_token=params.get('access_token');
          const refresh_token=params.get('refresh_token');
          if(access_token){
            try{
              const {Browser}=await import('@capacitor/browser');
              Browser.close().catch(()=>{});
            }catch{}
            const userRes=await fetch(SUPA_URL+'/auth/v1/user',{headers:{apikey:SUPA_KEY,Authorization:'Bearer '+access_token}});
            const user=await userRes.json();
            if(user&&user.id){onSession({token:access_token,userId:user.id,refresh_token});}
          }
          setOauthLoading(false);
        });
        removeListener=()=>sub.remove();
      }catch{}
    })();
    return ()=>{if(removeListener)removeListener();};
  },[]);

  useEffect(()=>{
    if(!window.location.hash||!window.location.hash.includes('access_token'))return;
    (async()=>{
      const params=new URLSearchParams(window.location.hash.slice(1));
      const access_token=params.get('access_token');
      const refresh_token=params.get('refresh_token');
      if(access_token){
        setOauthLoading(true);
        try{
          const userRes=await fetch(SUPA_URL+'/auth/v1/user',{headers:{apikey:SUPA_KEY,Authorization:'Bearer '+access_token}});
          const user=await userRes.json();
          if(user&&user.id){
            window.history.replaceState(null,'',window.location.pathname);
            onSession({token:access_token,userId:user.id,refresh_token});
          }
        }catch{}
        setOauthLoading(false);
      }
    })();
  },[]);

  async function signInWithProvider(provider){
    setOauthLoading(true);setErr('');
    try{
      const {Capacitor}=await import('@capacitor/core');
      if(Capacitor.isNativePlatform()){
        const redirectTo='de.fighterapp.app://auth-callback';
        const authUrl=SUPA_URL+'/auth/v1/authorize?provider='+provider+'&redirect_to='+encodeURIComponent(redirectTo);
        const {Browser}=await import('@capacitor/browser');
        await Browser.open({url:authUrl});
      }else{
        const redirectTo=window.location.origin+window.location.pathname;
        const authUrl=SUPA_URL+'/auth/v1/authorize?provider='+provider+'&redirect_to='+encodeURIComponent(redirectTo);
        window.location.href=authUrl;
      }
    }catch{
      setOauthLoading(false);
      setErr(L('Weiterleitung fehlgeschlagen — bitte erneut versuchen.', 'Redirect failed — please try again.', 'Redirection échouée — réessaie.', 'Falló la redirección — inténtalo de nuevo.'));
    }
  }
  const [showOtp,setShowOtp]=useState(false);
  const [otpStep,setOtpStep]=useState('email');
  const [otpCode,setOtpCode]=useState('');

  async function sendOtpCode(){
    if(!email){setErr(L('Bitte E-Mail eingeben', 'Please enter your email', 'Saisis ton e-mail', 'Introduce tu correo'));return;}
    setLoading(true);setErr('');
    try{
      const r=await fetch(SUPA_URL+'/auth/v1/otp',{
        method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA_KEY},
        body:JSON.stringify({email,create_user:true})
      });
      if(r.ok){setOtpStep('code');setInfo('');}
      else{const d=await r.json().catch(()=>({}));setErr(d.msg||d.error_description||L('Code konnte nicht gesendet werden', 'Code could not be sent', 'Le code n\'a pas pu être envoyé', 'No se pudo enviar el código'));}
    }catch{setErr(L('Netzwerkfehler', 'Network error', 'Erreur réseau', 'Error de red'));}
    setLoading(false);
  }

  async function verifyOtpCode(){
    if(!otpCode||otpCode.length<6){setErr(L('Bitte den 6-stelligen Code eingeben', 'Please enter the 6-digit code', 'Saisis le code à 6 chiffres', 'Introduce el código de 6 dígitos'));return;}
    setLoading(true);setErr('');
    try{
      const r=await fetch(SUPA_URL+'/auth/v1/verify',{
        method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA_KEY},
        body:JSON.stringify({type:'email',email,token:otpCode})
      });
      const d=await r.json();
      if(d.access_token){
        onSession({token:d.access_token,userId:d.user.id,refresh_token:d.refresh_token});
      }else{
        setErr(d.msg||d.error_description||L('Code ungültig oder abgelaufen', 'Code invalid or expired', 'Code invalide ou expiré', 'Código no válido o caducado'));
      }
    }catch{setErr(L('Netzwerkfehler', 'Network error', 'Erreur réseau', 'Error de red'));}
    setLoading(false);
  }

  async function sendPasswordReset(){
    if(!email){setErr(L('Bitte E-Mail eingeben', 'Please enter your email', 'Saisis ton e-mail', 'Introduce tu correo'));return;}
    setLoading(true);setErr('');
    try{
      const r=await fetch(SUPA_URL+'/auth/v1/recover',{
        method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA_KEY},
        body:JSON.stringify({email})
      });
      if(r.ok){setInfo(L('Reset-Link wurde an '+email+' gesendet!','Reset link sent to '+email+'!','Lien de réinitialisation envoyé à '+email+' !','¡Enlace de restablecimiento enviado a '+email+'!'));setShowForgot(false);}
      else setErr(L('Fehler beim Senden', 'Error sending', 'Erreur d\'envoi', 'Error al enviar'));
    }catch{setErr(L('Netzwerkfehler', 'Network error', 'Erreur réseau', 'Error de red'));}
    setLoading(false);
  }

  async function resendConfirmation(){
    if(!email){setErr(L('Bitte E-Mail eingeben', 'Please enter your email', 'Saisis ton e-mail', 'Introduce tu correo'));return;}
    setLoading(true);setErr('');setInfo('');
    try{
      const r=await fetch(SUPA_URL+'/auth/v1/resend',{
        method:'POST',headers:{'Content-Type':'application/json',apikey:SUPA_KEY},
        body:JSON.stringify({type:'signup',email,options:{emailRedirectTo:'https://app.fighterapp.de'}})
      });
      if(r.ok){setNeedConfirm(false);setInfo(L('Neue Bestätigungsmail an '+email+' gesendet. Schau auch im Spam-Ordner nach.','New confirmation email sent to '+email+'. Check your spam folder too.','Nouvel e-mail de confirmation envoyé à '+email+'. Vérifie aussi tes spams.','Nuevo correo de confirmación enviado a '+email+'. Mira también en spam.'));}
      else{const d=await r.json().catch(()=>({}));setErr(authErrorInfo(d,appLang).text||L('Mail konnte nicht gesendet werden. Bitte später erneut versuchen.', 'Email could not be sent. Please try again later.', 'L\'e-mail n\'a pas pu être envoyé. Réessaie plus tard.', 'No se pudo enviar el correo. Inténtalo más tarde.'));}
    }catch{setErr(L('Netzwerkfehler', 'Network error', 'Erreur réseau', 'Error de red'));}
    setLoading(false);
  }

  async function submit() {
    if(!email||!password){setErr(L('E-Mail und Passwort eingeben', 'Enter email and password', 'Saisis ton e-mail et ton mot de passe', 'Introduce correo y contraseña'));return;}
    if(mode==='register'&&password.length<6){setErr(L('Das Passwort muss mindestens 6 Zeichen haben.', 'The password must be at least 6 characters.', 'Le mot de passe doit contenir au moins 6 caractères.', 'La contraseña debe tener al menos 6 caracteres.'));return;}
    if(mode==='register'&&!privacy){setErr(L('Bitte Datenschutz akzeptieren', 'Please accept the privacy policy', 'Accepte la politique de confidentialité', 'Acepta la política de privacidad'));return;}
    if(mode==='register'&&!agbAccepted){setErr(L('Bitte AGB akzeptieren', 'Please accept the terms', 'Accepte les CGU', 'Acepta los términos'));return;}
    setLoading(true);setErr('');setInfo('');setNeedConfirm(false);
    if(mode==='register'){
      const r=await authSignUp(email,password);
      const fail=(!r||(!r.session&&!r.access_token&&!r.user&&!r.id))?authErrorInfo(r,appLang):{kind:'',text:''};
      if(!r){
        setErr(L('Registrierung fehlgeschlagen — bitte erneut versuchen', 'Sign-up failed — please try again', 'Inscription échouée — réessaie', 'Falló el registro — inténtalo de nuevo'));
      }else if(fail.text){
        setErr(fail.text);
        if(fail.kind==='exists')setMode('login');
      }else if(r.error){
        const e=authErrorInfo(r,appLang);
        if(e.kind==='exists'){
          setErr(e.text);setMode('login');
        }else{
          setErr(e.text||r.error.message||L('Registrierung fehlgeschlagen', 'Sign-up failed', 'Inscription échouée', 'Falló el registro'));
        }
      }else if(r.session&&r.session.access_token){
        onSession({token:r.session.access_token,userId:r.user.id,refresh_token:r.session.refresh_token||null,expires_at:Date.now()+(3600*1000)});
      }else if(r.access_token){
        onSession({token:r.access_token,userId:r.user?.id});
      }else if(r.user&&r.user.id){
        setInfo(L('✅ Fast fertig! Wir haben eine Bestätigungsmail an '+email+' gesendet. Bitte öffne sie und klicke auf den Link, dann kannst du dich hier einloggen.','✅ Almost done! We sent a confirmation email to '+email+'. Please open it and click the link, then you can log in here.','✅ Presque fini ! Nous avons envoyé un e-mail de confirmation à '+email+'. Ouvre-le et clique sur le lien, puis connecte-toi ici.','✅ ¡Casi listo! Hemos enviado un correo de confirmación a '+email+'. Ábrelo y haz clic en el enlace; después podrás iniciar sesión aquí.'));
        setMode('login');
      }else if(r.id&&r.aud==='authenticated'){
        setInfo(L('✅ Fast fertig! Wir haben eine Bestätigungsmail an '+email+' gesendet. Bitte öffne sie und klicke auf den Link, dann kannst du dich hier einloggen.','✅ Almost done! We sent a confirmation email to '+email+'. Please open it and click the link, then you can log in here.','✅ Presque fini ! Nous avons envoyé un e-mail de confirmation à '+email+'. Ouvre-le et clique sur le lien, puis connecte-toi ici.','✅ ¡Casi listo! Hemos enviado un correo de confirmación a '+email+'. Ábrelo y haz clic en el enlace; después podrás iniciar sesión aquí.'));
        setMode('login');
      }else if(r.error){
        setErr(r.error.message||L('Registrierung fehlgeschlagen', 'Sign-up failed', 'Inscription échouée', 'Falló el registro'));
      }else{
        setInfo(L('✅ Registrierung erfolgreich! Bitte bestätige deine E-Mail und logge dich dann ein.','✅ Sign-up successful! Please confirm your email, then log in.','✅ Inscription réussie ! Confirme ton e-mail, puis connecte-toi.','✅ ¡Registro completado! Confirma tu correo y luego inicia sesión.'));
        setMode('login');
      }
    }else{
      try{
        const r=await authSignIn(email,password);
        if(r&&r.access_token)onSession({token:r.access_token,userId:r.user.id,refresh_token:r.refresh_token});
        else{
          const e=authErrorInfo(r,appLang);
          setErr(e.text||L('Login fehlgeschlagen — bitte erneut versuchen', 'Login failed — please try again', 'Connexion échouée — réessaie', 'Falló el inicio de sesión — inténtalo de nuevo'));
          if(e.kind==='unconfirmed')setNeedConfirm(true);
        }
      }catch(e){
        setErr(L('Netzwerkfehler — bitte Verbindung prüfen', 'Network error — please check your connection', 'Erreur réseau — vérifie ta connexion', 'Error de red — comprueba tu conexión'));
      }
    }
    setLoading(false);
  }

  return(
    <div style={{minHeight:'100vh',background:'var(--fx-bg)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'20px'}}>
      <style>{css}</style>
      <div className='fadeUp' style={{width:'100%',maxWidth:380}}>
        <div style={{textAlign:'center',marginBottom:32}}>
          <div className='fwm' style={{fontSize:64,color:'var(--fx-text)',letterSpacing:6,lineHeight:1}}>FIGHTER</div>
          <div style={{color:'var(--fx-muted)',fontSize:11,letterSpacing:7,marginTop:8,fontWeight:600}}>{L('FINDE DEINEN GEGNER','FIND YOUR OPPONENT','TROUVE TON ADVERSAIRE','ENCUENTRA A TU RIVAL')}</div>
        </div>
        <div style={{background:'var(--fx-surface)',borderRadius:16,padding:'24px 20px',border:'1px solid var(--fx-border)',boxShadow:'0 8px 28px rgba(0,0,0,0.12)'}}>
          <div style={{display:'flex',marginBottom:20,background:'var(--fx-surface-2)',borderRadius:10,padding:3,gap:3}}>
            {['login','register'].map(m=>(
              <button key={m} onClick={()=>{setMode(m);setErr('');setInfo('');}}
                style={{flex:1,padding:'11px 9px',minHeight:42,borderRadius:8,background:mode===m?'linear-gradient(135deg,#253B59,#345C85)':'transparent',border:'none',color:mode===m?'#F5F6F8':'var(--fx-muted)',fontFamily:'Inter,sans-serif',fontWeight:700,fontSize:14,cursor:'pointer',boxShadow:'none',transition:'all 0.2s'}}>
                {m==='login'?t.login:t.register}
              </button>
            ))}
          </div>

          <div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:14}}>
            <button onClick={()=>signInWithProvider('apple')} disabled={oauthLoading}
              style={{width:'100%',padding:'11px',borderRadius:8,background:'#000',border:'1px solid var(--fx-border)',color:'#fff',fontFamily:'Inter,sans-serif',fontWeight:700,fontSize:14,minHeight:46,cursor:oauthLoading?'default':'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:10}}>
              <svg width="16" height="18" viewBox="0 0 384 512" style={{flexShrink:0}}>
                <path fill="#fff" d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/>
              </svg>
              {oauthLoading?L('Weiterleiten...', 'Redirecting...', 'Redirection...', 'Redirigiendo...'):L('Mit Apple fortfahren', 'Continue with Apple', 'Continuer avec Apple', 'Continuar con Apple')}
            </button>
            <button onClick={()=>signInWithProvider('google')} disabled={oauthLoading}
              style={{width:'100%',padding:'11px',borderRadius:8,background:'var(--fx-surface)',border:'1px solid var(--fx-border)',color:'var(--fx-text)',fontFamily:'Inter,sans-serif',fontWeight:700,fontSize:14,minHeight:46,cursor:oauthLoading?'default':'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:10}}>
              <svg width="18" height="18" viewBox="0 0 48 48" style={{flexShrink:0}}>
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z"/>
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4c-7.7 0-14.4 4.4-17.7 10.7z"/>
                <path fill="#4CAF50" d="M24 44c5.5 0 10.4-1.9 14.3-5.1l-6.6-5.6c-2 1.4-4.6 2.3-7.7 2.3-5.2 0-9.6-3.3-11.3-8l-6.6 5.1C9.5 39.6 16.2 44 24 44z"/>
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4 5.6l6.6 5.6C41.5 36.1 44 30.6 44 24c0-1.3-.1-2.7-.4-3.5z"/>
              </svg>
              {oauthLoading?L('Weiterleiten...', 'Redirecting...', 'Redirection...', 'Redirigiendo...'):L('Mit Google fortfahren', 'Continue with Google', 'Continuer avec Google', 'Continuar con Google')}
            </button>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:14}}>
            <div style={{flex:1,height:1,background:'var(--fx-border)'}}/>
            <div style={{color:'var(--fx-muted)',fontSize:11}}>{L('ODER','OR','OU','O')}</div>
            <div style={{flex:1,height:1,background:'var(--fx-border)'}}/>
          </div>

          <div style={{display:'flex',flexDirection:'column',gap:11}}>
            <Inp placeholder='E-Mail' value={email} onChange={setEmail} type='email' autoComplete='email'/>
            <Inp placeholder={L('Passwort (min. 6 Zeichen)','Password (min. 6 characters)','Mot de passe (min. 6 caractères)','Contraseña (mín. 6 caracteres)')} value={password} onChange={setPassword} type='password' autoComplete={mode==='register'?'new-password':'current-password'} onKeyDown={e=>e.key==='Enter'&&submit()}/>
          </div>
          {err&&<div style={{color:'var(--fx-error)',fontSize:12,marginTop:10,textAlign:'center'}}>{err}</div>}
          {needConfirm&&(
            <button onClick={resendConfirmation} disabled={loading} style={{width:'100%',marginTop:10,padding:'10px',borderRadius:8,background:'var(--fx-surface)',border:'1px solid var(--fx-border)',color:'var(--fx-text)',fontWeight:700,fontSize:13,cursor:'pointer'}}>{L('BESTÄTIGUNGSMAIL ERNEUT SENDEN','RESEND CONFIRMATION EMAIL',"RENVOYER L'E-MAIL DE CONFIRMATION",'REENVIAR CORREO DE CONFIRMACIÓN')}</button>
          )}
          {mode==='register'&&(
            <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:12}}>
              <div style={{display:'flex',alignItems:'flex-start',gap:8}}>
                <input type='checkbox' id='privacy' checked={privacy} onChange={e=>setPrivacy(e.target.checked)} style={{marginTop:2,accentColor:RED,width:16,height:16,cursor:'pointer',flexShrink:0}}/>
                <label htmlFor='privacy' style={{color:'var(--fx-muted)',fontSize:11,lineHeight:1.5,cursor:'pointer'}}>{L('Ich stimme der ','I agree to the ',"J'accepte la ",'Acepto la ')}<span onClick={(e)=>{e.preventDefault();e.stopPropagation();setShowDatenschutz(true);}} style={{color:'var(--fx-text)',textDecoration:'underline',cursor:'pointer',fontWeight:600}}>{L('Datenschutzerklärung','privacy policy','politique de confidentialité','política de privacidad')}</span>{appLang==='DE'?' zu':''}</label>
              </div>
              <div style={{display:'flex',alignItems:'flex-start',gap:8}}>
                <input type='checkbox' id='agb' checked={agbAccepted} onChange={e=>setAgbAccepted(e.target.checked)} style={{marginTop:2,accentColor:RED,width:16,height:16,cursor:'pointer',flexShrink:0}}/>
                <label htmlFor='agb' style={{color:'var(--fx-muted)',fontSize:11,lineHeight:1.5,cursor:'pointer'}}>{L('Ich akzeptiere die ','I accept the ',"J'accepte les ",'Acepto los ')}<span onClick={(e)=>{e.preventDefault();e.stopPropagation();setShowAGB(true);}} style={{color:'var(--fx-text)',textDecoration:'underline',cursor:'pointer',fontWeight:600}}>{L('AGB','terms','CGU','términos')}</span></label>
              </div>
            </div>
          )}
          {info&&<div style={{color:'#36966B',fontSize:12,marginTop:10,textAlign:'center'}}>{info}</div>}
          <button onClick={submit} disabled={loading}
            style={{width:'100%',marginTop:16,padding:'13px',borderRadius:8,background:loading?'var(--fx-border)':'linear-gradient(135deg,#253B59,#345C85)',border:'none',color:loading?'var(--fx-muted)':'#fff',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:18,letterSpacing:2,cursor:loading?'not-allowed':'pointer'}}>
            {loading?'...':(mode==='login'?t.loginBtn:t.registerBtn)}
          </button>
          {mode==='login'&&<div onClick={()=>{setShowForgot(true);setErr('');setInfo('');}} style={{textAlign:'center',marginTop:8,color:'var(--fx-muted)',fontSize:13,cursor:'pointer',textDecoration:'underline',padding:'8px 0'}}>{t.forgotPw}</div>}
          {mode==='login'&&<div onClick={()=>{setShowOtp(true);setOtpStep('email');setOtpCode('');setErr('');setInfo('');}} style={{textAlign:'center',marginTop:4,color:'var(--fx-text)',fontSize:13,cursor:'pointer',fontWeight:700,padding:'10px 0'}}>{L('Stattdessen mit Code einloggen','Log in with a code instead','Se connecter avec un code','Iniciar sesión con un código')}</div>}
        </div>
        {onGuest&&(
          <button onClick={onGuest} style={{width:'100%',marginTop:14,minHeight:48,padding:'12px',borderRadius:12,background:'transparent',border:'1px solid var(--fx-border)',color:'var(--fx-text)',fontFamily:'Inter,sans-serif',fontWeight:700,fontSize:15,cursor:'pointer'}}>
            {L('Als Gast umsehen','Browse as guest','Visiter en invité','Explorar como invitado')}
          </button>
        )}
      </div>
      {showForgot&&(
        <div style={{position:'fixed',inset:0,background:'rgba(8,15,25,0.72)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:500,padding:'20px'}}>
          <div style={{background:'var(--fx-surface)',borderRadius:16,padding:'24px 20px',width:'100%',maxWidth:340,boxShadow:'0 8px 40px rgba(0,0,0,0.2)'}}>
            <div className='rj' style={{color:'var(--fx-text)',fontSize:20,letterSpacing:2,marginBottom:6}}>{t.pwReset}</div>
            <div style={{color:'var(--fx-muted)',fontSize:12,marginBottom:16}}>{t.pwResetSub}</div>
            <Inp placeholder={L('Deine E-Mail','Your email','Ton e-mail','Tu correo')} value={email} onChange={setEmail} type='email' autoComplete='email'/>
            {err&&<div style={{color:'var(--fx-error)',fontSize:12,marginTop:8,textAlign:'center'}}>{err}</div>}
            {info&&<div style={{color:'#36966B',fontSize:12,marginTop:8,textAlign:'center'}}>{info}</div>}
            <button onClick={sendPasswordReset} disabled={loading}
              style={{width:'100%',marginTop:14,padding:'12px',borderRadius:8,background:'linear-gradient(135deg,#253B59,#345C85)',border:'none',color:'#fff',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:16,letterSpacing:2,cursor:'pointer'}}>
              {loading?L('Senden...', 'Sending...', 'Envoi...', 'Enviando...'):t.sendLink}
            </button>
            <button onClick={()=>{setShowForgot(false);setErr('');}}
              style={{width:'100%',marginTop:8,padding:'10px',borderRadius:8,background:'transparent',border:'1px solid var(--fx-border)',color:'var(--fx-muted)',fontFamily:'Inter,sans-serif',fontSize:13,cursor:'pointer'}}>
              {t.cancel}
            </button>
          </div>
        </div>
      )}
      {showOtp&&(
        <div style={{position:'fixed',inset:0,background:'rgba(8,15,25,0.72)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:500,padding:'20px'}}>
          <div style={{background:'var(--fx-surface)',borderRadius:16,padding:'24px 20px',width:'100%',maxWidth:340,boxShadow:'0 8px 40px rgba(0,0,0,0.2)'}}>
            <div className='rj' style={{color:'var(--fx-text)',fontSize:20,letterSpacing:2,marginBottom:6}}>{L('MIT CODE EINLOGGEN','LOG IN WITH CODE','SE CONNECTER AVEC UN CODE','INICIAR SESIÓN CON CÓDIGO')}</div>
            {otpStep==='email'?(
              <>
                <div style={{color:'var(--fx-muted)',fontSize:12,marginBottom:16}}>{L('Wir senden dir einen 6-stelligen Code per E-Mail — kein Passwort nötig.','We will email you a 6-digit code — no password needed.',"Nous t'envoyons un code à 6 chiffres par e-mail — pas de mot de passe nécessaire.",'Te enviamos un código de 6 dígitos por correo — sin contraseña.')}</div>
                <Inp placeholder={L('Deine E-Mail','Your email','Ton e-mail','Tu correo')} value={email} onChange={setEmail} type='email' autoComplete='email' onKeyDown={e=>e.key==='Enter'&&sendOtpCode()}/>
                {err&&<div style={{color:'var(--fx-error)',fontSize:12,marginTop:8,textAlign:'center'}}>{err}</div>}
                <button onClick={sendOtpCode} disabled={loading}
                  style={{width:'100%',marginTop:14,padding:'12px',borderRadius:8,background:'linear-gradient(135deg,#253B59,#345C85)',border:'none',color:'#fff',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:16,letterSpacing:2,cursor:'pointer'}}>
                  {loading?L('Senden...', 'Sending...', 'Envoi...', 'Enviando...'):L('CODE SENDEN', 'SEND CODE', 'ENVOYER LE CODE', 'ENVIAR CÓDIGO')}
                </button>
              </>
            ):(
              <>
                <div style={{color:'var(--fx-muted)',fontSize:12,marginBottom:16}}>{L('Code wurde an '+email+' gesendet. Trag ihn hier ein:','Code sent to '+email+'. Enter it here:','Code envoyé à '+email+'. Saisis-le ici :','Código enviado a '+email+'. Introdúcelo aquí:')}</div>
                <input
                  value={otpCode}
                  onChange={e=>{setOtpCode(e.target.value.replace(/\D/g,'').slice(0,6));setErr('');}}
                  onKeyDown={e=>e.key==='Enter'&&verifyOtpCode()}
                  placeholder='000000'
                  maxLength={6}
                  inputMode='numeric'
                  style={{width:'100%',padding:'12px 14px',borderRadius:10,border:'2px solid '+(err?'#C94C4C':'var(--fx-border)'),background:'var(--fx-surface-2)',color:'var(--fx-text)',fontSize:22,fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,letterSpacing:6,textAlign:'center',boxSizing:'border-box'}}
                />
                {err&&<div style={{color:'var(--fx-error)',fontSize:12,marginTop:8,textAlign:'center'}}>{err}</div>}
                <button onClick={verifyOtpCode} disabled={loading||otpCode.length<6}
                  style={{width:'100%',marginTop:14,padding:'12px',borderRadius:8,background:(otpCode.length>=6&&!loading)?'linear-gradient(135deg,#253B59,#345C85)':'var(--fx-border)',border:'none',color:(otpCode.length>=6&&!loading)?'#fff':'var(--fx-muted)',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:16,letterSpacing:2,cursor:(otpCode.length>=6&&!loading)?'pointer':'not-allowed'}}>
                  {loading?L('Prüfe...', 'Checking...', 'Vérification...', 'Comprobando...'):L('BESTÄTIGEN', 'CONFIRM', 'CONFIRMER', 'CONFIRMAR')}
                </button>
                <div onClick={()=>{setOtpStep('email');setOtpCode('');setErr('');}} style={{textAlign:'center',marginTop:10,color:'var(--fx-muted)',fontSize:12,cursor:'pointer',textDecoration:'underline'}}>{L('Andere E-Mail / neuer Code','Different email / new code','Autre e-mail / nouveau code','Otro correo / nuevo código')}</div>
              </>
            )}
            <button onClick={()=>{setShowOtp(false);setErr('');setOtpCode('');setOtpStep('email');}}
              style={{width:'100%',marginTop:8,padding:'10px',borderRadius:8,background:'transparent',border:'1px solid var(--fx-border)',color:'var(--fx-muted)',fontFamily:'Inter,sans-serif',fontSize:13,cursor:'pointer'}}>
              {t.cancel}
            </button>
          </div>
        </div>
      )}
      {showDatenschutz&&(
        <div style={{position:'fixed',inset:0,background:'var(--fx-bg)',zIndex:500,overflowY:'auto',padding:'calc(20px + env(safe-area-inset-top)) 16px 40px'}}>
          <div style={{maxWidth:480,margin:'0 auto'}}>
            <button onClick={()=>setShowDatenschutz(false)} style={{background:'none',border:'none',color:'var(--fx-text)',fontSize:18,cursor:'pointer',marginBottom:16,fontFamily:'Inter,sans-serif',fontWeight:700,minHeight:44}}>{L('← Zurück','← Back','← Retour','← Volver')}</button>
            <div style={{background:'var(--fx-surface)',borderRadius:14,padding:'20px',border:'1px solid var(--fx-border)'}}>
              <div style={{fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:22,color:'var(--fx-text)',letterSpacing:2,marginBottom:4}}>DATENSCHUTZ</div>
              <div style={{color:'var(--fx-muted)',fontSize:10,letterSpacing:2,marginBottom:20}}>Datenschutzerklärung gemäß DSGVO</div>
              <div style={{marginBottom:14}}><div style={{fontWeight:700,color:'var(--fx-text)',fontSize:13,marginBottom:5,borderLeft:'3px solid '+RED,paddingLeft:8}}>1. Verantwortlicher</div><div style={{color:'var(--fx-muted)',fontSize:13,lineHeight:1.8}}>Junior Landu Mfumu, Ottostraße 43, 52070 Aachen. E-Mail: support@fighterapp.de</div></div>
              <div style={{marginBottom:14}}><div style={{fontWeight:700,color:'var(--fx-text)',fontSize:13,marginBottom:5,borderLeft:'3px solid '+RED,paddingLeft:8}}>2. Erhobene Daten</div><div style={{color:'var(--fx-muted)',fontSize:13,lineHeight:1.8}}>E-Mail, Name, Alter, Stadt, Gym, Kampfstil, Profilbild, Nachrichten, Swipes und Matches.</div></div>
              <div style={{marginBottom:14}}><div style={{fontWeight:700,color:'var(--fx-text)',fontSize:13,marginBottom:5,borderLeft:'3px solid '+RED,paddingLeft:8}}>3. Zweck</div><div style={{color:'var(--fx-muted)',fontSize:13,lineHeight:1.8}}>Bereitstellung der App, Matching, Chat, Gym-Verzeichnis und Ranglisten.</div></div>
              <div style={{marginBottom:14}}><div style={{fontWeight:700,color:'var(--fx-text)',fontSize:13,marginBottom:5,borderLeft:'3px solid '+RED,paddingLeft:8}}>4. Datenweitergabe</div><div style={{color:'var(--fx-muted)',fontSize:13,lineHeight:1.8}}>Kein Verkauf von Daten. Dienstleister: Supabase (EU), Vercel, Resend, Stripe (Tickets), Apple (Push). Details in der vollständigen Erklärung.</div></div>
              <div style={{marginBottom:14}}><div style={{fontWeight:700,color:'var(--fx-text)',fontSize:13,marginBottom:5,borderLeft:'3px solid '+RED,paddingLeft:8}}>5. Deine Rechte</div><div style={{color:'var(--fx-muted)',fontSize:13,lineHeight:1.8}}>Auskunft, Berichtigung, Löschung. Account löschen: Profil → Einstellungen.</div></div>
              <a href='https://www.fighterapp.de/datenschutz/' target='_blank' rel='noopener noreferrer' style={{display:'block',textAlign:'center',padding:'12px',borderRadius:12,background:'#345C85',color:'#fff',fontWeight:700,fontSize:13,textDecoration:'none',margin:'6px 0 14px'}}>Vollständige Datenschutzerklärung öffnen</a>
              <div style={{marginBottom:14}}><div style={{fontWeight:700,color:'var(--fx-text)',fontSize:13,marginBottom:5,borderLeft:'3px solid '+RED,paddingLeft:8}}>6. Kontakt</div><div style={{color:'var(--fx-muted)',fontSize:13,lineHeight:1.8}}>support@fighterapp.de</div></div>
              <div style={{color:'var(--fx-muted)',fontSize:10,textAlign:'center',marginTop:8}}>Stand: Dezember 2026</div>
            </div>
          </div>
        </div>
      )}
      {showAGB&&(
        <div style={{position:'fixed',inset:0,background:'var(--fx-bg)',zIndex:500,overflowY:'auto',padding:'calc(20px + env(safe-area-inset-top)) 16px 40px'}}>
          <div style={{maxWidth:480,margin:'0 auto'}}>
            <button onClick={()=>setShowAGB(false)} style={{background:'none',border:'none',color:'var(--fx-text)',fontSize:18,cursor:'pointer',marginBottom:16,fontFamily:'Inter,sans-serif',fontWeight:700,minHeight:44}}>{L('← Zurück','← Back','← Retour','← Volver')}</button>
            <div style={{background:'var(--fx-surface)',borderRadius:14,padding:'20px',border:'1px solid var(--fx-border)'}}>
              <div style={{fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:22,color:'var(--fx-text)',letterSpacing:2,marginBottom:4}}>AGB</div>
              <div style={{color:'var(--fx-muted)',fontSize:10,letterSpacing:2,marginBottom:20}}>Allgemeine Geschäftsbedingungen</div>
              <div style={{marginBottom:14}}><div style={{fontWeight:700,color:'var(--fx-text)',fontSize:13,marginBottom:5,borderLeft:'3px solid '+RED,paddingLeft:8}}>1. Leistungsumfang</div><div style={{color:'var(--fx-muted)',fontSize:13,lineHeight:1.8}}>Kampfsport-Profil, Matching, Chat, Gym-Suche und Ranglisten. Kein Anspruch auf dauerhaften Betrieb.</div></div>
              <div style={{marginBottom:14}}><div style={{fontWeight:700,color:'var(--fx-text)',fontSize:13,marginBottom:5,borderLeft:'3px solid '+RED,paddingLeft:8}}>2. Nutzung</div><div style={{color:'var(--fx-muted)',fontSize:13,lineHeight:1.8}}>Ab 18 Jahren. Beleidigungen oder illegale Inhalte führen zur Sperrung.</div></div>
              <div style={{marginBottom:14}}><div style={{fontWeight:700,color:'var(--fx-text)',fontSize:13,marginBottom:5,borderLeft:'3px solid '+RED,paddingLeft:8}}>3. Haftung</div><div style={{color:'var(--fx-muted)',fontSize:13,lineHeight:1.8}}>Keine Haftung für Schäden aus der Nutzung oder Treffen zwischen Nutzern.</div></div>
              <div style={{marginBottom:14}}><div style={{fontWeight:700,color:'var(--fx-text)',fontSize:13,marginBottom:5,borderLeft:'3px solid '+RED,paddingLeft:8}}>4. Kündigung</div><div style={{color:'var(--fx-muted)',fontSize:13,lineHeight:1.8}}>Account jederzeit löschbar: Profil → Einstellungen → Account löschen.</div></div>
              <div style={{marginBottom:14}}><div style={{fontWeight:700,color:'var(--fx-text)',fontSize:13,marginBottom:5,borderLeft:'3px solid '+RED,paddingLeft:8}}>5. Geltendes Recht</div><div style={{color:'var(--fx-muted)',fontSize:13,lineHeight:1.8}}>Deutsches Recht. Gerichtsstand: Aachen.</div></div>
              <div style={{color:'var(--fx-muted)',fontSize:10,textAlign:'center',marginTop:8}}>Stand: Mai 2026</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AuthScreen;
