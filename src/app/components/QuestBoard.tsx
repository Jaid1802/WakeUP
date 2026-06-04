import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../../../utils/supabase/info';
import { CheckCircle2, Circle, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import type { QuestDTO } from '../data/schema';

const TABS = [
  { key:'daily',  label:'Daily Quests',  emoji:'⚔️', sub:'Complete before midnight',     accent:'#00d4ff', glow:'rgba(0,212,255,0.25)' },
  { key:'weekly', label:'Weekly Quests', emoji:'✨', sub:'Resets every Monday',           accent:'#a855f7', glow:'rgba(168,85,247,0.25)' },
  { key:'boss',   label:'Boss Raids',    emoji:'💀', sub:'High Risk · High Reward',       accent:'#ef4444', glow:'rgba(239,68,68,0.25)' },
] as const;
type QuestTab = typeof TABS[number]['key'];
const QI = ['⚔️','💪','🏃'];

export function QuestBoard({ onQuestComplete }: { onQuestComplete?: () => void }) {
  const { accessToken } = useAuth();
  const [quests, setQuests] = useState<QuestDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState<number|null>(null);
  const [justDone, setJustDone] = useState<number|null>(null);
  const [popup, setPopup] = useState<{xp:number;name:string;all:boolean}|null>(null);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<'idle'|'exit'|'enter'>('idle');
  const [dir, setDir] = useState<'left'|'right'>('left');
  const touchX = useRef<number|null>(null);

  const t = TABS[idx];

  const go = (to: number, d: 'left'|'right') => {
    if (to < 0 || to >= TABS.length || phase !== 'idle') return;
    setDir(d); setPhase('exit');
    setTimeout(() => { setIdx(to); setPhase('enter'); }, 300);
    setTimeout(() => setPhase('idle'), 600);
  };

  const onTS = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const onTE = (e: React.TouchEvent) => {
    if (!touchX.current) return;
    const d = touchX.current - e.changedTouches[0].clientX;
    if (Math.abs(d) > 50) d > 0 ? go(idx+1,'left') : go(idx-1,'right');
    touchX.current = null;
  };

  const fetchQ = async (r=0) => {
    try {
      if (!accessToken) throw 0;
      const res = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/quests`,{headers:{Authorization:`Bearer ${accessToken}`}});
      const d = await res.json();
      if (!Array.isArray(d)||!d.length) throw 0;
      setQuests(d);
    } catch {
      if (r<1){setTimeout(()=>fetchQ(1),1e3);return;}
      if (!quests.length) setQuests([
        {id:1,name:'Complete 1 Strength Workout',description:'Any strength training',target:1,progress:0,type:'strength',reward:300,completed:false},
        {id:2,name:'Complete 3 Sets of Push-Ups',description:'Bodyweight training',target:1,progress:0,type:'pushups',reward:350,completed:false},
        {id:3,name:'Run 2 km',description:'Cardio training',target:1,progress:0,type:'running',reward:250,completed:false},
      ]);
    } finally{setLoading(false);}
  };
  useEffect(()=>{fetchQ();const i=setInterval(fetchQ,15e3);return()=>clearInterval(i);},[accessToken]);

  const claim = async (qid:number) => {
    setClaiming(qid);
    try {
      const res = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fa0e873c/quests/${qid}/claim`,{method:'POST',headers:{Authorization:`Bearer ${accessToken}`}});
      const d = await res.json();
      if (!res.ok){toast.error(d.error||'Failed');return;}
      const u = quests.map(q=>q.id===qid?{...q,completed:true,progress:q.target}:q);
      setQuests(u);
      const xp=quests.find(q=>q.id===qid)?.reward||0, nm=quests.find(q=>q.id===qid)?.name||'Quest', all=u.every(q=>q.completed);
      setJustDone(qid);setTimeout(()=>setJustDone(null),900);
      setTimeout(()=>{confetti({particleCount:all?220:110,spread:all?110:75,origin:{y:.5}});setPopup({xp,name:nm,all});setTimeout(()=>setPopup(null),3800);},320);
      onQuestComplete?.();
    } catch{toast.error('Failed');}
    setClaiming(null);
  };

  if (loading) return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:260,flexDirection:'column',gap:16}}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes holoShimmer{0%{background-position:200% center}100%{background-position:-200% center}}`}</style>
      <div style={{width:40,height:40,borderRadius:'50%',border:'2px solid #00d4ff',borderTopColor:'transparent',animation:'spin .8s linear infinite'}}/>
      <p style={{fontFamily:'monospace',fontSize:11,letterSpacing:'.3em',color:'rgba(0,212,255,.6)',textTransform:'uppercase'}}>LOADING QUESTS...</p>
    </div>
  );

  const done = quests.filter(q=>q.completed).length;
  const totalXP = quests.reduce((s,q)=>s+q.reward,0);

  // Phase-based card animation
  const cardStyle: React.CSSProperties =
    phase === 'exit' ? { opacity:0, transform: dir==='left'?'translateX(-60px) rotateY(8deg) scale(.93)':'translateX(60px) rotateY(-8deg) scale(.93)', transition:'all .3s cubic-bezier(.55,.06,.68,.19)', pointerEvents:'none' }
    : phase === 'enter' ? { opacity:0, transform: dir==='left'?'translateX(60px) rotateY(-8deg) scale(.93)':'translateX(-60px) rotateY(8deg) scale(.93)', transition:'none' }
    : { opacity:1, transform:'translateX(0) rotateY(0) scale(1)', transition:'all .35s cubic-bezier(.25,.46,.45,.94)' };

  return (
    <div onTouchStart={onTS} onTouchEnd={onTE} style={{display:'flex',flexDirection:'column',position:'relative',perspective:'1200px'}}>
      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes holoShimmer{0%{background-position:200% center}100%{background-position:-200% center}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        @keyframes tickPop{0%{opacity:0;transform:scale(.2) rotate(-40deg)}55%{transform:scale(1.35) rotate(8deg)}80%{transform:scale(.95) rotate(-2deg)}100%{opacity:1;transform:scale(1) rotate(0)}}
        @keyframes flashG{0%,100%{box-shadow:none}40%{box-shadow:0 0 0 2px #22c55e,0 0 28px rgba(34,197,94,.45)}}
        @keyframes popIn{0%{opacity:0;transform:scale(.7) translateY(24px)}60%{opacity:1;transform:scale(1.03) translateY(-4px)}100%{opacity:1;transform:scale(1) translateY(0)}}
        @keyframes fadeSl{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes borderGlow{0%,100%{border-color:rgba(0,212,255,.25)}50%{border-color:rgba(0,212,255,.55)}}
        @keyframes arrowPulse{0%,100%{transform:translateY(-50%) scale(1)}50%{transform:translateY(-50%) scale(1.08)}}
      `}</style>

      {/* ══ POPUP ══ */}
      {popup&&(
        <div onClick={()=>setPopup(null)} style={{position:'fixed',inset:0,zIndex:99999,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(0,0,0,.6)',backdropFilter:'blur(8px)',cursor:'pointer'}}>
          <div style={{animation:'popIn .45s cubic-bezier(.34,1.56,.64,1) forwards',background:popup.all?'linear-gradient(145deg,rgba(26,8,64,.97),rgba(59,15,122,.97))':'linear-gradient(145deg,rgba(4,15,36,.97),rgba(12,33,84,.97))',border:popup.all?'1px solid rgba(168,85,247,.7)':'1px solid rgba(0,212,255,.5)',borderRadius:20,padding:'48px 52px',textAlign:'center',maxWidth:380,width:'92%',boxShadow:popup.all?'0 0 80px rgba(168,85,247,.3),0 0 0 1px rgba(168,85,247,.15)':'0 0 60px rgba(0,212,255,.25),0 0 0 1px rgba(0,212,255,.1)',backdropFilter:'blur(20px)'}}>
            <div style={{fontSize:56,marginBottom:16}}>{popup.all?'🏆':'⚡'}</div>
            <p style={{fontSize:10,fontFamily:'monospace',letterSpacing:'.35em',color:popup.all?'rgba(216,180,254,.7)':'rgba(0,212,255,.7)',marginBottom:6,textTransform:'uppercase'}}>[SYSTEM]</p>
            <h2 style={{fontSize:24,fontWeight:900,color:'white',marginBottom:4}}>{popup.all?'Daily Quests Cleared':'Quest Complete'}</h2>
            {!popup.all&&<p style={{fontSize:12,color:'rgba(147,197,253,.65)',marginBottom:16}}>{popup.name}</p>}
            <div style={{fontSize:46,fontWeight:900,background:popup.all?'linear-gradient(90deg,#a855f7,#ec4899)':'linear-gradient(90deg,#00d4ff,#3b82f6)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',margin:'14px 0'}}>+{popup.all?popup.xp+1000:popup.xp} XP</div>
            {popup.all&&<div style={{fontSize:11,color:'rgba(216,180,254,.6)',marginBottom:14,lineHeight:2}}><div>+Streak Progress</div><div>+Achievement Unlocked</div></div>}
            <div style={{width:36,height:1,background:popup.all?'rgba(168,85,247,.5)':'rgba(0,212,255,.4)',margin:'10px auto 12px'}}/>
            <p style={{fontSize:11,color:'rgba(156,163,175,.7)',fontStyle:'italic'}}>{popup.all?'Outstanding, Hunter.':'Keep pushing, Hunter.'}</p>
          </div>
        </div>
      )}

      {/* ══ CAROUSEL ══ */}
      <div style={{display:'flex',alignItems:'center',gap:12,position:'relative'}}>

        {/* ← ARROW — floating holographic circle */}
        <button onClick={()=>go(idx-1,'right')} disabled={idx===0} style={{
          width:48,height:48,borderRadius:'50%',flexShrink:0,
          background: idx===0 ? 'rgba(255,255,255,.02)' : 'linear-gradient(135deg, rgba(0,212,255,.08), rgba(0,212,255,.02))',
          border: idx===0 ? '1px solid rgba(255,255,255,.04)' : `1px solid rgba(0,212,255,.25)`,
          color: idx===0 ? 'rgba(255,255,255,.1)' : t.accent,
          display:'flex',alignItems:'center',justifyContent:'center',
          cursor:idx===0?'not-allowed':'pointer',transition:'all .3s',
          backdropFilter:'blur(8px)',
          boxShadow: idx===0 ? 'none' : `0 0 20px ${t.glow}, 0 4px 16px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.1)`,
          animation: idx===0 ? 'none' : 'float 3s ease-in-out infinite',
        }}>
          <ChevronLeft size={22}/>
        </button>

        {/* THE CARD */}
        <div style={{flex:1,minWidth:0,transformStyle:'preserve-3d',...cardStyle}}>
          {/* ── HOLOGRAPHIC CARD ── */}
          <div style={{
            position:'relative',overflow:'hidden',
            borderRadius:18,
            background:'linear-gradient(160deg, rgba(8,16,36,.92) 0%, rgba(12,24,52,.88) 50%, rgba(8,16,36,.92) 100%)',
            border:`1.5px solid ${t.accent}40`,
            boxShadow:`
              0 0 0 1px ${t.accent}15,
              0 0 40px ${t.glow},
              0 8px 32px rgba(0,0,0,.5),
              inset 0 1px 0 rgba(255,255,255,.08)
            `,
            backdropFilter:'blur(16px)',
            animation:'float 4s ease-in-out infinite',
          }}>
            {/* Holographic shimmer overlay */}
            <div style={{
              position:'absolute',inset:0,pointerEvents:'none',
              background:`linear-gradient(105deg, transparent 30%, ${t.accent}08 38%, ${t.accent}15 42%, ${t.accent}08 46%, transparent 54%)`,
              backgroundSize:'300% 100%',
              animation:'holoShimmer 6s ease-in-out infinite',
              borderRadius:18,
            }}/>

            {/* Top edge glow line */}
            <div style={{
              position:'absolute',top:0,left:'10%',right:'10%',height:1,
              background:`linear-gradient(90deg, transparent, ${t.accent}80, transparent)`,
              pointerEvents:'none',
            }}/>

            {/* ─── HEADER ─── */}
            <div style={{position:'relative',zIndex:2,padding:'20px 24px 16px',borderBottom:`1px solid ${t.accent}15`}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                <span style={{fontSize:11,fontFamily:'monospace',color:'rgba(160,180,200,.3)',letterSpacing:'.12em'}}>
                  {idx+1} / {TABS.length}
                </span>

                <div style={{textAlign:'center',flex:1}}>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,marginBottom:4}}>
                    <span style={{fontSize:24,filter:`drop-shadow(0 0 8px ${t.glow})`}}>{t.emoji}</span>
                    <h2 style={{
                      fontSize:20,fontWeight:900,letterSpacing:'.14em',
                      color:'white',textTransform:'uppercase',fontFamily:'monospace',margin:0,
                      textShadow:`0 0 24px ${t.glow}, 0 0 60px ${t.glow}`,
                    }}>{t.label}</h2>
                  </div>
                  <p style={{fontSize:10,color:`${t.accent}60`,fontFamily:'monospace',letterSpacing:'.12em',margin:0}}>
                    {t.sub}
                  </p>
                </div>

                {/* Dots */}
                <div style={{display:'flex',gap:5}}>
                  {TABS.map((_,i)=>(
                    <button key={i} onClick={()=>go(i,i>idx?'left':'right')} style={{
                      height:6,borderRadius:3,border:'none',padding:0,cursor:'pointer',
                      width:i===idx?22:6,
                      background:i===idx?t.accent:'rgba(255,255,255,.1)',
                      transition:'all .4s cubic-bezier(.4,0,.2,1)',
                      boxShadow:i===idx?`0 0 10px ${t.accent}`:'none',
                    }}/>
                  ))}
                </div>
              </div>
            </div>

            {/* ─── BODY ─── */}
            <div style={{position:'relative',zIndex:2,padding:'16px 20px 22px'}}>

              {/* DAILY */}
              {t.key==='daily'&&(
                <div style={{display:'flex',flexDirection:'column',gap:12}}>
                  {/* Progress */}
                  <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:2}}>
                    <div style={{flex:1,height:4,borderRadius:2,background:'rgba(255,255,255,.04)',overflow:'hidden'}}>
                      <div style={{
                        height:'100%',borderRadius:2,transition:'width 1s cubic-bezier(.4,0,.2,1)',
                        width:`${quests.length?(done/quests.length)*100:0}%`,
                        background:done===quests.length?'linear-gradient(90deg,#22c55e,#16a34a)':`linear-gradient(90deg,${t.accent},#3b82f6)`,
                        boxShadow:done===quests.length?'0 0 10px rgba(34,197,94,.5)':`0 0 10px ${t.accent}50`,
                      }}/>
                    </div>
                    <span style={{fontSize:12,fontFamily:'monospace',fontWeight:800,color:done===quests.length?'#22c55e':t.accent,flexShrink:0}}>
                      {done}/{quests.length}
                    </span>
                  </div>

                  {/* Quest rows */}
                  {quests.map((q,i)=>{
                    const busy = claiming===q.id;
                    const jd = justDone===q.id;
                    return (
                      <div key={q.id} onClick={()=>!q.completed&&!busy&&claim(q.id)} style={{
                        position:'relative',overflow:'hidden',
                        background: q.completed
                          ? 'linear-gradient(135deg, rgba(10,30,16,.65), rgba(16,42,22,.5))'
                          : 'linear-gradient(135deg, rgba(10,18,38,.7), rgba(14,26,52,.6))',
                        border: q.completed
                          ? '1px solid rgba(34,197,94,.25)'
                          : `1px solid ${jd ? 'rgba(34,197,94,.8)' : 'rgba(255,255,255,.06)'}`,
                        borderRadius:14,padding:'15px 16px',
                        cursor:q.completed?'default':'pointer',
                        transition:'all .3s cubic-bezier(.4,0,.2,1)',
                        animation:jd?'flashG .7s ease':`fadeSl .35s ${i*.08}s ease both`,
                        boxShadow: jd
                          ? '0 0 0 2px #22c55e, 0 0 28px rgba(34,197,94,.4)'
                          : '0 2px 8px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.04)',
                        backdropFilter:'blur(8px)',
                      }}>
                        {/* Side accent */}
                        <div style={{position:'absolute',left:0,top:0,bottom:0,width:3,borderRadius:'14px 0 0 14px',background:q.completed?'#22c55e':t.accent,opacity:q.completed?.65:.3,transition:'all .3s'}}/>

                        {/* Holographic micro-shimmer on hover */}
                        <div style={{position:'absolute',inset:0,borderRadius:14,pointerEvents:'none',
                          background:`linear-gradient(105deg, transparent 40%, ${t.accent}06 48%, ${t.accent}10 50%, ${t.accent}06 52%, transparent 60%)`,
                          backgroundSize:'250% 100%',animation:'holoShimmer 4s ease-in-out infinite',
                        }}/>

                        <div style={{position:'relative',zIndex:1,display:'flex',alignItems:'center',gap:13,paddingLeft:8}}>
                          {/* Tick */}
                          <div style={{flexShrink:0,transition:'transform .4s cubic-bezier(.34,1.56,.64,1)',transform:jd?'scale(1.5)':q.completed?'scale(1.1)':'scale(1)'}}>
                            {q.completed?(
                              <CheckCircle2 size={28} style={{color:'#22c55e',filter:jd?'drop-shadow(0 0 14px rgba(34,197,94,1))':'drop-shadow(0 0 5px rgba(34,197,94,.5))',animation:jd?'tickPop .45s cubic-bezier(.34,1.56,.64,1) forwards':'none'}}/>
                            ):busy?(
                              <div style={{width:28,height:28,borderRadius:'50%',border:`2px solid ${t.accent}`,borderTopColor:'transparent',animation:'spin .8s linear infinite'}}/>
                            ):(
                              <Circle size={28} style={{color:'rgba(255,255,255,.1)'}}/>
                            )}
                          </div>

                          {/* Info */}
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{display:'flex',alignItems:'center',gap:7,marginBottom:3}}>
                              <span style={{fontSize:16}}>{QI[i]||'⚡'}</span>
                              <p style={{fontSize:14,fontWeight:700,margin:0,fontFamily:'monospace',letterSpacing:'.03em',
                                color:q.completed?'rgba(34,197,94,.55)':'rgba(225,240,255,.95)',
                                textDecoration:q.completed?'line-through':'none',transition:'all .3s',
                                whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',
                              }}>{q.name}</p>
                            </div>
                            <p style={{fontSize:11,color:q.completed?'rgba(255,255,255,.18)':'rgba(140,165,200,.45)',margin:0,fontFamily:'monospace'}}>
                              {q.completed?'Completed ✓':!busy?'Tap to complete':'Claiming…'}
                            </p>
                          </div>

                          {/* XP */}
                          <div style={{
                            flexShrink:0,borderRadius:10,padding:'6px 14px',textAlign:'center',
                            background:q.completed?'rgba(34,197,94,.06)':'rgba(0,212,255,.06)',
                            border:q.completed?'1px solid rgba(34,197,94,.22)':`1px solid ${t.accent}25`,
                            backdropFilter:'blur(4px)',
                          }}>
                            <p style={{fontSize:15,fontWeight:900,margin:0,fontFamily:'monospace',color:q.completed?'#4ade80':t.accent,textShadow:`0 0 12px ${q.completed?'rgba(74,222,128,.4)':`${t.accent}40`}`}}>+{q.reward}</p>
                            <p style={{fontSize:8,color:'rgba(255,255,255,.25)',margin:0,fontFamily:'monospace',letterSpacing:'.1em'}}>XP</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Bonus */}
                  <div style={{
                    display:'flex',alignItems:'center',gap:11,borderRadius:12,padding:'12px 16px',
                    background:'linear-gradient(135deg, rgba(30,10,60,.4), rgba(50,15,90,.3))',
                    border:'1px solid rgba(168,85,247,.2)',
                    boxShadow:'0 0 20px rgba(168,85,247,.08), inset 0 1px 0 rgba(255,255,255,.04)',
                    backdropFilter:'blur(6px)',
                  }}>
                    <span style={{fontSize:20,flexShrink:0,filter:'drop-shadow(0 0 6px rgba(168,85,247,.5))'}}>🏆</span>
                    <div>
                      <p style={{fontSize:12,fontWeight:800,color:'#c084fc',margin:'0 0 2px',fontFamily:'monospace',letterSpacing:'.05em'}}>
                        CLEAR ALL → <span style={{color:'#d8b4fe'}}>+1000 BONUS XP</span>
                      </p>
                      <p style={{fontSize:9,color:'rgba(196,132,252,.4)',margin:0,fontFamily:'monospace'}}>+ Streak · Achievement Progress</p>
                    </div>
                  </div>
                </div>
              )}

              {/* WEEKLY */}
              {t.key==='weekly'&&(
                <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:18,padding:'60px 20px'}}>
                  <div style={{fontSize:60,opacity:.25,filter:'drop-shadow(0 0 20px rgba(168,85,247,.3))'}}>🔒</div>
                  <p style={{fontSize:14,fontWeight:900,color:'rgba(168,85,247,.35)',fontFamily:'monospace',letterSpacing:'.2em',textTransform:'uppercase',margin:0}}>LOCKED</p>
                  <p style={{fontSize:11,color:'rgba(150,150,180,.3)',fontFamily:'monospace',textAlign:'center'}}>[SYSTEM: Unlock at Level 5]</p>
                </div>
              )}

              {/* BOSS */}
              {t.key==='boss'&&(
                <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:18,padding:'60px 20px'}}>
                  <div style={{fontSize:60,opacity:.22,filter:'drop-shadow(0 0 20px rgba(239,68,68,.3))'}}>💀</div>
                  <p style={{fontSize:14,fontWeight:900,color:'rgba(239,68,68,.3)',fontFamily:'monospace',letterSpacing:'.2em',textTransform:'uppercase',margin:0}}>DANGER ZONE</p>
                  <p style={{fontSize:11,color:'rgba(239,68,68,.22)',fontFamily:'monospace',textAlign:'center'}}>[WARNING: Stats too low for Boss raids]</p>
                </div>
              )}
            </div>

            {/* Bottom edge glow */}
            <div style={{position:'absolute',bottom:0,left:'15%',right:'15%',height:1,background:`linear-gradient(90deg, transparent, ${t.accent}50, transparent)`,pointerEvents:'none'}}/>
          </div>
        </div>

        {/* → ARROW */}
        <button onClick={()=>go(idx+1,'left')} disabled={idx===TABS.length-1} style={{
          width:48,height:48,borderRadius:'50%',flexShrink:0,
          background: idx===TABS.length-1 ? 'rgba(255,255,255,.02)' : 'linear-gradient(135deg, rgba(0,212,255,.08), rgba(0,212,255,.02))',
          border: idx===TABS.length-1 ? '1px solid rgba(255,255,255,.04)' : `1px solid rgba(0,212,255,.25)`,
          color: idx===TABS.length-1 ? 'rgba(255,255,255,.1)' : t.accent,
          display:'flex',alignItems:'center',justifyContent:'center',
          cursor:idx===TABS.length-1?'not-allowed':'pointer',transition:'all .3s',
          backdropFilter:'blur(8px)',
          boxShadow: idx===TABS.length-1 ? 'none' : `0 0 20px ${t.glow}, 0 4px 16px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.1)`,
          animation: idx===TABS.length-1 ? 'none' : 'float 3s ease-in-out infinite .5s',
        }}>
          <ChevronRight size={22}/>
        </button>
      </div>
    </div>
  );
}
