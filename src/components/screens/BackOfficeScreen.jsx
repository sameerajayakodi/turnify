import { useState } from "react";
import { LIFECYCLE } from "../../constants";
import { sec, lifecycle, timeAgo } from "../../utils";
import LCChip from "../shared/LCChip";
import BackOfficeDetail from "./BackOfficeDetail";

export default function BackOfficeScreen({tickets, setTickets, showToast, setScreen}) {
  const [selected,setSelected]=useState(null);
  const [followup,setFollowup]=useState("");
  const [reminder,setReminder]=useState("");
  const [lcFilter,setLcFilter]=useState("all");

  const leads=tickets.filter(t=>["followup","backoffice","open"].includes(t.lifecycle)||(t.lifecycle==="assigned"&&t.notes.length>0));
  const filtered=leads.filter(t=>lcFilter==="all"||t.lifecycle===lcFilter);

  function addFollowup(){
    if(!followup.trim())return;
    const note={text:followup,by:"Back Office",ts:new Date(),closeDate:reminder,customerType:"",budget:"",model:"",competitor:"",probability:"",stage:selected.lifecycle};
    setTickets(p=>p.map(t=>t.id===selected.id?{...t,notes:[...t.notes,note]}:t));
    if(selected?.id)setSelected(p=>({...p,notes:[...p.notes,note]}));
    setFollowup("");setReminder("");
    showToast("Follow-up note added","var(--purple)");
  }

  function closeTicket(outcome){
    setTickets(p=>p.map(t=>t.id===selected.id?{...t,lifecycle:outcome,status:"closed",closedAt:new Date()}:t));
    showToast(outcome==="sold"?"Sale closed — Sold!":"Marked as Dead lead", outcome==="sold"?"var(--green)":"var(--red)");
    setSelected(null);
  }

  function changeLifecycle(lc){
    setTickets(p=>p.map(t=>t.id===selected.id?{...t,lifecycle:lc}:t));
    setSelected(p=>({...p,lifecycle:lc}));
    showToast(`Updated to: ${lifecycle(lc)?.label}`, lifecycle(lc)?.color);
  }

  return (
    <div style={{minHeight:"100vh",background:"var(--bg)",display:"flex",flexDirection:"column"}}>
      <div style={{display:"flex",alignItems:"center",gap:14,padding:"16px 28px",borderBottom:"1px solid var(--border)",background:"var(--s1)"}}>
        <button className="btn btn-ghost" onClick={()=>setScreen("hub")} style={{fontSize:12}}>← Hub</button>
        <div style={{width:4,height:32,borderRadius:99,background:"var(--purple)",boxShadow:"0 0 8px var(--purple)"}}/>
        <div>
          <div className="orb" style={{fontWeight:700,fontSize:18}}>Back Office</div>
          <div style={{fontSize:11,color:"var(--muted)"}}>Lead follow-up & management</div>
        </div>
        <div style={{marginLeft:"auto",display:"flex",gap:12}}>
          {[["Pending",leads.filter(t=>t.lifecycle==="followup"||t.lifecycle==="backoffice").length,"var(--gold)"],
            ["Total Leads",leads.length,"var(--purple)"]].map(([l,v,c])=>(
            <div key={l} style={{textAlign:"center",padding:"6px 16px",background:"var(--s2)",border:"1px solid var(--border)",borderRadius:8}}>
              <div className="orb" style={{fontSize:20,color:c,fontWeight:700}}>{v}</div>
              <div style={{fontSize:10,color:"var(--muted)",textTransform:"uppercase",letterSpacing:"1px"}}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{flex:1,display:"grid",gridTemplateColumns:"310px 1fr",overflow:"hidden"}}>
        {/* List */}
        <div style={{borderRight:"1px solid var(--border)",display:"flex",flexDirection:"column",background:"var(--s1)"}}>
          <div style={{padding:"10px",borderBottom:"1px solid var(--border)",display:"flex",gap:6,flexWrap:"wrap"}}>
            {[["all","All"],["followup","Follow-up"],["backoffice","Back Office"],["assigned","Assigned"]].map(([v,l])=>{
              const lc=LIFECYCLE.find(x=>x.id===v);
              return(
                <button key={v} onClick={()=>setLcFilter(v)} style={{padding:"5px 10px",borderRadius:7,fontSize:11,fontWeight:600,transition:"all .15s",background:lcFilter===v?(lc?.color||"var(--purple)")+"20":"transparent",color:lcFilter===v?lc?.color||"var(--purple)":"var(--muted)",border:`1px solid ${lcFilter===v?(lc?.color||"var(--purple)")+"60":"transparent"}`}}>{l}</button>
              );
            })}
          </div>
          <div style={{flex:1,overflowY:"auto",padding:"10px"}}>
            {filtered.length===0&&<div style={{color:"var(--muted)",fontSize:12,textAlign:"center",padding:32}}>No leads</div>}
            {filtered.map(t=>{
              const s=sec(t.section);
              return(
                <div key={t.id} onClick={()=>setSelected(t)} style={{padding:"12px 14px",borderRadius:10,marginBottom:7,cursor:"pointer",background:selected?.id===t.id?"rgba(123,47,255,.1)":"var(--s2)",border:`1px solid ${selected?.id===t.id?"var(--purple)":"var(--border)"}`,transition:"all .15s"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                    <span className="mono" style={{fontSize:15,color:s.color}}>{t.number}</span>
                    <LCChip lc={t.lifecycle}/>
                  </div>
                  <div style={{fontSize:13,fontWeight:500}}>{t.name}</div>
                  <div style={{fontSize:11,color:"var(--muted)",marginTop:2}}>{s.label} · {timeAgo(t.createdAt)}</div>
                  {t.notes.length>0&&(
                    <div style={{fontSize:11,color:"var(--muted)",marginTop:6,borderTop:"1px solid var(--border)",paddingTop:6}}>
                      📝 {t.notes[t.notes.length-1].text.substring(0,60)}...
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Detail */}
        <div style={{padding:"28px",overflowY:"auto"}}>
          {!selected?(
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100%",color:"var(--muted)",gap:12}}>
              <span style={{fontSize:48,opacity:.2}}>🗂</span>
              <span style={{fontSize:14}}>Select a lead to manage</span>
            </div>
          ):(
            <BackOfficeDetail
              selected={selected}
              followup={followup}
              setFollowup={setFollowup}
              reminder={reminder}
              setReminder={setReminder}
              changeLifecycle={changeLifecycle}
              closeTicket={closeTicket}
              addFollowup={addFollowup}
            />
          )}
        </div>
      </div>
    </div>
  );
}
