import { useState, useMemo } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

const CATEGORIES = {
  receita: ["Salário", "Freelance", "Investimentos", "Outros"],
  despesa: ["Moradia", "Alimentação", "Transporte", "Saúde", "Lazer", "Educação", "Vestuário", "Outros"],
};
const COLORS = ["#6366f1","#22c55e","#f59e0b","#ef4444","#3b82f6","#ec4899","#14b8a6","#a855f7"];
function fmt(v) { return new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(v||0); }

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [transactions, setTransactions] = useState([
    {id:1,type:"receita",category:"Salário",desc:"Salário mensal",value:4000,date:"2026-02-05"},
    {id:2,type:"despesa",category:"Moradia",desc:"Aluguel",value:1200,date:"2026-02-10"},
    {id:3,type:"despesa",category:"Alimentação",desc:"Supermercado",value:450,date:"2026-02-12"},
    {id:4,type:"despesa",category:"Transporte",desc:"Combustível",value:250,date:"2026-02-15"},
    {id:5,type:"receita",category:"Freelance",desc:"Projeto web",value:800,date:"2026-02-20"},
  ]);
  const [budgets, setBudgets] = useState({Moradia:1200,Alimentação:600,Transporte:300,Saúde:200,Lazer:300,Educação:200,Vestuário:150,Outros:100});
  const [goals, setGoals] = useState([
    {id:1,name:"Reserva de Emergência",target:5000,current:0},
    {id:2,name:"Viagem dos Sonhos",target:3000,current:0},
  ]);
  const [form, setForm] = useState({type:"despesa",category:"Alimentação",desc:"",value:"",date:new Date().toISOString().slice(0,10)});
  const [filterMonth, setFilterMonth] = useState("2026-02");
  const [showForm, setShowForm] = useState(false);
  const [newGoal, setNewGoal] = useState({name:"",target:"",current:""});

  const filtered = useMemo(()=>transactions.filter(t=>t.date.startsWith(filterMonth)),[transactions,filterMonth]);
  const totalR = filtered.filter(t=>t.type==="receita").reduce((s,t)=>s+t.value,0);
  const totalD = filtered.filter(t=>t.type==="despesa").reduce((s,t)=>s+t.value,0);
  const saldo = totalR - totalD;

  const pieData = useMemo(()=>{
    const m={};
    filtered.filter(t=>t.type==="despesa").forEach(t=>{m[t.category]=(m[t.category]||0)+t.value;});
    return Object.entries(m).map(([name,value])=>({name,value}));
  },[filtered]);

  const barData = useMemo(()=>
    Object.entries(budgets).map(([cat,budget])=>{
      const spent=filtered.filter(t=>t.type==="despesa"&&t.category===cat).reduce((s,t)=>s+t.value,0);
      return {cat,Orçamento:budget,Gasto:spent};
    }).filter(b=>b.Gasto>0||b.Orçamento>0)
  ,[budgets,filtered]);

  function addTx(){
    if(!form.desc||!form.value)return;
    setTransactions(p=>[...p,{...form,id:Date.now(),value:parseFloat(form.value)}]);
    setForm({type:"despesa",category:"Alimentação",desc:"",value:"",date:new Date().toISOString().slice(0,10)});
    setShowForm(false);
  }
  function addGoal(){
    if(!newGoal.name||!newGoal.target)return;
    setGoals(p=>[...p,{id:Date.now(),name:newGoal.name,target:parseFloat(newGoal.target),current:parseFloat(newGoal.current)||0}]);
    setNewGoal({name:"",target:"",current:""});
  }

  const card={background:"white",borderRadius:14,padding:20,boxShadow:"0 1px 6px rgba(0,0,0,0.07)"};
  const btn={background:"linear-gradient(135deg,#4f46e5,#7c3aed)",color:"white",border:"none",borderRadius:10,padding:"11px 20px",fontSize:14,fontWeight:700,cursor:"pointer"};
  const inp={padding:"9px 12px",borderRadius:8,border:"1.5px solid #e2e8f0",fontSize:14,width:"100%",boxSizing:"border-box"};
  const lbl={fontSize:12,fontWeight:600,color:"#64748b",display:"block",marginBottom:4};
  const tabs=[{key:"dashboard",label:"📊 Dashboard"},{key:"lancamentos",label:"💳 Lançamentos"},{key:"orcamento",label:"📋 Orçamento"},{key:"metas",label:"🎯 Metas"}];

  return (
    <div style={{fontFamily:"Inter,system-ui,sans-serif",minHeight:"100vh",background:"#f1f5f9"}}>
      <div style={{background:"linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%)",padding:"22px 24px",color:"white"}}>
        <h1 style={{margin:0,fontSize:22,fontWeight:800}}>💰 Meu Controle Financeiro</h1>
        <p style={{margin:"4px 0 0",opacity:0.8,fontSize:13}}>Organize suas finanças com facilidade</p>
      </div>

      <div style={{display:"flex",background:"white",borderBottom:"2px solid #e2e8f0",overflowX:"auto"}}>
        {tabs.map(t=>(
          <button key={t.key} onClick={()=>setTab(t.key)} style={{padding:"14px 20px",border:"none",background:"none",cursor:"pointer",fontSize:13,fontWeight:700,
            color:tab===t.key?"#4f46e5":"#64748b",borderBottom:tab===t.key?"2px solid #4f46e5":"2px solid transparent",marginBottom:-2,whiteSpace:"nowrap"}}>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{maxWidth:900,margin:"0 auto",padding:"24px 16px"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
          <label style={{fontSize:13,color:"#64748b",fontWeight:600}}>📅 Mês:</label>
          <input type="month" value={filterMonth} onChange={e=>setFilterMonth(e.target.value)}
            style={{padding:"8px 12px",borderRadius:8,border:"1.5px solid #e2e8f0",fontSize:14}}/>
        </div>

        {/* DASHBOARD */}
        {tab==="dashboard"&&(
          <div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:20}}>
              {[
                {label:"Receitas",value:totalR,color:"#16a34a",icon:"⬆️",bg:"#f0fdf4",border:"#bbf7d0"},
                {label:"Despesas",value:totalD,color:"#dc2626",icon:"⬇️",bg:"#fef2f2",border:"#fecaca"},
                {label:"Saldo",value:saldo,color:saldo>=0?"#4f46e5":"#dc2626",icon:"💼",bg:"#f5f3ff",border:"#ddd6fe"},
              ].map(c=>(
                <div key={c.label} style={{background:c.bg,borderRadius:14,padding:20,border:`1.5px solid ${c.border}`,boxShadow:"0 1px 4px rgba(0,0,0,0.04)"}}>
                  <div style={{fontSize:22}}>{c.icon}</div>
                  <div style={{fontSize:12,color:"#64748b",fontWeight:600,marginTop:6,textTransform:"uppercase",letterSpacing:"0.05em"}}>{c.label}</div>
                  <div style={{fontSize:19,fontWeight:800,color:c.color,marginTop:4}}>{fmt(c.value)}</div>
                </div>
              ))}
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
              <div style={card}>
                <h3 style={{margin:"0 0 14px",fontSize:14,color:"#1e293b",fontWeight:700}}>Despesas por Categoria</h3>
                {pieData.length>0?(
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={72} label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                        {pieData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                      </Pie>
                      <Tooltip formatter={v=>fmt(v)}/>
                    </PieChart>
                  </ResponsiveContainer>
                ):<p style={{textAlign:"center",color:"#94a3b8",padding:"50px 0 40px",fontSize:13}}>Sem despesas neste mês</p>}
              </div>
              <div style={card}>
                <h3 style={{margin:"0 0 14px",fontSize:14,color:"#1e293b",fontWeight:700}}>Orçamento vs Gasto</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={barData} margin={{left:-20,right:5}}>
                    <XAxis dataKey="cat" tick={{fontSize:9}}/>
                    <YAxis tick={{fontSize:9}}/>
                    <Tooltip formatter={v=>fmt(v)}/>
                    <Legend wrapperStyle={{fontSize:11}}/>
                    <Bar dataKey="Orçamento" fill="#818cf8" radius={[3,3,0,0]}/>
                    <Bar dataKey="Gasto" fill="#f87171" radius={[3,3,0,0]}/>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div style={card}>
              <h3 style={{margin:"0 0 14px",fontSize:14,color:"#1e293b",fontWeight:700}}>Últimos Lançamentos</h3>
              {filtered.length===0&&<p style={{textAlign:"center",color:"#94a3b8",fontSize:13}}>Nenhum lançamento neste período</p>}
              {filtered.slice().reverse().slice(0,5).map((t,i,arr)=>(
                <div key={t.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:i<arr.length-1?"1px solid #f8fafc":"none"}}>
                  <div>
                    <div style={{fontSize:14,fontWeight:600,color:"#1e293b"}}>{t.desc}</div>
                    <div style={{fontSize:12,color:"#94a3b8"}}>{t.category} • {t.date}</div>
                  </div>
                  <span style={{fontWeight:700,fontSize:14,color:t.type==="receita"?"#16a34a":"#dc2626"}}>
                    {t.type==="receita"?"+":"-"}{fmt(t.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LANÇAMENTOS */}
        {tab==="lancamentos"&&(
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <h2 style={{margin:0,fontSize:18,color:"#1e293b"}}>Lançamentos</h2>
              <button onClick={()=>setShowForm(!showForm)} style={btn}>{showForm?"✕ Cancelar":"+ Novo Lançamento"}</button>
            </div>

            {showForm&&(
              <div style={{...card,marginBottom:20,border:"1.5px solid #c7d2fe"}}>
                <h3 style={{margin:"0 0 16px",fontSize:15,color:"#1e293b"}}>Novo Lançamento</h3>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  <div>
                    <label style={lbl}>Tipo</label>
                    <select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value,category:CATEGORIES[e.target.value][0]}))} style={inp}>
                      <option value="receita">💚 Receita</option><option value="despesa">❤️ Despesa</option>
                    </select>
                  </div>
                  <div>
                    <label style={lbl}>Categoria</label>
                    <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} style={inp}>
                      {CATEGORIES[form.type].map(c=><option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={lbl}>Descrição</label>
                    <input value={form.desc} onChange={e=>setForm(f=>({...f,desc:e.target.value}))} placeholder="Ex: Supermercado" style={inp}/>
                  </div>
                  <div>
                    <label style={lbl}>Valor (R$)</label>
                    <input type="number" min="0" step="0.01" value={form.value} onChange={e=>setForm(f=>({...f,value:e.target.value}))} placeholder="0,00" style={inp}/>
                  </div>
                  <div>
                    <label style={lbl}>Data</label>
                    <input type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))} style={inp}/>
                  </div>
                </div>
                <button onClick={addTx} style={{...btn,marginTop:16}}>✅ Salvar Lançamento</button>
              </div>
            )}

            <div style={card}>
              {filtered.length===0&&<p style={{textAlign:"center",color:"#94a3b8",padding:"30px 0",fontSize:13}}>Nenhum lançamento neste período</p>}
              {filtered.slice().sort((a,b)=>b.date.localeCompare(a.date)).map((t,i,arr)=>(
                <div key={t.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0",borderBottom:i<arr.length-1?"1px solid #f8fafc":"none"}}>
                  <div style={{display:"flex",alignItems:"center",gap:12}}>
                    <div style={{width:38,height:38,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",
                      background:t.type==="receita"?"#f0fdf4":"#fef2f2",fontSize:16}}>
                      {t.type==="receita"?"💚":"❤️"}
                    </div>
                    <div>
                      <div style={{fontWeight:600,fontSize:14,color:"#1e293b"}}>{t.desc}</div>
                      <div style={{fontSize:12,color:"#94a3b8"}}>{t.category} • {t.date}</div>
                    </div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:14}}>
                    <span style={{fontWeight:700,color:t.type==="receita"?"#16a34a":"#dc2626"}}>
                      {t.type==="receita"?"+":"-"}{fmt(t.value)}
                    </span>
                    <button onClick={()=>setTransactions(p=>p.filter(x=>x.id!==t.id))}
                      style={{background:"none",border:"none",cursor:"pointer",fontSize:15,color:"#cbd5e1",padding:4}}>🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORÇAMENTO */}
        {tab==="orcamento"&&(
          <div>
            <h2 style={{margin:"0 0 6px",fontSize:18,color:"#1e293b"}}>Orçamento por Categoria</h2>
            <p style={{margin:"0 0 20px",fontSize:13,color:"#64748b"}}>Defina seus limites mensais. A barra fica amarela acima de 75% e vermelha ao ultrapassar.</p>
            <div style={{display:"grid",gap:12}}>
              {Object.entries(budgets).map(([cat,budget])=>{
                const spent=filtered.filter(t=>t.type==="despesa"&&t.category===cat).reduce((s,t)=>s+t.value,0);
                const pct=budget>0?Math.min((spent/budget)*100,100):0;
                const over=spent>budget;
                const barColor=over?"#ef4444":pct>75?"#f59e0b":"#22c55e";
                return (
                  <div key={cat} style={card}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                      <span style={{fontWeight:700,color:"#1e293b",fontSize:15}}>{cat}</span>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <span style={{fontSize:13,color:over?"#dc2626":"#64748b"}}>{fmt(spent)} /</span>
                        <input type="number" value={budget} onChange={e=>setBudgets(b=>({...b,[cat]:parseFloat(e.target.value)||0}))}
                          style={{width:85,padding:"5px 8px",borderRadius:7,border:"1.5px solid #e2e8f0",fontSize:13,textAlign:"right"}}/>
                      </div>
                    </div>
                    <div style={{background:"#f1f5f9",borderRadius:999,height:10}}>
                      <div style={{width:`${pct}%`,height:"100%",borderRadius:999,background:barColor,transition:"width 0.4s"}}/>
                    </div>
                    <div style={{display:"flex",justifyContent:"space-between",marginTop:6,fontSize:12}}>
                      <span style={{color:"#94a3b8"}}>{pct.toFixed(0)}% utilizado</span>
                      {over&&<span style={{color:"#dc2626",fontWeight:700}}>⚠️ +{fmt(spent-budget)}</span>}
                      {!over&&<span style={{color:"#94a3b8"}}>Disponível: {fmt(budget-spent)}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* METAS */}
        {tab==="metas"&&(
          <div>
            <h2 style={{margin:"0 0 20px",fontSize:18,color:"#1e293b"}}>Metas de Economia 🎯</h2>
            <div style={{display:"grid",gap:16,marginBottom:24}}>
              {goals.map(g=>{
                const pct=Math.min((g.current/g.target)*100,100);
                return (
                  <div key={g.id} style={card}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                      <div>
                        <h3 style={{margin:0,fontSize:16,color:"#1e293b"}}>{g.name}</h3>
                        <p style={{margin:"4px 0 0",fontSize:13,color:"#64748b"}}>Meta: {fmt(g.target)}</p>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:24,fontWeight:800,color:"#4f46e5"}}>{pct.toFixed(0)}%</div>
                        <div style={{fontSize:11,color:"#94a3b8"}}>concluído</div>
                      </div>
                    </div>
                    <div style={{background:"#ede9fe",borderRadius:999,height:14,marginBottom:14}}>
                      <div style={{width:`${pct}%`,height:"100%",borderRadius:999,background:"linear-gradient(90deg,#4f46e5,#7c3aed)",transition:"width 0.4s",
                        boxShadow:"0 2px 6px rgba(79,70,229,0.3)"}}/>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <label style={{fontSize:13,color:"#64748b",fontWeight:600,whiteSpace:"nowrap"}}>Valor guardado:</label>
                      <input type="number" min="0" value={g.current}
                        onChange={e=>setGoals(p=>p.map(x=>x.id===g.id?{...x,current:parseFloat(e.target.value)||0}:x))}
                        style={{flex:1,padding:"8px 12px",borderRadius:8,border:"1.5px solid #e2e8f0",fontSize:14}}/>
                      <span style={{fontSize:13,color:"#64748b",whiteSpace:"nowrap",minWidth:120,textAlign:"right"}}>
                        Faltam: <strong style={{color:"#4f46e5"}}>{fmt(Math.max(g.target-g.current,0))}</strong>
                      </span>
                    </div>
                    {pct>=100&&<div style={{marginTop:12,padding:"10px 14px",background:"#f0fdf4",borderRadius:10,color:"#16a34a",fontWeight:700,fontSize:14}}>🎉 Parabéns! Meta alcançada!</div>}
                  </div>
                );
              })}
            </div>
            <div style={{...card,border:"1.5px dashed #c7d2fe"}}>
              <h3 style={{margin:"0 0 16px",fontSize:15,color:"#1e293b"}}>➕ Criar Nova Meta</h3>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
                <div><label style={lbl}>Nome da Meta</label><input value={newGoal.name} onChange={e=>setNewGoal(g=>({...g,name:e.target.value}))} placeholder="Ex: Carro novo" style={inp}/></div>
                <div><label style={lbl}>Valor Alvo (R$)</label><input type="number" value={newGoal.target} onChange={e=>setNewGoal(g=>({...g,target:e.target.value}))} placeholder="10000" style={inp}/></div>
                <div><label style={lbl}>Já guardei (R$)</label><input type="number" value={newGoal.current} onChange={e=>setNewGoal(g=>({...g,current:e.target.value}))} placeholder="0" style={inp}/></div>
              </div>
              <button onClick={addGoal} style={{...btn,marginTop:16}}>🎯 Criar Meta</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
