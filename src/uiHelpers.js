// Kleine, wiederverwendbare UI-Bausteine: Beschriftung (Lbl), Eingabefeld
// (Inp), Kennzeichen (Tag) und Aktionsknopf (Btn).
//
// Bewusst als eigene Datei ausgelagert, weil sie von mehreren Ansichten
// gebraucht werden - App.js UND AuthScreen nutzen z.B. beide Inp.
//
// HINWEIS: Der Code ist unveraendert aus App.js hierher verschoben.

import { useState } from 'react';
import { RED } from './constants';

function Lbl({children}){return <div style={{color:'var(--fx-muted)',fontSize:11,fontWeight:600,letterSpacing:1.5,textTransform:'uppercase'}}>{children}</div>;}
function Inp({placeholder,value,onChange,type='text',onKeyDown,autoComplete,name}){
  return(<input type={type} placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)} onKeyDown={onKeyDown}
    autoComplete={autoComplete} name={name||autoComplete}
    style={{width:'100%',background:'var(--fx-surface)',border:'1px solid var(--fx-border)',borderRadius:10,padding:'13px 14px',minHeight:46,color:'var(--fx-text)',fontSize:16,fontFamily:'Inter,sans-serif',transition:'border-color 0.2s',outline:'none'}}
    onFocus={e=>e.target.style.borderColor=RED} onBlur={e=>e.target.style.borderColor='var(--fx-border)'}/>);
}
function Tag({text,accent}){return <div style={{padding:'2px 7px',borderRadius:3,background:accent?accent+'12':'#E8EDF2',color:accent||'#647184',fontSize:10,fontWeight:600,border:accent?'1px solid '+accent+'22':'none'}}>{text}</div>;}
function Btn({onClick,color,icon,size,primary,label}){
  const [h,setH]=useState(false);
  return(<button onClick={onClick} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
    style={{width:size,height:size,borderRadius:primary?11:'50%',background:primary?`linear-gradient(135deg,${color}cc,${color})`:color+'12',border:primary?'none':'2px solid '+color+'33',fontSize:primary?21:18,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:1,transform:h?'scale(1.1)':'scale(1)',transition:'all 0.2s',boxShadow:primary?`0 5px 16px ${color}44`:'none'}}>
    {icon}{primary&&<div style={{color:'#fff',fontFamily:'Barlow Condensed,sans-serif',fontWeight:700,fontSize:9,letterSpacing:2}}>{label}</div>}
  </button>);
}

export { Lbl, Inp, Tag, Btn };
