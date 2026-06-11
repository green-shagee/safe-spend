// @ts-nocheck
import { useState, useEffect, useRef, useMemo } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from "recharts";

// ─── Palette ────────────────────────────────────────────────────────────────
const C = {
  bg:       "#0a0a12",
  surface:  "rgba(255,255,255,0.06)",
  glass:    "rgba(255,255,255,0.10)",
  border:   "rgba(255,255,255,0.14)",
  accent:   "#6C9EFF",
  green:    "#34D399",
  red:      "#F87171",
  amber:    "#FBBF24",
  purple:   "#A78BFA",
  pink:     "#F472B6",
  text:     "#F0F4FF",
  sub:      "rgba(240,244,255,0.55)",
};

const CATEGORIES = [
  { id:"food",     label:"Food & Drink",   icon:"🍜", color:"#F87171" },
  { id:"transport",label:"Transport",       icon:"🚇", color:"#FBBF24" },
  { id:"housing",  label:"Housing",         icon:"🏠", color:"#6C9EFF" },
  { id:"health",   label:"Health",          icon:"💊", color:"#34D399" },
  { id:"entertain",label:"Entertainment",   icon:"🎮", color:"#A78BFA" },
  { id:"shopping", label:"Shopping",        icon:"🛍️", color:"#F472B6" },
  { id:"education",label:"Education",       icon:"📚", color:"#38BDF8" },
  { id:"savings",  label:"Savings",         icon:"💰", color:"#4ADE80" },
  { id:"other",    label:"Other",           icon:"📌", color:"#94A3B8" },
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function fmt(n) {
  return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n);
}

// ─── Glass styles ────────────────────────────────────────────────────────────
const glass = {
  background: "rgba(255,255,255,0.07)",
  backdropFilter: "blur(24px) saturate(180%)",
  WebkitBackdropFilter: "blur(24px) saturate(180%)",
  border: "1px solid rgba(255,255,255,0.13)",
  borderRadius: 24,
};

const glassCard = {
  ...glass,
  padding: "20px",
  boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.12)",
};

// ─── Seed data ────────────────────────────────────────────────────────────────
const now = new Date();
const seedTxns = [
  { id:1, type:"expense", amount:420, category:"housing",   desc:"Monthly rent share",      date:"2025-06-01", tags:["recurring"] },
  { id:2, type:"income",  amount:800, category:"other",     desc:"Part-time job",            date:"2025-06-01", tags:["income"] },
  { id:3, type:"expense", amount:55,  category:"food",      desc:"Grocery run",              date:"2025-06-02", tags:[] },
  { id:4, type:"expense", amount:12,  category:"transport", desc:"Bus pass",                 date:"2025-06-03", tags:[] },
  { id:5, type:"expense", amount:30,  category:"entertain", desc:"Netflix & Spotify",        date:"2025-06-04", tags:["subscription"] },
  { id:6, type:"expense", amount:80,  category:"education", desc:"Textbooks",                date:"2025-06-05", tags:["study"] },
  { id:7, type:"income",  amount:200, category:"other",     desc:"Freelance tutoring",       date:"2025-06-07", tags:["income"] },
  { id:8, type:"expense", amount:45,  category:"food",      desc:"Campus cafeteria",         date:"2025-06-08", tags:[] },
  { id:9, type:"expense", amount:60,  category:"shopping",  desc:"New hoodie",               date:"2025-06-09", tags:[] },
  { id:10,type:"expense", amount:20,  category:"health",    desc:"Vitamins",                 date:"2025-06-10", tags:[] },
];

const seedBudgets = {
  food:400, transport:60, housing:500,
  health:100, entertain:80, shopping:150,
  education:200, savings:100, other:50,
};

// ─── Components ───────────────────────────────────────────────────────────────

function GlassButton({ children, onClick, variant="primary", small, style={} }) {
  const base = {
    border: "none", cursor:"pointer", fontFamily:"inherit",
    fontWeight:600, letterSpacing:"0.01em", transition:"all 0.18s ease",
    backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)",
    ...style,
  };
  const variants = {
    primary: { background:`linear-gradient(135deg, ${C.accent}cc, ${C.purple}aa)`, color:"#fff", padding: small?"8px 16px":"12px 24px", borderRadius:14, fontSize: small?13:15, boxShadow:`0 4px 20px ${C.accent}44` },
    ghost:   { background:"rgba(255,255,255,0.07)", color:C.text, padding: small?"8px 16px":"12px 24px", borderRadius:14, fontSize: small?13:15, border:"1px solid rgba(255,255,255,0.12)" },
    danger:  { background:`linear-gradient(135deg, ${C.red}bb, #c2410c99)`, color:"#fff", padding: small?"6px 12px":"10px 20px", borderRadius:12, fontSize: small?12:14 },
    green:   { background:`linear-gradient(135deg, ${C.green}cc, #059669aa)`, color:"#fff", padding: small?"8px 16px":"12px 24px", borderRadius:14, fontSize: small?13:15, boxShadow:`0 4px 20px ${C.green}44` },
  };
  return (
    <button style={{...base,...variants[variant]}} onClick={onClick}
      onMouseEnter={e=>e.currentTarget.style.transform="translateY(-1px) scale(1.02)"}
      onMouseLeave={e=>e.currentTarget.style.transform="translateY(0) scale(1)"}
    >{children}</button>
  );
}

function GlassInput({ label, value, onChange, type="text", placeholder, icon }) {
  return (
    <div style={{display:"flex",flexDirection:"column",gap:6}}>
      {label && <label style={{fontSize:12,fontWeight:600,color:C.sub,textTransform:"uppercase",letterSpacing:"0.08em"}}>{label}</label>}
      <div style={{position:"relative"}}>
        {icon && <span style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:16,pointerEvents:"none"}}>{icon}</span>}
        <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
          style={{
            width:"100%", boxSizing:"border-box",
            padding: icon?"12px 14px 12px 40px":"12px 14px",
            background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)",
            borderRadius:14, color:C.text, fontSize:15, fontFamily:"inherit",
            outline:"none", transition:"border-color 0.2s",
          }}
          onFocus={e=>e.target.style.borderColor=C.accent}
          onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.12)"}
        />
      </div>
    </div>
  );
}

function ProgressRing({ pct, size=64, color=C.accent }) {
  const r = (size-8)/2, circ = 2*Math.PI*r;
  const used = Math.min(pct/100, 1);
  const clr = pct>90 ? C.red : pct>70 ? C.amber : color;
  return (
    <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={6}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={clr} strokeWidth={6}
        strokeDasharray={circ} strokeDashoffset={circ*(1-used)} strokeLinecap="round"
        style={{transition:"stroke-dashoffset 0.6s cubic-bezier(.4,0,.2,1)"}}
      />
    </svg>
  );
}

function BudgetBar({ label, spent, budget, icon, color }) {
  const pct = budget > 0 ? (spent/budget)*100 : 0;
  const clr = pct>90 ? C.red : pct>70 ? C.amber : color;
  return (
    <div style={{display:"flex",gap:12,alignItems:"center",padding:"12px 0",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
      <div style={{fontSize:22,width:32,textAlign:"center"}}>{icon}</div>
      <div style={{flex:1}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
          <span style={{fontSize:13,fontWeight:600,color:C.text}}>{label}</span>
          <span style={{fontSize:12,color: pct>90 ? C.red : C.sub}}>{fmt(spent)} / {fmt(budget)}</span>
        </div>
        <div style={{height:6,background:"rgba(255,255,255,0.07)",borderRadius:99,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${Math.min(pct,100)}%`,background:`linear-gradient(90deg,${clr}bb,${clr})`,borderRadius:99,transition:"width 0.6s cubic-bezier(.4,0,.2,1)"}}/>
        </div>
      </div>
      <div style={{width:44,textAlign:"right",fontSize:12,fontWeight:700,color:clr}}>{Math.round(pct)}%</div>
    </div>
  );
}

// Custom tooltip for charts
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{...glass, padding:"10px 14px", fontSize:13, color:C.text}}>
      {label && <div style={{color:C.sub,marginBottom:4,fontWeight:600}}>{label}</div>}
      {payload.map((p,i)=>(
        <div key={i} style={{color:p.color||C.accent}}>
          {p.name}: <strong>{typeof p.value==="number"?fmt(p.value):p.value}</strong>
        </div>
      ))}
    </div>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function MoneyTracker() {
  const [tab, setTab] = useState("dashboard");
  const [txns, setTxns] = useState(seedTxns);
  const [budgets, setBudgets] = useState(seedBudgets);
  const [monthlyTarget, setMonthlyTarget] = useState(1000);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editBudget, setEditBudget] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const nextId = useRef(txns.length+1);

  // New transaction form
  const [form, setForm] = useState({ type:"expense", amount:"", category:"food", desc:"", date: new Date().toISOString().slice(0,10), tags:"" });

  // ── Computed ──
  const totalIncome  = useMemo(()=>txns.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0),[txns]);
  const totalExpense = useMemo(()=>txns.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0),[txns]);
  const balance      = totalIncome - totalExpense;
  const remaining    = monthlyTarget - totalExpense;
  const spentPct     = monthlyTarget > 0 ? (totalExpense/monthlyTarget)*100 : 0;

  const spendByCat = useMemo(()=>{
    const map = {};
    txns.filter(t=>t.type==="expense").forEach(t=>{
      map[t.category] = (map[t.category]||0) + t.amount;
    });
    return CATEGORIES.map(c=>({...c, value: map[c.id]||0})).filter(c=>c.value>0);
  },[txns]);

  // Mock 6-month trend
  const trendData = useMemo(()=>
    [1,2,3,4,5,6].map(i=>{
      const m = (now.getMonth()-6+i+12)%12;
      return {
        month: MONTHS[m],
        Income:  600 + Math.round(Math.random()*400),
        Expense: 400 + Math.round(Math.random()*350),
      };
    }).concat([{month:MONTHS[now.getMonth()], Income:totalIncome, Expense:totalExpense}]),
  [totalIncome, totalExpense]);

  // Weekly data (last 7 days mock)
  const weekData = useMemo(()=>{
    const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
    return days.map((d,i)=>({day:d, amount: 15+Math.round(Math.random()*80)}));
  },[]);

  const filteredTxns = useMemo(()=>
    txns.filter(t=>{
      const q = searchQ.toLowerCase();
      const matchQ = !q || t.desc.toLowerCase().includes(q) || t.category.includes(q);
      const matchCat = filterCat==="all" || t.category===filterCat;
      const matchType = filterType==="all" || t.type===filterType;
      return matchQ && matchCat && matchType;
    }).sort((a,b)=>new Date(b.date)-new Date(a.date)),
  [txns, searchQ, filterCat, filterType]);

  function addTransaction() {
    if (!form.amount || !form.desc) return;
    const t = {
      id: nextId.current++,
      type: form.type,
      amount: parseFloat(form.amount),
      category: form.category,
      desc: form.desc,
      date: form.date,
      tags: form.tags.split(",").map(s=>s.trim()).filter(Boolean),
    };
    setTxns(prev=>[...prev, t]);
    setForm({ type:"expense", amount:"", category:"food", desc:"", date: new Date().toISOString().slice(0,10), tags:"" });
    setShowAddModal(false);
  }

  function delTransaction(id) { setTxns(prev=>prev.filter(t=>t.id!==id)); }

  const catFor = id => CATEGORIES.find(c=>c.id===id)||CATEGORIES[CATEGORIES.length-1];

  // ── Tabs ──
  const tabs = [
    { id:"dashboard", label:"Dashboard", icon:"⬡" },
    { id:"transactions", label:"Transactions", icon:"⇌" },
    { id:"budgets", label:"Budgets", icon:"◎" },
    { id:"analytics", label:"Analytics", icon:"∿" },
  ];

  return (
    <div style={{ background: `radial-gradient(ellipse at 20% 10%, #1a1240 0%, ${C.bg} 60%), radial-gradient(ellipse at 80% 90%, #0d2040 0%, transparent 60%)`, minHeight:"100vh", fontFamily:"-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', sans-serif", color:C.text, padding:"0 0 100px 0", position:"relative", overflowX:"hidden" }}>

      {/* Ambient blobs */}
      <div style={{position:"fixed",top:-100,left:-80,width:400,height:400,background:`radial-gradient(circle, ${C.accent}18 0%, transparent 70%)`,pointerEvents:"none",zIndex:0}}/>
      <div style={{position:"fixed",bottom:-50,right:-60,width:350,height:350,background:`radial-gradient(circle, ${C.purple}15 0%, transparent 70%)`,pointerEvents:"none",zIndex:0}}/>

      {/* Header */}
      <div style={{...glass, borderRadius:"0 0 28px 28px", padding:"52px 24px 20px", position:"sticky", top:0, zIndex:50, borderTop:"none"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <div style={{fontSize:11,fontWeight:600,color:C.sub,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:2}}>Student Wallet</div>
            <div style={{fontSize:26,fontWeight:700,letterSpacing:"-0.02em"}}>
              {balance>=0 ? "+" : ""}{fmt(balance)}
              <span style={{fontSize:13,fontWeight:500,color:C.sub,marginLeft:8}}>balance</span>
            </div>
          </div>
          <GlassButton onClick={()=>setShowAddModal(true)} small>＋ Add</GlassButton>
        </div>

        {/* Budget bar */}
        <div style={{marginTop:16}}>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.sub,marginBottom:6}}>
            <span>Monthly budget: <strong style={{color:C.text}}>{fmt(monthlyTarget)}</strong></span>
            <span style={{color: remaining<0 ? C.red : remaining<monthlyTarget*0.2 ? C.amber : C.green, fontWeight:700}}>
              {remaining>=0 ? fmt(remaining)+" left" : fmt(Math.abs(remaining))+" over"}
            </span>
          </div>
          <div style={{height:8,background:"rgba(255,255,255,0.07)",borderRadius:99,overflow:"hidden"}}>
            <div style={{height:"100%",width:`${Math.min(spentPct,100)}%`,background: spentPct>100 ? `linear-gradient(90deg,${C.red}bb,${C.red})` : spentPct>80 ? `linear-gradient(90deg,${C.amber}bb,${C.amber})` : `linear-gradient(90deg,${C.accent},${C.green})`, borderRadius:99, transition:"width 0.6s ease"}}/>
          </div>
          <div style={{fontSize:11,color:C.sub,marginTop:4,textAlign:"right"}}>{Math.round(spentPct)}% of budget used</div>
        </div>
      </div>

      {/* Content */}
      <div style={{padding:"20px 16px 0", position:"relative", zIndex:1}}>

        {/* ── Dashboard ── */}
        {tab==="dashboard" && (
          <div style={{display:"flex",flexDirection:"column",gap:16}}>
            {/* KPI row */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
              {[
                {label:"Income",  val:totalIncome,  color:C.green,  icon:"↑"},
                {label:"Spent",   val:totalExpense, color:C.red,    icon:"↓"},
                {label:"Savings", val:Math.max(0,balance), color:C.accent, icon:"⬡"},
              ].map(k=>(
                <div key={k.label} style={{...glassCard,textAlign:"center",padding:"16px 8px"}}>
                  <div style={{fontSize:20,marginBottom:4}}>{k.icon}</div>
                  <div style={{fontSize:16,fontWeight:700,color:k.color}}>{fmt(k.val)}</div>
                  <div style={{fontSize:11,color:C.sub,marginTop:2}}>{k.label}</div>
                </div>
              ))}
            </div>

            {/* Budget target setter */}
            <div style={{...glassCard}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
                <span style={{fontWeight:700,fontSize:15}}>Monthly Target</span>
                <GlassButton onClick={()=>setEditBudget(!editBudget)} small variant="ghost">{editBudget?"Done":"Edit"}</GlassButton>
              </div>
              {editBudget ? (
                <GlassInput value={monthlyTarget} onChange={v=>setMonthlyTarget(parseFloat(v)||0)} type="number" icon="💵" placeholder="Set target..."/>
              ) : (
                <div style={{display:"flex",alignItems:"center",gap:20}}>
                  <ProgressRing pct={spentPct} size={72} color={C.accent}/>
                  <div>
                    <div style={{fontSize:22,fontWeight:700}}>{fmt(totalExpense)}</div>
                    <div style={{fontSize:13,color:C.sub}}>of {fmt(monthlyTarget)} target</div>
                    <div style={{fontSize:13,fontWeight:600,color: remaining>=0?C.green:C.red,marginTop:4}}>
                      {remaining>=0?`${fmt(remaining)} remaining`:`${fmt(Math.abs(remaining))} over budget`}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Pie */}
            {spendByCat.length > 0 && (
              <div style={glassCard}>
                <div style={{fontWeight:700,fontSize:15,marginBottom:12}}>Spending Breakdown</div>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={spendByCat} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                      {spendByCat.map((c,i)=><Cell key={i} fill={c.color} stroke="none"/>)}
                    </Pie>
                    <Tooltip content={<CustomTooltip/>}/>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{display:"flex",flexWrap:"wrap",gap:"6px 16px",marginTop:4}}>
                  {spendByCat.map(c=>(
                    <div key={c.id} style={{display:"flex",alignItems:"center",gap:6,fontSize:12}}>
                      <div style={{width:8,height:8,borderRadius:"50%",background:c.color}}/>
                      <span style={{color:C.sub}}>{c.icon} {c.label}</span>
                      <span style={{fontWeight:700}}>{fmt(c.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Trend */}
            <div style={glassCard}>
              <div style={{fontWeight:700,fontSize:15,marginBottom:12}}>6-Month Trend</div>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={trendData}>
                  <XAxis dataKey="month" tick={{fill:C.sub,fontSize:11}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:C.sub,fontSize:11}} axisLine={false} tickLine={false} width={50} tickFormatter={v=>`$${v}`}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  <Line type="monotone" dataKey="Income" stroke={C.green} strokeWidth={2.5} dot={false}/>
                  <Line type="monotone" dataKey="Expense" stroke={C.red} strokeWidth={2.5} dot={false}/>
                </LineChart>
              </ResponsiveContainer>
              <div style={{display:"flex",gap:16,marginTop:8}}>
                <span style={{fontSize:12,color:C.green,display:"flex",alignItems:"center",gap:4}}><span style={{display:"inline-block",width:16,height:3,background:C.green,borderRadius:9}}/>Income</span>
                <span style={{fontSize:12,color:C.red,display:"flex",alignItems:"center",gap:4}}><span style={{display:"inline-block",width:16,height:3,background:C.red,borderRadius:9}}/>Expense</span>
              </div>
            </div>

            {/* Recent txns */}
            <div style={glassCard}>
              <div style={{fontWeight:700,fontSize:15,marginBottom:12}}>Recent Transactions</div>
              {txns.slice(-5).reverse().map(t=>{
                const cat = catFor(t.category);
                return (
                  <div key={t.id} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
                    <div style={{width:40,height:40,borderRadius:14,background:`${cat.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>{cat.icon}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:14,fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{t.desc}</div>
                      <div style={{fontSize:12,color:C.sub}}>{cat.label} · {t.date}</div>
                    </div>
                    <div style={{fontSize:15,fontWeight:700,color: t.type==="income"?C.green:C.red,flexShrink:0}}>
                      {t.type==="income"?"+":"-"}{fmt(t.amount)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Transactions ── */}
        {tab==="transactions" && (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <GlassInput value={searchQ} onChange={setSearchQ} placeholder="Search transactions…" icon="🔍"/>
            <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:4}}>
              {["all","expense","income"].map(v=>(
                <button key={v} onClick={()=>setFilterType(v)} style={{flexShrink:0,padding:"6px 14px",borderRadius:99,border:"1px solid rgba(255,255,255,0.12)",background: filterType===v?C.accent:"rgba(255,255,255,0.06)",color: filterType===v?"#fff":C.sub,fontSize:13,fontWeight:600,cursor:"pointer",transition:"all 0.2s",fontFamily:"inherit"}}>
                  {v.charAt(0).toUpperCase()+v.slice(1)}
                </button>
              ))}
              <div style={{width:1,background:"rgba(255,255,255,0.1)",margin:"0 4px"}}/>
              {CATEGORIES.map(c=>(
                <button key={c.id} onClick={()=>setFilterCat(filterCat===c.id?"all":c.id)} style={{flexShrink:0,padding:"6px 14px",borderRadius:99,border:`1px solid ${filterCat===c.id?c.color:"rgba(255,255,255,0.12)"}`,background: filterCat===c.id?c.color+"33":"rgba(255,255,255,0.06)",color: filterCat===c.id?c.color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",transition:"all 0.2s",fontFamily:"inherit"}}>
                  {c.icon} {c.label}
                </button>
              ))}
            </div>

            <div style={glassCard}>
              {filteredTxns.length === 0 && (
                <div style={{textAlign:"center",color:C.sub,padding:"32px 0",fontSize:15}}>No transactions found.</div>
              )}
              {filteredTxns.map((t,i)=>{
                const cat = catFor(t.category);
                return (
                  <div key={t.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 0",borderBottom: i<filteredTxns.length-1?"1px solid rgba(255,255,255,0.05)":"none"}}>
                    <div style={{width:44,height:44,borderRadius:14,background:`${cat.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>{cat.icon}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:14,fontWeight:600}}>{t.desc}</div>
                      <div style={{fontSize:12,color:C.sub,marginTop:2}}>{cat.label} · {t.date}</div>
                      {t.tags.length>0 && (
                        <div style={{display:"flex",gap:4,marginTop:5,flexWrap:"wrap"}}>
                          {t.tags.map(tag=>(
                            <span key={tag} style={{fontSize:10,fontWeight:600,padding:"2px 8px",borderRadius:99,background:"rgba(255,255,255,0.08)",color:C.sub,textTransform:"uppercase",letterSpacing:"0.06em"}}>{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6,flexShrink:0}}>
                      <div style={{fontSize:15,fontWeight:700,color: t.type==="income"?C.green:C.red}}>
                        {t.type==="income"?"+":"-"}{fmt(t.amount)}
                      </div>
                      <button onClick={()=>delTransaction(t.id)} style={{background:"rgba(248,113,113,0.15)",border:"none",borderRadius:8,color:C.red,fontSize:11,padding:"3px 8px",cursor:"pointer",fontFamily:"inherit",fontWeight:600}}>✕</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Budgets ── */}
        {tab==="budgets" && (
          <div style={{display:"flex",flexDirection:"column",gap:16}}>
            <div style={glassCard}>
              <div style={{fontWeight:700,fontSize:15,marginBottom:4}}>Category Budgets</div>
              <div style={{fontSize:12,color:C.sub,marginBottom:16}}>Tap amounts to edit</div>
              {CATEGORIES.map(cat=>{
                const spent = txns.filter(t=>t.type==="expense"&&t.category===cat.id).reduce((s,t)=>s+t.amount,0);
                return (
                  <div key={cat.id}>
                    <BudgetBar label={cat.label} spent={spent} budget={budgets[cat.id]||0} icon={cat.icon} color={cat.color}/>
                    <div style={{padding:"8px 0 12px 44px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <span style={{fontSize:12,color:C.sub}}>Budget:</span>
                        <input type="number" value={budgets[cat.id]||""} onChange={e=>setBudgets(p=>({...p,[cat.id]:parseFloat(e.target.value)||0}))}
                          style={{width:90,padding:"5px 10px",background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.12)",borderRadius:10,color:C.text,fontSize:13,fontFamily:"inherit",outline:"none"}}
                        />
                        <span style={{fontSize:12,color:C.sub}}>remaining: <strong style={{color: (budgets[cat.id]||0)-spent >= 0 ? C.green : C.red}}>{fmt((budgets[cat.id]||0)-spent)}</strong></span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Analytics ── */}
        {tab==="analytics" && (
          <div style={{display:"flex",flexDirection:"column",gap:16}}>
            {/* Weekly bar */}
            <div style={glassCard}>
              <div style={{fontWeight:700,fontSize:15,marginBottom:12}}>This Week's Spending</div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={weekData} barSize={28}>
                  <XAxis dataKey="day" tick={{fill:C.sub,fontSize:12}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:C.sub,fontSize:11}} axisLine={false} tickLine={false} width={45} tickFormatter={v=>`$${v}`}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  <Bar dataKey="amount" name="Spent" radius={[8,8,0,0]}>
                    {weekData.map((d,i)=>(
                      <Cell key={i} fill={`url(#barGrad${i})`}/>
                    ))}
                    {weekData.map((d,i)=>(
                      <defs key={i}>
                        <linearGradient id={`barGrad${i}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={C.accent}/>
                          <stop offset="100%" stopColor={C.purple}/>
                        </linearGradient>
                      </defs>
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Top categories */}
            <div style={glassCard}>
              <div style={{fontWeight:700,fontSize:15,marginBottom:12}}>Top Categories</div>
              {[...spendByCat].sort((a,b)=>b.value-a.value).map(c=>(
                <div key={c.id} style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                  <div style={{width:36,height:36,borderRadius:12,background:`${c.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17}}>{c.icon}</div>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                      <span style={{fontSize:13,fontWeight:600}}>{c.label}</span>
                      <span style={{fontSize:13,fontWeight:700}}>{fmt(c.value)}</span>
                    </div>
                    <div style={{height:5,background:"rgba(255,255,255,0.07)",borderRadius:99,overflow:"hidden"}}>
                      <div style={{height:"100%",width:`${totalExpense>0?(c.value/totalExpense)*100:0}%`,background:c.color,borderRadius:99,transition:"width 0.6s ease"}}/>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Income vs Expense monthly */}
            <div style={glassCard}>
              <div style={{fontWeight:700,fontSize:15,marginBottom:12}}>Income vs. Expense</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={trendData} barGap={4}>
                  <XAxis dataKey="month" tick={{fill:C.sub,fontSize:11}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:C.sub,fontSize:11}} axisLine={false} tickLine={false} width={50} tickFormatter={v=>`$${v}`}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  <Bar dataKey="Income" fill={C.green} radius={[6,6,0,0]} barSize={14}/>
                  <Bar dataKey="Expense" fill={C.red} radius={[6,6,0,0]} barSize={14}/>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Stats */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {[
                { label:"Avg Daily Spend",   val: fmt(totalExpense/30),            icon:"📅", color:C.accent },
                { label:"Largest Expense",   val: fmt(Math.max(...txns.filter(t=>t.type==="expense").map(t=>t.amount),0)), icon:"💸", color:C.red },
                { label:"Total Txns",        val: txns.length,                     icon:"🔁", color:C.purple },
                { label:"Saving Rate",       val: `${totalIncome>0?Math.round(((totalIncome-totalExpense)/totalIncome)*100):0}%`, icon:"🎯", color:C.green },
              ].map(s=>(
                <div key={s.label} style={{...glassCard,textAlign:"center",padding:"16px 12px"}}>
                  <div style={{fontSize:22,marginBottom:6}}>{s.icon}</div>
                  <div style={{fontSize:18,fontWeight:700,color:s.color}}>{s.val}</div>
                  <div style={{fontSize:11,color:C.sub,marginTop:3}}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Bottom Nav ── */}
      <div style={{...glass,position:"fixed",bottom:0,left:0,right:0,padding:"10px 16px 24px",borderRadius:"24px 24px 0 0",zIndex:50,borderBottom:"none",display:"flex",justifyContent:"space-around"}}>
        {tabs.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,background:"none",border:"none",cursor:"pointer",color: tab===t.id?C.accent:C.sub,fontFamily:"inherit",transition:"color 0.2s",padding:"4px 12px"}}>
            <span style={{fontSize:22,filter: tab===t.id?`drop-shadow(0 0 8px ${C.accent})`:"none",transition:"filter 0.3s"}}>{t.icon}</span>
            <span style={{fontSize:10,fontWeight:600,letterSpacing:"0.04em"}}>{t.label}</span>
          </button>
        ))}
      </div>

      {/* ── Add Transaction Modal ── */}
      {showAddModal && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",backdropFilter:"blur(12px)",zIndex:100,display:"flex",alignItems:"flex-end",padding:"0 0 0 0"}} onClick={e=>{ if(e.target===e.currentTarget) setShowAddModal(false); }}>
          <div style={{...glass, width:"100%", borderRadius:"28px 28px 0 0", padding:"24px 20px 40px", border:"1px solid rgba(255,255,255,0.15)", borderBottom:"none", boxShadow:"0 -8px 40px rgba(0,0,0,0.5)"}}>
            <div style={{width:36,height:4,background:"rgba(255,255,255,0.2)",borderRadius:99,margin:"0 auto 20px"}}/>
            <div style={{fontSize:18,fontWeight:700,marginBottom:20}}>New Transaction</div>
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              {/* Type toggle */}
              <div style={{display:"flex",gap:8}}>
                {["expense","income"].map(v=>(
                  <button key={v} onClick={()=>setForm(p=>({...p,type:v}))} style={{flex:1,padding:"10px",borderRadius:14,border:"none",fontFamily:"inherit",fontWeight:700,fontSize:14,cursor:"pointer",transition:"all 0.2s",background: form.type===v?(v==="expense"?`linear-gradient(135deg,${C.red}cc,#c2410c99)`:`linear-gradient(135deg,${C.green}cc,#059669aa)`):"rgba(255,255,255,0.07)",color: form.type===v?"#fff":C.sub}}>
                    {v==="expense"?"↓ Expense":"↑ Income"}
                  </button>
                ))}
              </div>
              <GlassInput label="Amount" value={form.amount} onChange={v=>setForm(p=>({...p,amount:v}))} type="number" placeholder="0.00" icon="💵"/>
              <div style={{display:"flex",flexDirection:"column",gap:6}}>
                <label style={{fontSize:12,fontWeight:600,color:C.sub,textTransform:"uppercase",letterSpacing:"0.08em"}}>Category</label>
                <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:4}}>
                  {CATEGORIES.map(c=>(
                    <button key={c.id} onClick={()=>setForm(p=>({...p,category:c.id}))} style={{flexShrink:0,padding:"8px 12px",borderRadius:14,border:`1px solid ${form.category===c.id?c.color:"rgba(255,255,255,0.1)"}`,background: form.category===c.id?c.color+"33":"rgba(255,255,255,0.05)",color: form.category===c.id?c.color:C.sub,fontSize:13,fontWeight:600,cursor:"pointer",transition:"all 0.2s",fontFamily:"inherit"}}>
                      {c.icon} {c.label}
                    </button>
                  ))}
                </div>
              </div>
              <GlassInput label="Description" value={form.desc} onChange={v=>setForm(p=>({...p,desc:v}))} placeholder="What was this for?" icon="📝"/>
              <GlassInput label="Date" value={form.date} onChange={v=>setForm(p=>({...p,date:v}))} type="date" icon="📅"/>
              <GlassInput label="Tags (comma separated)" value={form.tags} onChange={v=>setForm(p=>({...p,tags:v}))} placeholder="e.g. recurring, study, fun" icon="🏷️"/>
              <div style={{display:"flex",gap:10,marginTop:4}}>
                <GlassButton onClick={()=>setShowAddModal(false)} variant="ghost" style={{flex:1}}>Cancel</GlassButton>
                <GlassButton onClick={addTransaction} variant={form.type==="income"?"green":"primary"} style={{flex:1}}>Add {form.type==="income"?"Income":"Expense"}</GlassButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
