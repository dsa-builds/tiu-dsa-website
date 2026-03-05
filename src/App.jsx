import { useState, useEffect, useRef } from "react";
import { fetchMembers, saveMember, togglePayment, subscribeMembers, testConnection } from "./firebase";
import { exportMembersToExcel, importMembersFromExcel } from "./utils/excelExport";

/* ─────────────────────────────────────────
   GLOBAL STYLES
───────────────────────────────────────── */
const G = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400;1,700&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'DM Sans',sans-serif;background:#faf8f3;color:#1c1c1c;overflow-x:hidden}
    :root{
      --gd:#0f3d1f;--gr:#1a5c32;--gm:#2d7a4a;--gl:#4a9e6a;--gp:#e8f5ee;
      --gold:#c9a84c;--goldl:#e8c97a;--cream:#faf8f3;
      --ch:#1c1c1c;--sl:#3a3a3a;--mt:#6b7280;--br:#d4dfd9;
    }
    button{cursor:pointer;border:none;background:none;font-family:'DM Sans',sans-serif}
    input,select,textarea{font-family:'DM Sans',sans-serif}
    @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
    @keyframes spin{to{transform:rotate(360deg)}}
    .fu{animation:fadeUp .5s ease both}
    .fu1{animation:fadeUp .5s .1s ease both;opacity:0;animation-fill-mode:forwards}
    .fu2{animation:fadeUp .5s .2s ease both;opacity:0;animation-fill-mode:forwards}
    .fu3{animation:fadeUp .5s .3s ease both;opacity:0;animation-fill-mode:forwards}
    .fu4{animation:fadeUp .5s .4s ease both;opacity:0;animation-fill-mode:forwards}
    .card-hover{transition:all .22s}
    .card-hover:hover{transform:translateY(-3px);box-shadow:0 12px 32px rgba(15,61,31,.1)}
    input:focus,select:focus,textarea:focus{outline:2px solid var(--gm);outline-offset:0}
  `}</style>
);

/* ─────────────────────────────────────────
   OWNER / ADMIN CONFIG
   ── Update these if details ever change ──
───────────────────────────────────────── */
const OWNER = {
  name:      "Payel Jannat Maliha",
  role:      "Vice President & Website Builder",
  studentId: "24229555",
  email:     "s24229555@al.tiu.ac.jp",
  initials:  "PJ",
};

/* ─────────────────────────────────────────
   DSA LOGO
───────────────────────────────────────── */
const Logo = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
    <path d="M40 8L14 20V44C14 58 25 68 40 74C55 68 66 58 66 44V20L40 8Z" fill="#2d7a4a" stroke="#4a9e6a" strokeWidth="1.5"/>
    <path d="M14 32C8 28 4 22 6 16C10 20 12 26 14 32Z" fill="#4a9e6a" opacity=".7"/>
    <path d="M14 40C6 38 2 30 4 22C8 28 10 35 14 40Z" fill="#4a9e6a" opacity=".5"/>
    <path d="M66 32C72 28 76 22 74 16C70 20 68 26 66 32Z" fill="#4a9e6a" opacity=".7"/>
    <path d="M66 40C74 38 78 30 76 22C72 28 70 35 66 40Z" fill="#4a9e6a" opacity=".5"/>
    <text x="40" y="38" textAnchor="middle" fontFamily="serif" fontWeight="900" fontSize="11" fill="white" letterSpacing=".5">TIU</text>
    <text x="40" y="54" textAnchor="middle" fontFamily="serif" fontWeight="900" fontSize="16" fill="white">DSA</text>
  </svg>
);

/* ─────────────────────────────────────────
   SHARED UI
───────────────────────────────────────── */
const PageHeader = ({ label, title, accent }) => (
  <div style={{background:"var(--gd)",padding:"88px 5% 64px",position:"relative",overflow:"hidden"}}>
    <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)",backgroundSize:"60px 60px"}}/>
    <div style={{position:"absolute",width:500,height:500,background:"radial-gradient(circle,rgba(74,158,106,.12) 0%,transparent 70%)",top:-100,right:-50,pointerEvents:"none"}}/>
    <div style={{position:"relative",zIndex:2}}>
      <div style={{fontSize:10,fontWeight:600,letterSpacing:2.5,textTransform:"uppercase",color:"var(--goldl)",marginBottom:10}}>{label}</div>
      <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(34px,5vw,58px)",fontWeight:900,color:"white",lineHeight:1.08}}
        dangerouslySetInnerHTML={{__html: title.replace(accent,`<em style="color:var(--goldl);font-style:italic">${accent}</em>`)}}/>
    </div>
  </div>
);

const Rule = () => <div style={{width:48,height:3,background:"var(--gold)",marginBottom:28}}/>;

const SLabel = ({ children, light }) => (
  <div style={{fontSize:10,fontWeight:600,letterSpacing:2.5,textTransform:"uppercase",color:light?"var(--goldl)":"var(--gm)",marginBottom:10}}>{children}</div>
);

const Btn = ({ children, onClick, variant="primary", style:s={}, disabled, href, target }) => {
  const v = {
    primary:  {background:"var(--gd)",color:"white"},
    gold:     {background:"var(--gold)",color:"var(--gd)"},
    outline:  {border:"1px solid rgba(255,255,255,.3)",color:"white"},
    outlineD: {border:"1px solid var(--br)",color:"var(--sl)",background:"white"},
    ghost:    {color:"var(--gm)",background:"none"},
  };
  const base = {padding:"11px 24px",borderRadius:3,fontWeight:700,fontSize:12,letterSpacing:.8,textTransform:"uppercase",cursor:disabled?"not-allowed":"pointer",opacity:disabled?.6:1,transition:"all .2s",display:"inline-block",textDecoration:"none",...v[variant],...s};
  if (href) return <a href={href} target={target} style={base}>{children}</a>;
  return <button onClick={onClick} disabled={disabled} style={base}>{children}</button>;
};

const Field = ({ label, value, onChange, placeholder, type="text", required, hint, children }) => (
  <div style={{marginBottom:18}}>
    <label style={{fontSize:12,fontWeight:600,color:"var(--gd)",letterSpacing:.5,display:"block",marginBottom:6}}>
      {label} {required && <span style={{color:"#dc2626"}}>*</span>}
    </label>
    {children || <input type={type} value={value} onChange={onChange} placeholder={placeholder}
      style={{width:"100%",padding:"11px 14px",border:"1px solid var(--br)",borderRadius:3,fontSize:14,background:"white"}}/>}
    {hint && <div style={{fontSize:11,color:"var(--mt)",marginTop:5}}>{hint}</div>}
  </div>
);

const Badge = ({ children, color="green" }) => {
  const map = {green:{bg:"var(--gp)",color:"var(--gm)"},gold:{bg:"rgba(201,168,76,.15)",color:"#92400e"},red:{bg:"#fee2e2",color:"#dc2626"},gray:{bg:"#f3f4f6",color:"#6b7280"},blue:{bg:"#eff6ff",color:"#2563eb"},owner:{bg:"rgba(201,168,76,.25)",color:"var(--gd)"}};
  const c = map[color]||map.green;
  return <span style={{background:c.bg,color:c.color,fontSize:10,fontWeight:700,padding:"3px 10px",borderRadius:2,letterSpacing:1,textTransform:"uppercase",display:"inline-block"}}>{children}</span>;
};

const ErrBox = ({ msg }) => msg ? (
  <div style={{padding:"12px 16px",background:"#fee2e2",border:"1px solid #fca5a5",borderRadius:3,fontSize:13,color:"#dc2626",marginBottom:16}}>{msg}</div>
) : null;

/* ─────────────────────────────────────────
   DATA
───────────────────────────────────────── */
const TRACKS   = ["Excel","SQL","Power BI","Tableau"];
const STATUSES = ["Not Started","In Progress","Completed"];
const SM = {
  "Not Started": {badge:"#e5e7eb",color:"#6b7280",pts:0,label:"—"},
  "In Progress":  {badge:"#fde68a",color:"#92400e",pts:1,label:"▶ In Progress"},
  "Completed":    {badge:"#a7f3d0",color:"#065f46",pts:3,label:"✓ Done"},
};

const PROJECTS = [
  {
    id:"travel",icon:"✈️",title:"AI Travel Planner",status:"Completed",year:"2025",
    tags:["Artificial Intelligence","NLP","Recommendation Systems","Python"],
    summary:"An AI-powered travel planning app that generates personalised itineraries.",
    description:`The AI Travel Planner was one of DSA's first major student-built projects. Members used Python and natural language processing to build an application that takes user preferences — budget, duration, interests — and generates fully personalised travel itineraries.\n\nThe project demonstrated real applied machine learning beyond the classroom, including building a recommendation engine and integrating external travel data APIs.\n\nIt was showcased at an internal demo session attended by faculty advisors and fellow TIU students.`,
    members:["Mayesha Maliha Proma","Euro Zerin Anjum"],
    demoLink:"https://github.com",repoLink:"https://github.com",
  },
  {
    id:"chatbot",icon:"🌏",title:"Study Abroad Chatbot",status:"Completed",year:"2025",
    tags:["Chatbot","Conversational AI","Machine Learning","Student Tool"],
    summary:"A conversational AI chatbot helping TIU students explore study abroad options.",
    description:`The Study Abroad Chatbot was designed to solve a real problem faced by TIU students — navigating the complex world of international study programs.\n\nBuilt using conversational AI principles, the chatbot answers questions about partner universities, application requirements, deadlines, and scholarship opportunities. It was trained on TIU's official study abroad documentation.\n\nThe project is a strong example of applying AI to institutional challenges and making information more accessible to students.`,
    members:["Euro Zerin Anjum","Payel Jannat Maliha"],
    demoLink:"https://github.com",repoLink:"https://github.com",
  },
  {
    id:"research",icon:"📄",title:"Research & Academic Writing",status:"Ongoing",year:"2025–2026",
    tags:["Research","Academic Writing","Faculty Guided"],
    summary:"Guided academic research sessions under Prof. Kulkarni's supervision.",
    description:`Under the direct supervision of Professor Parag Kulkarni, DSA members participate in structured research and academic paper writing sessions.\n\nThese sessions teach members how to identify research problems, review existing literature, structure academic arguments, and write papers that meet university-level standards.\n\nThis initiative gives TIU students a rare early exposure to the academic research process — a significant advantage for those considering graduate study or research careers.`,
    members:["All Members"],
    demoLink:null,repoLink:null,
  },
  {
    id:"website",icon:"💻",title:"TIU DSA Official Website",status:"In Progress",year:"2026",
    tags:["Web Development","React","UI/UX Design","Club Infrastructure"],
    summary:"This very website — designed and built by Payel Jannat Maliha, VP.",
    description:`The TIU DSA Official Website is a full-stack club platform designed and built from scratch by Payel Jannat Maliha, Vice President of the Data Science & Analytics Club.\n\nThe site includes 8 fully designed pages, a live cohort progress leaderboard, member registration with TIU email verification, a payment management admin panel, Google Drive gallery integration, and individual project detail pages.\n\nBuilt using React with persistent storage, the site is designed for deployment on GitHub Pages and will integrate Firebase for Google authentication restricted to @al.tiu.ac.jp accounts.\n\nThis project itself is a demonstration of what DSA members are capable of building.`,
    members:["Payel Jannat Maliha (VP & Builder)"],
    demoLink:null,repoLink:"https://github.com",
  },
];

const DEMO_MEMBERS = [
  {id:"s24229555",name:"Payel Jannat Maliha", email:"s24229555@al.tiu.ac.jp",studentId:"24229555",major:"Digital Business & Innovation",role:"Vice President",joined:"2024-09-01",payment:"Confirmed",progress:{Excel:"Completed",SQL:"In Progress","Power BI":"In Progress",Tableau:"Not Started"}},
  {id:"s23229541",name:"Euro Zerin Anjum",    email:"s23229541@al.tiu.ac.jp",studentId:"23229541",major:"Digital Business & Innovation",role:"Vice President",joined:"2024-09-01",payment:"Confirmed",progress:{Excel:"Completed",SQL:"Completed","Power BI":"In Progress",Tableau:"Not Started"}},
  {id:"demo1",    name:"Kenji Tanaka",         email:"s23100001@al.tiu.ac.jp",studentId:"23100001",major:"Business Economics",          role:"Member",       joined:"2025-04-02",payment:"Pending",  progress:{Excel:"Completed",SQL:"In Progress","Power BI":"Not Started",Tableau:"Not Started"}},
  {id:"demo2",    name:"Aisha Rahman",         email:"s24100042@al.tiu.ac.jp",studentId:"24100042",major:"Digital Business & Innovation",role:"Member",      joined:"2025-04-08",payment:"Confirmed",progress:{Excel:"Completed",SQL:"Completed","Power BI":"Completed",Tableau:"In Progress"}},
  {id:"demo3",    name:"Hiroshi Yamamoto",     email:"s22100088@al.tiu.ac.jp",studentId:"22100088",major:"Business Economics",          role:"Member",       joined:"2025-09-10",payment:"Pending",  progress:{Excel:"Not Started",SQL:"Not Started","Power BI":"Not Started",Tableau:"Not Started"}},
];

/* ─────────────────────────────────────────
   NAV
───────────────────────────────────────── */
const Nav = ({ page, setPage, user, onSignOut }) => (
  <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:300,background:"rgba(15,61,31,0.97)",backdropFilter:"blur(12px)",borderBottom:"1px solid rgba(255,255,255,.07)",padding:"0 4%",display:"flex",alignItems:"center",justifyContent:"space-between",height:64}}>
    <button onClick={()=>setPage("home")} style={{display:"flex",alignItems:"center",gap:10}}>
      <Logo size={32}/>
      <div style={{textAlign:"left"}}>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:12,fontWeight:700,color:"white",lineHeight:1.2}}>Data Science & Analytics</div>
        <div style={{fontSize:9,color:"rgba(255,255,255,.4)",letterSpacing:1.5,textTransform:"uppercase"}}>Tokyo International University</div>
      </div>
    </button>
    <div style={{display:"flex",alignItems:"center",gap:20}}>
      {["about","programs","events","projects","gallery","cohorts"].map(l=>(
        <button key={l} onClick={()=>setPage(l)} style={{color:page===l?"var(--goldl)":"rgba(255,255,255,.6)",fontSize:12,fontWeight:500,letterSpacing:.3,background:"none",border:"none",cursor:"pointer",borderBottom:page===l?"1px solid var(--gold)":"1px solid transparent",paddingBottom:2,transition:"color .2s",textTransform:"capitalize"}}>
          {l==="cohorts"?"Cohorts":l}
        </button>
      ))}
      {user ? (
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          {user.isAdmin && (
            <button onClick={()=>setPage("admin")} style={{background:"rgba(201,168,76,.2)",color:"var(--goldl)",fontSize:11,fontWeight:700,padding:"5px 12px",borderRadius:2,letterSpacing:1,cursor:"pointer"}}>⚙ Admin</button>
          )}
          <div style={{width:30,height:30,borderRadius:"50%",background:"var(--gm)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:"white",flexShrink:0}}>
            {user.name?.charAt(0)}
          </div>
          <button onClick={onSignOut} style={{fontSize:11,color:"rgba(255,255,255,.4)",cursor:"pointer"}}>Sign out</button>
        </div>
      ) : (
        <button onClick={()=>setPage("join")} style={{background:"var(--gold)",color:"var(--gd)",padding:"7px 16px",borderRadius:3,fontWeight:700,fontSize:11,letterSpacing:1,textTransform:"uppercase",cursor:"pointer"}}>Join DSA</button>
      )}
    </div>
  </nav>
);

/* ─────────────────────────────────────────
   HOME
───────────────────────────────────────── */
const Home = ({ setPage }) => {
  const [n,setN] = useState({m:0,w:0,p:0});
  useEffect(()=>{
    let s=0;const tm=setInterval(()=>{s++;const p=s/60;setN({m:Math.min(Math.floor(50*p),50),w:Math.min(Math.floor(5*p),5),p:Math.min(Math.floor(2*p),2)});if(s>=60)clearInterval(tm);},24);
    return()=>clearInterval(tm);
  },[]);
  return (
    <div style={{minHeight:"100vh",background:"var(--gd)",position:"relative",display:"flex",alignItems:"center",padding:"100px 5% 80px",overflow:"hidden"}}>
      <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)",backgroundSize:"60px 60px"}}/>
      <div style={{position:"absolute",width:600,height:600,background:"radial-gradient(circle,rgba(74,158,106,.15) 0%,transparent 70%)",top:-100,right:-100,pointerEvents:"none"}}/>
      <div style={{position:"absolute",width:400,height:400,background:"radial-gradient(circle,rgba(201,168,76,.08) 0%,transparent 70%)",bottom:0,left:"20%",pointerEvents:"none"}}/>
      <div style={{position:"relative",zIndex:2,maxWidth:820}}>
        <div className="fu" style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(201,168,76,.12)",border:"1px solid rgba(201,168,76,.3)",padding:"5px 14px",borderRadius:2,marginBottom:28}}>
          <div style={{width:6,height:6,background:"var(--gold)",borderRadius:"50%",animation:"pulse 2s infinite"}}/>
          <span style={{fontSize:10,fontWeight:600,color:"var(--goldl)",letterSpacing:1.5,textTransform:"uppercase"}}>Tokyo International University · Est. 2024</span>
        </div>
        <h1 className="fu1" style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(44px,6vw,74px)",fontWeight:900,color:"white",lineHeight:1.05,marginBottom:8}}>
          Data Science<br/>&amp; <em style={{color:"var(--goldl)"}}>Analytics</em> Club
        </h1>
        <div className="fu2" style={{width:56,height:3,background:"var(--gold)",margin:"22px 0"}}/>
        <p className="fu2" style={{fontSize:17,lineHeight:1.75,color:"rgba(255,255,255,.7)",maxWidth:560,marginBottom:14}}>
          A student-led academic community at TIU dedicated to data science, AI, and machine learning — building real-world skills for a future that demands them.
        </p>
        <p className="fu3" style={{fontFamily:"'Playfair Display',serif",fontStyle:"italic",fontSize:15,color:"var(--goldl)",opacity:.85,marginBottom:40}}>
          "We can only inform you. Learning is your task."
        </p>
        <div className="fu3" style={{display:"flex",gap:12,flexWrap:"wrap"}}>
          <Btn variant="gold"    onClick={()=>setPage("join")}>Join the Club</Btn>
          <Btn variant="outline" onClick={()=>setPage("programs")}>Explore Programs</Btn>
          <Btn variant="outline" onClick={()=>setPage("cohorts")} style={{borderColor:"rgba(201,168,76,.4)",color:"var(--goldl)"}}>Cohort Tracker →</Btn>
        </div>
      </div>
      <div className="fu4" style={{position:"absolute",right:"5%",bottom:80,display:"flex",gap:48}}>
        {[{v:n.m+"+",l:"Active Members"},{v:n.w+"+",l:"Workshops Held"},{v:n.p+"+",l:"AI Projects"}].map(s=>(
          <div key={s.l} style={{textAlign:"center"}}>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:46,fontWeight:700,color:"var(--gold)",lineHeight:1}}>{s.v}</div>
            <div style={{fontSize:10,fontWeight:500,color:"rgba(255,255,255,.4)",letterSpacing:1.2,textTransform:"uppercase",marginTop:4}}>{s.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   ABOUT  — Payel listed as VP & Builder
───────────────────────────────────────── */
const About = () => (
  <div style={{paddingTop:64}}>
    <PageHeader label="About TIU-DSA" title="Where Data Meets Ambition" accent="Meets Ambition"/>
    <div style={{padding:"80px 5%",maxWidth:1200,margin:"0 auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:64}}>
      <div>
        <Rule/>
        <p style={{fontSize:16,lineHeight:1.8,color:"var(--sl)",marginBottom:18}}>The TIU Data Science & Analytics Club is one of Tokyo International University's most active student organizations, bringing together students from Digital Business & Innovation and Business Economics.</p>
        <p style={{fontSize:16,lineHeight:1.8,color:"var(--sl)",marginBottom:30}}>Open to every student regardless of technical background — DSA has a structured path for you.</p>
        <div style={{borderLeft:"3px solid var(--gold)",padding:"18px 22px",background:"var(--gp)",borderRadius:"0 4px 4px 0",marginBottom:32}}>
          <p style={{fontFamily:"'Playfair Display',serif",fontStyle:"italic",fontSize:20,color:"var(--gd)",lineHeight:1.5}}>"We can only inform you. Learning is your task."</p>
          <cite style={{display:"block",fontFamily:"'DM Sans',sans-serif",fontStyle:"normal",fontSize:11,color:"var(--mt)",letterSpacing:1,textTransform:"uppercase",marginTop:10}}>— TIU DSA Club Philosophy</cite>
        </div>
        <div style={{background:"var(--gd)",padding:26,borderRadius:4}}>
          <div style={{fontSize:10,fontWeight:600,letterSpacing:2,textTransform:"uppercase",color:"rgba(255,255,255,.35)",marginBottom:14}}>Academic Advisors</div>
          {[{i:"NS",n:"Prof. Nora Sharkasi",d:"Dept. of Digital Business & Innovation"},{i:"PK",n:"Prof. Parag Kulkarni",d:"Dept. of Digital Business & Innovation"}].map(a=>(
            <div key={a.n} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 0",borderBottom:"1px solid rgba(255,255,255,.08)"}}>
              <div style={{width:38,height:38,background:"var(--gm)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:700,color:"white",flexShrink:0}}>{a.i}</div>
              <div><div style={{fontSize:14,fontWeight:600,color:"white"}}>{a.n}</div><div style={{fontSize:12,color:"rgba(255,255,255,.5)"}}>{a.d}</div></div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div style={{fontSize:11,fontWeight:600,letterSpacing:2,textTransform:"uppercase",color:"var(--gm)",marginBottom:14}}>Academic Focus Areas</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:28}}>
          {[["📊","Data Science","Collection, cleaning, exploratory analysis"],["📈","Data Analytics","Business analytics & decision-making"],["🤖","Artificial Intelligence","Applied AI with ethical considerations"],["🧠","Machine Learning","Foundational & practical implementation"],["📉","Data Visualization","Power BI, Tableau, Excel & BI tools"],["📝","Research & Writing","Academic research under faculty guidance"]].map(([ico,t,d])=>(
            <div key={t} className="card-hover" style={{padding:18,border:"1px solid var(--br)",borderRadius:4,background:"white"}}>
              <div style={{fontSize:22,marginBottom:8}}>{ico}</div>
              <div style={{fontSize:13,fontWeight:600,color:"var(--gd)",marginBottom:4}}>{t}</div>
              <div style={{fontSize:12,color:"var(--mt)",lineHeight:1.5}}>{d}</div>
            </div>
          ))}
        </div>
        <div style={{background:"var(--gd)",borderRadius:4,padding:24,display:"flex",gap:28}}>
          {[["50+","Active Members"],["5+","Workshops"],["2","AI Projects"]].map(([v,l])=>(
            <div key={l} style={{textAlign:"center"}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:32,fontWeight:900,color:"var(--gold)",lineHeight:1}}>{v}</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,.4)",letterSpacing:1,textTransform:"uppercase",marginTop:4}}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Team — Payel as VP & Builder */}
    <div style={{background:"white",padding:"80px 5%"}}>
      <div style={{maxWidth:1200,margin:"0 auto"}}>
        <SLabel>Leadership</SLabel>
        <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(28px,4vw,42px)",fontWeight:700,color:"var(--gd)",marginBottom:8}}>The People <em style={{fontStyle:"italic",color:"var(--gm)"}}>Behind DSA</em></h2>
        <Rule/>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:18}}>

          {/* Mayesha — President */}
          {[
            {i:"MM",n:"Mayesha Maliha Proma",r:"President",          badge:"green",  isOwner:false},
            {i:"EZ",n:"Euro Zerin Anjum",     r:"Vice President",     badge:"green",  isOwner:false},
          ].map(m=>(
            <div key={m.n} style={{border:"1px solid var(--br)",borderRadius:4,overflow:"hidden"}}>
              <div style={{background:"var(--gd)",padding:"26px 20px 20px"}}>
                <div style={{width:58,height:58,background:"var(--gm)",border:"2px solid rgba(255,255,255,.15)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:"white",marginBottom:12}}>{m.i}</div>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,fontWeight:700,color:"white",marginBottom:8}}>{m.n}</div>
                <Badge color={m.badge}>{m.r}</Badge>
              </div>
              <div style={{padding:"14px 20px",background:"var(--cream)",fontSize:13,color:"var(--sl)"}}>TIU Data Science & Analytics Club</div>
            </div>
          ))}

          {/* Payel — VP & Builder — special highlighted card */}
          <div style={{border:"2px solid var(--gold)",borderRadius:4,overflow:"hidden",gridColumn:"auto"}}>
            <div style={{background:"linear-gradient(135deg,#1a3d20,var(--gd))",padding:"26px 20px 20px",position:"relative"}}>
              <div style={{position:"absolute",top:12,right:12}}>
                <span style={{background:"var(--gold)",color:"var(--gd)",fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:2,letterSpacing:1,textTransform:"uppercase"}}>Website Builder</span>
              </div>
              <div style={{width:58,height:58,background:"var(--gold)",border:"2px solid rgba(255,255,255,.3)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:"var(--gd)",marginBottom:12}}>PJ</div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,fontWeight:700,color:"white",marginBottom:8}}>Payel Jannat Maliha</div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                <Badge color="green">Vice President</Badge>
                <Badge color="owner">Builder</Badge>
              </div>
            </div>
            <div style={{padding:"14px 20px",background:"#fffdf5",borderTop:"1px solid rgba(201,168,76,.3)"}}>
              <div style={{fontSize:12,color:"var(--gd)",fontWeight:500}}>Designed & built the TIU DSA website</div>
              <div style={{fontSize:11,color:"var(--mt)",marginTop:2}}>TIU Data Science & Analytics Club</div>
            </div>
          </div>

          {/* Advisors */}
          {[
            {i:"NS",n:"Prof. Nora Sharkasi", d:"Dept. of Digital Business & Innovation"},
            {i:"PK",n:"Prof. Parag Kulkarni",d:"Dept. of Digital Business & Innovation"},
          ].map(a=>(
            <div key={a.n} style={{border:"1px solid var(--br)",borderRadius:4,overflow:"hidden"}}>
              <div style={{background:"linear-gradient(135deg,var(--gr),var(--gd))",padding:"26px 20px 20px"}}>
                <div style={{width:58,height:58,background:"rgba(201,168,76,.3)",border:"2px solid rgba(255,255,255,.15)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:"white",marginBottom:12}}>{a.i}</div>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,fontWeight:700,color:"white",marginBottom:8}}>{a.n}</div>
                <Badge color="gold">Academic Advisor</Badge>
              </div>
              <div style={{padding:"14px 20px",background:"var(--cream)",fontSize:13,color:"var(--sl)"}}>{a.d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────
   PROGRAMS
───────────────────────────────────────── */
const Programs = ({ setPage }) => (
  <div style={{paddingTop:64}}>
    <PageHeader label="Academic Structure" title="A Structured Path to Real Skills" accent="Structured Path"/>
    <div style={{padding:"80px 5%",maxWidth:1200,margin:"0 auto"}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:60,marginBottom:72}}>
        <div>
          <Rule/>
          <p style={{fontSize:16,lineHeight:1.8,color:"var(--sl)",marginBottom:16}}>Every month follows a four-session structure balancing academic learning, research, community, and accountability — across Spring (Apr–Jul) and Fall (Sep–Dec) semesters.</p>
          <div style={{padding:"18px 20px",background:"var(--gp)",borderRadius:4,border:"1px solid var(--br)"}}>
            <div style={{fontSize:11,fontWeight:600,letterSpacing:1.5,textTransform:"uppercase",color:"var(--mt)",marginBottom:10}}>Academic Calendar</div>
            <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
              <div><span style={{fontFamily:"'DM Mono',monospace",fontSize:10,background:"var(--gd)",color:"var(--goldl)",padding:"2px 8px",borderRadius:2}}>SPRING</span> <span style={{fontSize:13,color:"var(--sl)"}}>April – July</span></div>
              <div><span style={{fontFamily:"'DM Mono',monospace",fontSize:10,background:"var(--gd)",color:"var(--goldl)",padding:"2px 8px",borderRadius:2}}>FALL</span> <span style={{fontSize:13,color:"var(--sl)"}}>September – December</span></div>
            </div>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {[["Week 01","🎓","Faculty Session","Faculty-led workshop with direct professor interaction."],["Week 02","🌿","Community Activity","Off-campus bonding and outdoor member engagement."],["Week 03","📄","Research Session","Academic writing and research under Professor guidance."],["Week 04","📋","Progress Review","Cohort check-ins, peer sharing, and progress tracking."]].map(([w,ic,t,d])=>(
            <div key={w} style={{background:"white",border:"1px solid var(--br)",borderRadius:4,padding:20,borderLeft:"3px solid var(--gm)"}}>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:"var(--mt)",letterSpacing:1,marginBottom:6}}>{w}</div>
              <div style={{fontSize:13,fontWeight:600,color:"var(--gd)",marginBottom:6}}>{ic} {t}</div>
              <div style={{fontSize:12,color:"var(--mt)",lineHeight:1.5}}>{d}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{borderTop:"1px solid var(--br)",paddingTop:60}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginBottom:28}}>
          <div><SLabel>Cohort-Based Learning</SLabel><h2 style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:700,color:"var(--gd)"}}>Choose Your Learning Track</h2></div>
          <Btn variant="primary" onClick={()=>setPage("cohorts")}>Open Cohort Tracker →</Btn>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12,marginBottom:16}}>
          {[["📊","Excel","Beginner Friendly",false],["🗃️","SQL","Data Foundation",false],["📉","Power BI","Visualization",false],["🎨","Tableau","Visualization",false],["🐍","Python","Coming Soon",true]].map(([ic,n,t,d])=>(
            <div key={n} className="card-hover" style={{background:d?"var(--gp)":"white",border:`1px ${d?"dashed":"solid"} var(--br)`,borderRadius:4,padding:"22px 14px",textAlign:"center"}}>
              <div style={{fontSize:28,marginBottom:10}}>{ic}</div>
              <div style={{fontSize:13,fontWeight:700,color:"var(--gd)",marginBottom:6}}>{n}</div>
              <Badge color={d?"gray":"green"}>{t}</Badge>
            </div>
          ))}
        </div>
        <div style={{padding:"22px 24px",background:"var(--gd)",borderRadius:4,display:"flex",alignItems:"center",justifyContent:"space-between",gap:20}}>
          <div style={{color:"white",fontSize:14}}>Track progress, compare with peers, stay accountable — <strong style={{color:"var(--goldl)"}}>all in one place.</strong></div>
          <Btn variant="gold" onClick={()=>setPage("cohorts")} style={{whiteSpace:"nowrap",flexShrink:0}}>Go to Cohort Tracker</Btn>
        </div>
      </div>

      <div style={{marginTop:72,borderTop:"1px solid var(--br)",paddingTop:60}}>
        <SLabel>Track Record</SLabel>
        <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(28px,4vw,40px)",fontWeight:700,color:"var(--gd)",marginBottom:36}}>What We've <em style={{fontStyle:"italic",color:"var(--gm)"}}>Built So Far</em></h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:1,background:"rgba(0,0,0,.08)"}}>
          {[["5+","Hands-On Workshops","Covering Python, ML, data analysis, and AI tools."],["2","Real-World AI Projects","AI travel planner and a study abroad chatbot."],["1","University-Wide Competition","Knowledge Bowl at TIU's International Festival."],["∞","Cohort Learning Culture","Weekly peer-teach, review, and growth sessions."],["2","Faculty Advisors","Profs. Sharkasi and Kulkarni guiding the club."],["TIU","Institutional Recognition","Officially recognized under TIU's student framework."]].map(([n,t,d])=>(
            <div key={t} style={{background:"var(--gd)",padding:"34px 26px"}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:46,fontWeight:900,color:"var(--gold)",lineHeight:1,marginBottom:8}}>{n}</div>
              <div style={{fontSize:14,fontWeight:600,color:"white",marginBottom:8}}>{t}</div>
              <div style={{fontSize:13,lineHeight:1.6,color:"rgba(255,255,255,.45)"}}>{d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────
   EVENTS
───────────────────────────────────────── */
const Events = () => (
  <div style={{paddingTop:64}}>
    <PageHeader label="Events & Activities" title="The TIU DSA Calendar" accent="TIU DSA"/>
    <div style={{padding:"80px 5%",maxWidth:1200,margin:"0 auto"}}>
      <div style={{background:"var(--gd)",borderRadius:6,padding:"48px 40px",position:"relative",overflow:"hidden",marginBottom:56}}>
        <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)",backgroundSize:"40px 40px"}}/>
        <div style={{position:"relative",zIndex:2,display:"flex",justifyContent:"space-between",alignItems:"center",gap:40,flexWrap:"wrap"}}>
          <div style={{maxWidth:520}}>
            <Badge color="gold">Annual Capstone Event</Badge>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:42,fontWeight:900,color:"white",lineHeight:1.1,margin:"16px 0"}}>TIU Tech Fest</h2>
            <p style={{fontSize:14,lineHeight:1.7,color:"rgba(255,255,255,.65)",marginBottom:28}}>The crown jewel of DSA's academic year — skill showcases, applied sessions, evaluations, and the formal leadership transition ceremony.</p>
            <div style={{display:"flex",gap:28,flexWrap:"wrap"}}>
              {[["When","End of November"],["Duration","1–2 Days"],["Venue","TIU Ikebukuro"],["Eligibility","TIU Students Only"]].map(([l,v])=>(
                <div key={l}><div style={{fontSize:10,color:"rgba(255,255,255,.35)",letterSpacing:1,textTransform:"uppercase"}}>{l}</div><div style={{fontSize:14,color:"white",fontWeight:500,marginTop:2}}>{v}</div></div>
              ))}
            </div>
          </div>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:110,fontWeight:900,color:"rgba(255,255,255,.05)",lineHeight:1,flexShrink:0}}>2026</div>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:40}}>
        <div>
          <div style={{fontSize:12,fontWeight:600,letterSpacing:1.5,textTransform:"uppercase",color:"var(--mt)",marginBottom:20}}>Past Events</div>
          {[["🏆","Knowledge Bowl","University-wide AI & data quiz at TIU's International Festival.","Competition"],["🧪","Python & ML Workshop Series","5+ hands-on sessions covering Python, ML, and AI tools.","Workshop"],["🤖","AI Project Showcase","Members demonstrated live AI projects to faculty.","Project Demo"],["📄","Research Writing Sessions","Guided academic writing under Prof. Kulkarni.","Academic"]].map(([ic,t,d,tag])=>(
            <div key={t} style={{display:"flex",gap:16,padding:"16px 0",borderBottom:"1px solid var(--br)"}}>
              <div style={{width:48,height:48,background:"var(--gp)",borderRadius:4,border:"1px solid var(--br)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>{ic}</div>
              <div>
                <div style={{fontSize:14,fontWeight:600,color:"var(--gd)",marginBottom:4}}>{t}</div>
                <div style={{fontSize:13,color:"var(--mt)",lineHeight:1.5,marginBottom:6}}>{d}</div>
                <Badge>{tag}</Badge>
              </div>
            </div>
          ))}
        </div>
        <div>
          <div style={{fontSize:12,fontWeight:600,letterSpacing:1.5,textTransform:"uppercase",color:"var(--mt)",marginBottom:20}}>Recruitment Windows</div>
          <div style={{background:"white",border:"1px solid var(--br)",borderRadius:4,padding:24,marginBottom:20}}>
            {[["FEBRUARY","Soft recruitment & awareness campaigns"],["MARCH","Active recruitment for Spring core members"],["AUGUST","Fall semester recruitment opens"]].map(([m,d])=>(
              <div key={m} style={{display:"flex",alignItems:"center",gap:14,padding:"12px 0",borderBottom:"1px solid var(--br)"}}>
                <span style={{background:"var(--gd)",color:"var(--goldl)",fontFamily:"'DM Mono',monospace",fontSize:10,padding:"4px 10px",borderRadius:2,minWidth:80,textAlign:"center"}}>{m}</span>
                <span style={{fontSize:13,color:"var(--sl)"}}>{d}</span>
              </div>
            ))}
          </div>
          <div style={{background:"var(--gd)",borderRadius:4,padding:26}}>
            <div style={{fontSize:11,fontWeight:600,letterSpacing:1.5,textTransform:"uppercase",color:"rgba(255,255,255,.35)",marginBottom:14}}>Tech Fest Highlights</div>
            {["Skill showcase & applied sessions","Evaluation-based competitions","Faculty-guided discussions","Annual leadership transition","Networking & community"].map(h=>(
              <div key={h} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid rgba(255,255,255,.06)"}}>
                <div style={{width:5,height:5,background:"var(--gold)",borderRadius:"50%",flexShrink:0}}/>
                <span style={{fontSize:13,color:"rgba(255,255,255,.7)"}}>{h}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────
   PROJECTS LIST
───────────────────────────────────────── */
const ProjectsList = ({ setPage, setProjectId }) => (
  <div style={{paddingTop:64}}>
    <PageHeader label="Member Work" title="Projects Built by Our Members" accent="Our Members"/>
    <div style={{padding:"80px 5%",maxWidth:1200,margin:"0 auto"}}>
      <p style={{fontSize:16,color:"var(--mt)",maxWidth:560,lineHeight:1.7,marginBottom:48}}>Real projects, built by TIU students. Click any project to see the full detail page.</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
        {PROJECTS.map(p=>(
          <div key={p.id} className="card-hover" style={{background: p.id==="website" ? "var(--gd)" : "white",border: p.id==="website" ? "2px solid var(--gold)" : "1px solid var(--br)",borderRadius:6,padding:34,cursor:"pointer",position:"relative",overflow:"hidden"}}
            onClick={()=>{setProjectId(p.id);setPage("project");}}>
            <div style={{position:"absolute",bottom:0,left:0,right:0,height:3,background:"linear-gradient(to right,var(--gm),var(--gold))"}}/>
            {p.id==="website" && (
              <div style={{position:"absolute",top:14,right:14}}>
                <span style={{background:"var(--gold)",color:"var(--gd)",fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:2,letterSpacing:1}}>BUILT BY VP</span>
              </div>
            )}
            <div style={{fontSize:34,marginBottom:16}}>{p.icon}</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8,gap:8}}>
              <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:21,fontWeight:700,color: p.id==="website" ? "white" : "var(--gd)"}}>{p.title}</h3>
              <Badge color={p.status==="Completed"?"green":p.status==="Ongoing"?"gold":"blue"}>{p.status}</Badge>
            </div>
            <p style={{fontSize:14,color: p.id==="website" ? "rgba(255,255,255,.65)" : "var(--mt)",lineHeight:1.6,marginBottom:18}}>{p.summary}</p>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:20}}>
              {p.tags.map(t=><span key={t} style={{background: p.id==="website" ? "rgba(201,168,76,.2)" : "var(--gp)",color: p.id==="website" ? "var(--goldl)" : "var(--gd)",fontSize:11,fontWeight:600,padding:"4px 10px",borderRadius:2}}>{t}</span>)}
            </div>
            <div style={{color: p.id==="website" ? "var(--goldl)" : "var(--gm)",fontSize:13,fontWeight:600}}>View Project Details →</div>
          </div>
        ))}
        <div style={{border:"2px dashed var(--gl)",borderRadius:6,padding:34,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",minHeight:200,background:"var(--gp)"}}>
          <div style={{fontSize:32,marginBottom:12}}>🔬</div>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:"var(--gd)",marginBottom:8}}>Your Project Here</div>
          <p style={{fontSize:13,color:"var(--mt)",lineHeight:1.6}}>Join DSA and your work could be showcased here.</p>
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────
   PROJECT DETAIL
───────────────────────────────────────── */
const ProjectDetail = ({ projectId, setPage }) => {
  const p = PROJECTS.find(x=>x.id===projectId);
  if (!p) return null;
  return (
    <div style={{paddingTop:64}}>
      <div style={{background:"var(--gd)",padding:"80px 5% 56px",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)",backgroundSize:"60px 60px"}}/>
        <div style={{position:"relative",zIndex:2}}>
          <button onClick={()=>setPage("projects")} style={{color:"rgba(255,255,255,.5)",fontSize:13,marginBottom:20,cursor:"pointer",display:"flex",alignItems:"center",gap:6}}>← Back to Projects</button>
          <div style={{fontSize:48,marginBottom:16}}>{p.icon}</div>
          <div style={{marginBottom:14,display:"flex",gap:8,flexWrap:"wrap"}}>
            <Badge color={p.status==="Completed"?"green":p.status==="Ongoing"?"gold":"blue"}>{p.status}</Badge>
            {p.id==="website" && <Badge color="owner">Built by VP · Payel Jannat Maliha</Badge>}
          </div>
          <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(32px,5vw,56px)",fontWeight:900,color:"white",lineHeight:1.1,marginBottom:10}}>{p.title}</h1>
          <div style={{fontSize:13,color:"rgba(255,255,255,.45)"}}>Year: {p.year}</div>
        </div>
      </div>
      <div style={{padding:"64px 5%",maxWidth:1100,margin:"0 auto",display:"grid",gridTemplateColumns:"2fr 1fr",gap:48}}>
        <div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:700,color:"var(--gd)",marginBottom:16}}>About this Project</h2>
          {p.description.split("\n\n").map((para,i)=>(
            <p key={i} style={{fontSize:15,lineHeight:1.8,color:"var(--sl)",marginBottom:16}}>{para}</p>
          ))}
          <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:24}}>
            {p.tags.map(t=><span key={t} style={{background:"var(--gp)",color:"var(--gd)",fontSize:11,fontWeight:600,padding:"5px 12px",borderRadius:2}}>{t}</span>)}
          </div>
        </div>
        <div>
          <div style={{background:"white",border:"1px solid var(--br)",borderRadius:6,padding:28,marginBottom:16}}>
            <div style={{fontSize:11,fontWeight:600,letterSpacing:1.5,textTransform:"uppercase",color:"var(--mt)",marginBottom:16}}>Project Info</div>
            <div style={{fontSize:13,color:"var(--sl)",lineHeight:2}}>
              <div><strong style={{color:"var(--gd)"}}>Status:</strong> {p.status}</div>
              <div><strong style={{color:"var(--gd)"}}>Year:</strong> {p.year}</div>
              <div style={{marginTop:8}}><strong style={{color:"var(--gd)"}}>Built by:</strong></div>
              {p.members.map(m=><div key={m} style={{paddingLeft:12,color:"var(--gm)",fontWeight:500}}>{m}</div>)}
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {p.demoLink && <Btn variant="gold" href={p.demoLink} target="_blank" style={{textAlign:"center",display:"block",width:"100%"}}>🚀 View Live Demo</Btn>}
            {p.repoLink && <Btn variant="outlineD" href={p.repoLink} target="_blank" style={{textAlign:"center",display:"block",width:"100%"}}>💻 View Source Code</Btn>}
            {!p.demoLink && !p.repoLink && <div style={{padding:16,background:"var(--gp)",borderRadius:4,fontSize:13,color:"var(--mt)",textAlign:"center"}}>Links coming soon.</div>}
            <Btn variant="ghost" onClick={()=>setPage("projects")} style={{textAlign:"center",fontSize:12}}>← Back to Projects</Btn>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   GALLERY
───────────────────────────────────────── */
const Gallery = () => {
  const DRIVE = "https://drive.google.com/drive/folders/YOUR_FOLDER_ID_HERE";
  const albums = [
    {title:"Club Meetings",     icon:"👥",desc:"Weekly meetups and learning sessions",     count:"12 photos"},
    {title:"Workshop Sessions", icon:"💻",desc:"Python, ML, and AI tool workshops",        count:"24 photos"},
    {title:"Knowledge Bowl",    icon:"🏆",desc:"AI quiz competition at TIU Festival",      count:"18 photos"},
    {title:"Community Outings", icon:"🌿",desc:"Outdoor bonding and team activities",      count:"15 photos"},
    {title:"Project Demos",     icon:"🤖",desc:"AI travel planner & chatbot showcases",    count:"9 photos"},
    {title:"Research Sessions", icon:"📄",desc:"Academic writing under Prof. Kulkarni",    count:"7 photos"},
  ];
  return (
    <div style={{paddingTop:64}}>
      <PageHeader label="Our Moments" title="DSA Photo Gallery" accent="Photo Gallery"/>
      <div style={{padding:"80px 5%",maxWidth:1200,margin:"0 auto"}}>
        <div style={{background:"var(--gd)",borderRadius:6,padding:"28px 32px",marginBottom:48,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:20}}>
          <div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:"white",marginBottom:6}}>📸 Full Photo Archive on Google Drive</div>
            <div style={{fontSize:13,color:"rgba(255,255,255,.6)"}}>All club photos are stored in our shared Google Drive folder. Replace the folder ID to connect your real album.</div>
          </div>
          <Btn variant="gold" href={DRIVE} target="_blank">Open Google Drive →</Btn>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20}}>
          {albums.map(a=>(
            <div key={a.title} className="card-hover" style={{background:"white",border:"1px solid var(--br)",borderRadius:6,overflow:"hidden"}}>
              <div style={{aspectRatio:"4/3",background:"linear-gradient(135deg,var(--gp),#d1fae5)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
                <div style={{fontSize:52,marginBottom:8}}>{a.icon}</div>
                <div style={{fontSize:12,fontWeight:600,color:"var(--gd)"}}>{a.count}</div>
              </div>
              <div style={{padding:"18px 20px"}}>
                <div style={{fontSize:15,fontWeight:700,color:"var(--gd)",marginBottom:4}}>{a.title}</div>
                <div style={{fontSize:12,color:"var(--mt)",lineHeight:1.5,marginBottom:14}}>{a.desc}</div>
                <Btn variant="ghost" href={DRIVE} target="_blank" style={{fontSize:12,padding:"6px 0",letterSpacing:.3,textTransform:"none"}}>View photos →</Btn>
              </div>
            </div>
          ))}
        </div>
        <div style={{marginTop:40,padding:24,border:"2px dashed var(--br)",borderRadius:4,textAlign:"center",background:"var(--gp)"}}>
          <div style={{fontSize:14,fontWeight:600,color:"var(--gd)",marginBottom:6}}>📁 How to connect your real photos</div>
          <div style={{fontSize:13,color:"var(--mt)",lineHeight:1.6}}>Replace <code style={{background:"white",padding:"2px 6px",borderRadius:2,fontSize:12}}>YOUR_FOLDER_ID_HERE</code> with your actual Google Drive folder ID. Find it in the URL when you open the folder in Drive.</div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   COHORT TRACKER
───────────────────────────────────────── */
const Cohorts = ({ user, setPage }) => {
  const [view,setView]         = useState("board");
  const [members,setMembers]   = useState([]);
  const [myStatus,setMyStatus] = useState({});
  const [loginForm,setLoginForm] = useState({name:"",email:"",id:""});
  const [loginErr,setLoginErr]   = useState("");
  const [localUser,setLocalUser] = useState(user);
  const [saved,setSaved]         = useState(false);
  const [loadingMembers,setLoadingMembers] = useState(true);

  useEffect(()=>{
    // Real-time listener from Firebase
    const unsub = subscribeMembers((liveMembers)=>{
      setMembers(liveMembers);
      setLoadingMembers(false);
    });
    return ()=>unsub();
  },[]);

  useEffect(()=>{
    if(localUser){const me=members.find(m=>m.id===localUser.id);setMyStatus(me?.progress||TRACKS.reduce((a,t)=>({...a,[t]:"Not Started"}),{}));}
  },[localUser,members]);

  const score=(prog)=>TRACKS.reduce((s,t)=>s+(SM[prog?.[t]]?.pts||0),0);
  const sorted=[...members].sort((a,b)=>score(b.progress)-score(a.progress));

  const handleLogin=()=>{
    setLoginErr("");
    if(!loginForm.email.endsWith("@al.tiu.ac.jp")){setLoginErr("⚠ Please use your TIU student email — must end in @al.tiu.ac.jp");return;}
    if(!loginForm.name.trim()){setLoginErr("Please enter your full name.");return;}
    const uid=loginForm.id.trim()||loginForm.email.split("@")[0];
    const u={name:loginForm.name.trim(),email:loginForm.email.trim(),id:uid,role:"Member",isAdmin:loginForm.email===OWNER.email};
    setLocalUser(u);setView("mine");
  };

  const handleSave=async()=>{
    if(!localUser)return;
    const updatedMember={...localUser,progress:myStatus};
    try{
      await saveMember(updatedMember);
      // Optimistic local update
      setMembers(prev=>prev.map(m=>m.id===localUser.id?updatedMember:m));
    }catch(e){ console.error("Save failed",e); }
    setSaved(true);setTimeout(()=>setSaved(false),2500);
  };

  return (
    <div style={{paddingTop:64}}>
      <div style={{background:"var(--gd)",padding:"80px 5% 56px",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)",backgroundSize:"60px 60px"}}/>
        <div style={{position:"relative",zIndex:2,display:"flex",justifyContent:"space-between",alignItems:"flex-end",flexWrap:"wrap",gap:16}}>
          <div>
            <SLabel light>Live Progress Tracking</SLabel>
            <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(32px,5vw,54px)",fontWeight:900,color:"white",lineHeight:1.1}}>
              Cohort <em style={{color:"var(--goldl)"}}>Leaderboard</em>
            </h1>
          </div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {[["board","🏆 Leaderboard"],["mine","📊 My Progress"],["login","🔐 Sign In"]].map(([v,l])=>(
              <button key={v} onClick={()=>{if(v==="mine"&&!localUser)setView("login");else setView(v);}} style={{background:view===v?"var(--gold)":"rgba(255,255,255,.1)",color:view===v?"var(--gd)":"rgba(255,255,255,.8)",padding:"9px 18px",borderRadius:3,fontSize:12,fontWeight:700,cursor:"pointer"}}>{l}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{padding:"56px 5%",maxWidth:1200,margin:"0 auto"}}>
        {view==="board" && (
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:28,flexWrap:"wrap",gap:12}}>
              <div>
                <div style={{fontSize:14,color:"var(--mt)"}}>See who's ahead. Stay motivated. Keep building.</div>
                <div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:"var(--gm)",marginTop:4}}>Score: Completed = 3pts · In Progress = 1pt</div>
              </div>
              {!localUser&&<Btn variant="primary" onClick={()=>setView("login")}>Log in to Update Progress →</Btn>}
            </div>
            <div style={{overflowX:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",background:"white",border:"1px solid var(--br)",borderRadius:6,overflow:"hidden"}}>
                <thead>
                  <tr style={{background:"var(--gd)"}}>
                    <th style={{padding:"13px 18px",textAlign:"left",fontSize:10,fontWeight:600,color:"rgba(255,255,255,.4)",letterSpacing:1.5,textTransform:"uppercase",width:42}}>#</th>
                    <th style={{padding:"13px 18px",textAlign:"left",fontSize:10,fontWeight:600,color:"rgba(255,255,255,.4)",letterSpacing:1.5,textTransform:"uppercase"}}>Member</th>
                    {TRACKS.map(t=><th key={t} style={{padding:"13px 14px",textAlign:"center",fontSize:10,fontWeight:600,color:"rgba(255,255,255,.4)",letterSpacing:1.5,textTransform:"uppercase"}}>{t}</th>)}
                    <th style={{padding:"13px 18px",textAlign:"center",fontSize:10,fontWeight:600,color:"var(--goldl)",letterSpacing:1.5,textTransform:"uppercase"}}>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((m,i)=>{
                    const sc=score(m.progress);
                    const isMe=localUser&&m.id===localUser.id;
                    const isOwner=m.email===OWNER.email;
                    return(
                      <tr key={m.id} style={{borderBottom:"1px solid var(--br)",background:isMe?"rgba(15,61,31,.04)":isOwner?"rgba(201,168,76,.04)":"white"}}>
                        <td style={{padding:"15px 18px"}}>
                          <span style={{fontFamily:"'Playfair Display',serif",fontSize:i<3?20:14,fontWeight:700,color:i===0?"var(--gold)":i===1?"#9ca3af":i===2?"#b87333":"var(--mt)"}}>
                            {i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}
                          </span>
                        </td>
                        <td style={{padding:"15px 18px"}}>
                          <div style={{display:"flex",alignItems:"center",gap:10}}>
                            <div style={{width:30,height:30,borderRadius:"50%",background:isOwner?"var(--gold)":isMe?"var(--gd)":"var(--gm)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:isOwner?"var(--gd)":"white",flexShrink:0}}>
                              {m.name?.charAt(0)}
                            </div>
                            <div>
                              <div style={{fontSize:14,fontWeight:600,color:"var(--gd)",display:"flex",alignItems:"center",gap:6}}>
                                {m.name}
                                {isOwner&&<span style={{fontSize:9,background:"var(--gold)",color:"var(--gd)",padding:"1px 6px",borderRadius:2,fontWeight:700}}>VP</span>}
                                {isMe&&!isOwner&&<span style={{fontSize:9,background:"var(--gp)",color:"var(--gm)",padding:"1px 6px",borderRadius:2}}>You</span>}
                              </div>
                              <div style={{fontSize:11,color:"var(--mt)"}}>{m.role}</div>
                            </div>
                          </div>
                        </td>
                        {TRACKS.map(t=>{const s=m.progress?.[t]||"Not Started";const c=SM[s];return(
                          <td key={t} style={{padding:"15px 14px",textAlign:"center"}}>
                            <span style={{background:c.badge,color:c.color,fontSize:10,fontWeight:700,padding:"3px 8px",borderRadius:2,whiteSpace:"nowrap"}}>{c.label}</span>
                          </td>
                        );})}
                        <td style={{padding:"15px 18px",textAlign:"center"}}>
                          <span style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:700,color:i===0?"var(--gold)":"var(--gd)"}}>{sc}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div style={{marginTop:16,display:"flex",gap:20,flexWrap:"wrap"}}>
              {STATUSES.map(s=>{const c=SM[s];return<div key={s} style={{display:"flex",alignItems:"center",gap:6}}><span style={{width:10,height:10,borderRadius:2,background:c.badge,display:"inline-block"}}/><span style={{fontSize:12,color:"var(--mt)"}}>{s}</span></div>;})}
            </div>
          </div>
        )}

        {view==="login" && (
          <div style={{maxWidth:460,margin:"0 auto"}}>
            <div style={{background:"white",border:"1px solid var(--br)",borderRadius:6,padding:40}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:"var(--gd)",marginBottom:8}}>Sign In to DSA</div>
              <p style={{fontSize:13,color:"var(--mt)",marginBottom:28,lineHeight:1.6}}>Use your official TIU student email to access and update your progress.</p>
              <Field label="Full Name" value={loginForm.name} onChange={e=>setLoginForm(p=>({...p,name:e.target.value}))} placeholder="Your full name" required/>
              <Field label="TIU Student Email" value={loginForm.email} onChange={e=>setLoginForm(p=>({...p,email:e.target.value}))} placeholder="s24229555@al.tiu.ac.jp" required hint="Must end in @al.tiu.ac.jp"/>
              <Field label="Student ID (optional)" value={loginForm.id} onChange={e=>setLoginForm(p=>({...p,id:e.target.value}))} placeholder="e.g. 24229555"/>
              <ErrBox msg={loginErr}/>
              <Btn variant="primary" onClick={handleLogin} style={{width:"100%",display:"block",textAlign:"center",marginBottom:12}}>Enter Cohort Tracker →</Btn>
              <button onClick={()=>setView("board")} style={{width:"100%",color:"var(--mt)",fontSize:13,cursor:"pointer",padding:8}}>← Back to Leaderboard</button>
              <div style={{marginTop:20,padding:16,background:"#fffbf0",border:"1px solid #fde68a",borderRadius:4}}>
                <div style={{fontSize:12,color:"#92400e",fontWeight:600,marginBottom:4}}>🔐 Full Deployment</div>
                <div style={{fontSize:12,color:"#92400e",lineHeight:1.5}}>In the live site, this uses Firebase Google Sign-In restricted to <strong>@al.tiu.ac.jp</strong> only.</div>
              </div>
            </div>
          </div>
        )}

        {view==="mine" && localUser && (
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:32,flexWrap:"wrap",gap:12}}>
              <div>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:26,fontWeight:700,color:"var(--gd)"}}>
                  Welcome back, {localUser.name.split(" ")[0]} 👋
                  {localUser.email===OWNER.email&&<span style={{fontSize:14,background:"var(--gold)",color:"var(--gd)",padding:"2px 10px",borderRadius:2,marginLeft:12,fontFamily:"'DM Sans',sans-serif",fontWeight:700}}>VP & Admin</span>}
                </div>
                <div style={{fontSize:13,color:"var(--mt)",marginTop:4}}>Update your progress. It appears live on the leaderboard.</div>
              </div>
              <Btn variant="ghost" onClick={()=>setView("board")}>← View Leaderboard</Btn>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:18,marginBottom:28}}>
              {TRACKS.map(track=>{
                const cur=myStatus[track]||"Not Started";const c=SM[cur];
                return(
                  <div key={track} style={{background:"white",border:`2px solid ${cur==="Completed"?"var(--gl)":cur==="In Progress"?"var(--gold)":"var(--br)"}`,borderRadius:6,padding:26,transition:"border-color .2s"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:18}}>
                      <div>
                        <div style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:"var(--gd)",marginBottom:4}}>{track}</div>
                        <div style={{fontSize:12,color:"var(--mt)"}}>Learning Track</div>
                      </div>
                      <span style={{background:c.badge,color:c.color,fontSize:10,fontWeight:700,padding:"4px 10px",borderRadius:2,letterSpacing:1,textTransform:"uppercase"}}>{cur}</span>
                    </div>
                    <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                      {STATUSES.map(s=>(
                        <button key={s} onClick={()=>setMyStatus(p=>({...p,[track]:s}))} style={{padding:"8px 14px",borderRadius:3,fontSize:12,fontWeight:600,cursor:"pointer",border:cur===s?"none":"1px solid var(--br)",background:cur===s?(s==="Completed"?"var(--gm)":s==="In Progress"?"var(--gold)":"#6b7280"):"white",color:cur===s?"white":"var(--mt)",transition:"all .15s"}}>{s}</button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{background:"var(--gd)",borderRadius:4,padding:22,marginBottom:20,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:16}}>
              <div style={{display:"flex",gap:28,flexWrap:"wrap"}}>
                {TRACKS.map(t=>{const s=myStatus[t]||"Not Started";const c=SM[s];return(<div key={t} style={{textAlign:"center"}}><div style={{fontSize:10,color:"rgba(255,255,255,.35)",letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>{t}</div><span style={{background:c.badge,color:c.color,fontSize:10,fontWeight:700,padding:"3px 8px",borderRadius:2}}>{c.label}</span></div>);})}
              </div>
              <div style={{textAlign:"center"}}>
                <div style={{fontSize:10,color:"rgba(255,255,255,.35)",letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>Your Score</div>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:42,fontWeight:900,color:"var(--gold)",lineHeight:1}}>{score(myStatus)}</div>
              </div>
            </div>
            <button onClick={handleSave} style={{width:"100%",background:saved?"var(--gm)":"var(--gd)",color:"white",padding:14,borderRadius:3,fontWeight:700,fontSize:13,letterSpacing:.8,textTransform:"uppercase",cursor:"pointer",transition:"background .3s"}}>
              {saved?"✓ Progress Saved!":"Save My Progress →"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   JOIN
───────────────────────────────────────── */
const Join = ({ onRegister }) => {
  const [form,setForm] = useState({name:"",email:"",studentId:"",major:"",track:"",message:""});
  const [err,setErr]   = useState("");
  const [done,setDone] = useState(false);
  const [loading,setLoading] = useState(false);
  const set=(k)=>(e)=>setForm(p=>({...p,[k]:e.target.value}));
  const MAJORS = ["Digital Business & Innovation","Business Economics","Other"];

  const submit=async()=>{
    setErr("");
    if(!form.name.trim())          return setErr("Please enter your full name.");
    if(!form.email.endsWith("@al.tiu.ac.jp")) return setErr("⚠ You must use your TIU student email (@al.tiu.ac.jp). Personal emails are not accepted.");
    if(!form.studentId.trim())     return setErr("Please enter your student ID.");
    if(!form.major)                return setErr("Please select your major.");
    setLoading(true);
    const newMember={
      id:form.email.split("@")[0],
      name:form.name.trim(),
      email:form.email.trim(),
      studentId:form.studentId.trim(),
      major:form.major,
      track:form.track,
      role:"Member",
      joined:new Date().toISOString().split("T")[0],
      payment:"Pending",
      progress:TRACKS.reduce((a,t)=>({...a,[t]:"Not Started"}),{}),
    };
    try{
      await saveMember(newMember);
    }catch(e){ console.error("Could not save to Firebase:",e); }
    onRegister(newMember);setLoading(false);setDone(true);
  };

  if(done) return (
    <div style={{paddingTop:64}}>
      <div style={{minHeight:"80vh",display:"flex",alignItems:"center",justifyContent:"center",padding:"5%"}}>
        <div style={{background:"white",border:"1px solid var(--br)",borderRadius:8,padding:56,maxWidth:520,textAlign:"center"}}>
          <div style={{fontSize:56,marginBottom:20}}>🎉</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:700,color:"var(--gd)",marginBottom:12}}>Application Received!</h2>
          <p style={{fontSize:15,lineHeight:1.7,color:"var(--mt)",marginBottom:28}}>Welcome to TIU DSA, <strong style={{color:"var(--gd)"}}>{form.name.split(" ")[0]}</strong>! Your next steps:</p>
          <div style={{textAlign:"left",background:"var(--gp)",borderRadius:4,padding:24,marginBottom:24}}>
            {["Complete the ¥3,500 payment at the TIU student affairs office","Show your student ID when paying","Wait 1–2 days for payment confirmation from the club admin","You'll receive full cohort system access — start your first track!"].map((s,i)=>(
              <div key={i} style={{display:"flex",gap:12,marginBottom:12}}>
                <span style={{fontFamily:"'Playfair Display',serif",fontWeight:700,color:"var(--gm)",fontSize:16,flexShrink:0}}>{i+1}.</span>
                <span style={{fontSize:14,color:"var(--sl)",lineHeight:1.5}}>{s}</span>
              </div>
            ))}
          </div>
          <div style={{padding:14,background:"#fffbf0",border:"1px solid #fde68a",borderRadius:4,fontSize:12,color:"#92400e"}}>
            💴 Payment is collected by <strong>Tokyo International University</strong> — not by the club directly.
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{paddingTop:64}}>
      <PageHeader label="Become a Member" title="Ready to Lead the Way?" accent="Lead the Way?"/>
      <div style={{padding:"80px 5%",maxWidth:1200,margin:"0 auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:60,alignItems:"start"}}>
        <div>
          <Rule/>
          <p style={{fontSize:16,lineHeight:1.8,color:"var(--sl)",marginBottom:28}}>In an AI-driven world, data skills are no longer optional. DSA gives you the structure, community, and hands-on experience to build them.</p>
          {[["Club-issued certification","for completed cohort learning tracks"],["Cohort-based learning","in Excel, SQL, Power BI, and Tableau"],["Research guidance","under Professor Kulkarni's supervision"],["Faculty-led workshops","and direct professor interaction monthly"],["TIU Tech Fest","our annual capstone event every November"],["Club-branded materials","T-shirts, tote bags, and activity access"]].map(([b,r])=>(
            <div key={b} style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:14}}>
              <div style={{width:20,height:20,borderRadius:"50%",background:"var(--gold)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:2}}>
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><polyline points="2,6 5,9 10,3" stroke="#0f3d1f" strokeWidth="2.5"/></svg>
              </div>
              <div style={{fontSize:14,lineHeight:1.5}}><strong style={{color:"var(--gd)"}}>{b}</strong> {r}</div>
            </div>
          ))}
          <div style={{marginTop:32,padding:24,background:"#fffbf0",border:"1px solid #fde68a",borderRadius:6}}>
            <div style={{fontSize:14,fontWeight:700,color:"#92400e",marginBottom:10}}>💴 How Payment Works</div>
            <div style={{fontSize:13,color:"#92400e",lineHeight:1.7}}>
              <strong>Step 1:</strong> Submit this registration form.<br/>
              <strong>Step 2:</strong> Visit the TIU Student Affairs Office and pay ¥3,500.<br/>
              <strong>Step 3:</strong> Club admin confirms your payment within 1–2 days.<br/>
              <strong>Step 4:</strong> Full member access activated. 🎓
            </div>
          </div>
        </div>
        <div>
          <div style={{background:"white",border:"1px solid var(--br)",borderRadius:6,padding:40}}>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:"var(--gd)",marginBottom:6}}>Join TIU-DSA</div>
            <p style={{fontSize:13,color:"var(--mt)",marginBottom:24,lineHeight:1.5}}>Open to all TIU students. You must use your <strong>@al.tiu.ac.jp</strong> email.</p>
            <div style={{display:"flex",alignItems:"baseline",gap:6,padding:"16px 20px",background:"var(--gp)",borderRadius:4,border:"1px solid var(--br)",marginBottom:24}}>
              <span style={{fontSize:16,fontWeight:600,color:"var(--gm)"}}>¥</span>
              <span style={{fontFamily:"'Playfair Display',serif",fontSize:36,fontWeight:900,color:"var(--gd)"}}>3,500</span>
              <span style={{fontSize:13,color:"var(--mt)",marginLeft:4}}>one-time · administered by TIU</span>
            </div>
            <Field label="Full Name" value={form.name} onChange={set("name")} placeholder="Your full name" required/>
            <Field label="TIU Student Email" value={form.email} onChange={set("email")} placeholder="s24229555@al.tiu.ac.jp" required hint="Only @al.tiu.ac.jp emails accepted."/>
            <Field label="Student ID" value={form.studentId} onChange={set("studentId")} placeholder="e.g. 24229555" required/>
            <Field label="Major" required>
              <select value={form.major} onChange={set("major")} style={{width:"100%",padding:"11px 14px",border:"1px solid var(--br)",borderRadius:3,fontSize:14,background:"white"}}>
                <option value="">Select your major</option>
                {MAJORS.map(m=><option key={m} value={m}>{m}</option>)}
              </select>
            </Field>
            <Field label="Preferred Learning Track">
              <select value={form.track} onChange={set("track")} style={{width:"100%",padding:"11px 14px",border:"1px solid var(--br)",borderRadius:3,fontSize:14,background:"white"}}>
                <option value="">Select a track (optional)</option>
                {TRACKS.map(t=><option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <ErrBox msg={err}/>
            <button onClick={submit} disabled={loading} style={{width:"100%",background:"var(--gd)",color:"white",padding:16,borderRadius:3,fontWeight:700,fontSize:13,letterSpacing:.8,textTransform:"uppercase",cursor:loading?"wait":"pointer",opacity:loading?.7:1,marginBottom:10}}>
              {loading?"Submitting...":"Submit Application →"}
            </button>
            <p style={{fontSize:11,color:"var(--mt)",textAlign:"center",lineHeight:1.5}}>By submitting you agree to represent TIU-DSA responsibly in all activities.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   ADMIN PANEL  — owner: Payel Jannat Maliha
───────────────────────────────────────── */
const Admin = ({ user }) => {
  const [members,setMembers] = useState([]);
  const [filter,setFilter]   = useState("All");
  const [search,setSearch]   = useState("");
  const [saving,setSaving]   = useState(null);
  const [importing,setImporting] = useState(false);
  const fileRef = useRef(null);

  // Real-time Firebase listener
  useEffect(()=>{
    const unsub = subscribeMembers((liveMembers)=>{
      setMembers(liveMembers);
    });
    return ()=>unsub();
  },[]);

  const toggle=async(id)=>{
    setSaving(id);
    const m = members.find(x=>x.id===id);
    try{
      await togglePayment(id, m.payment);
    }catch(e){ console.error(e); }
    setSaving(null);
  };

  const handleExport=()=>{ exportMembersToExcel(members); };

  const handleImport=async(e)=>{
    const file = e.target.files?.[0];
    if(!file) return;
    setImporting(true);
    try{
      const imported = await importMembersFromExcel(file);
      for(const m of imported){ await saveMember(m); }
      alert(`✅ Successfully imported ${imported.length} members from Excel.`);
    }catch(err){
      alert("❌ Import failed: " + err.message);
    }
    setImporting(false);
    e.target.value="";
  };

  const filtered=members
    .filter(m=>filter==="All"||m.payment===filter)
    .filter(m=>search===""||m.name.toLowerCase().includes(search.toLowerCase())||m.studentId?.includes(search)||m.email?.includes(search));

  if(!user?.isAdmin) return (
    <div style={{paddingTop:64,minHeight:"80vh",display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{textAlign:"center",padding:40}}>
        <div style={{fontSize:48,marginBottom:16}}>🔒</div>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:"var(--gd)",marginBottom:8}}>Admin Access Only</div>
        <div style={{fontSize:14,color:"var(--mt)"}}>Sign in with your VP email to access this panel.</div>
      </div>
    </div>
  );

  const pending=members.filter(m=>m.payment==="Pending").length;
  const confirmed=members.filter(m=>m.payment==="Confirmed").length;

  return (
    <div style={{paddingTop:64}}>
      <div style={{background:"var(--gd)",padding:"64px 5% 48px",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)",backgroundSize:"60px 60px"}}/>
        <div style={{position:"relative",zIndex:2}}>
          <Badge color="gold">Admin Panel</Badge>
          <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(28px,4vw,48px)",fontWeight:900,color:"white",lineHeight:1.1,marginTop:12}}>Member Management</h1>
          <p style={{fontSize:14,color:"rgba(255,255,255,.5)",marginTop:6}}>
            Logged in as <strong style={{color:"var(--goldl)"}}>{user.name}</strong> · Vice President & Admin
          </p>
        </div>
      </div>
      <div style={{padding:"48px 5%",maxWidth:1300,margin:"0 auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:36}}>
          {[["Total Members",members.length,"var(--gd)"],["Payment Confirmed",confirmed,"var(--gm)"],["Payment Pending",pending,"#d97706"],["Learning Tracks",TRACKS.length,"var(--gd)"]].map(([l,v,c])=>(
            <div key={l} style={{background:"white",border:"1px solid var(--br)",borderRadius:4,padding:"20px 24px"}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:36,fontWeight:900,color:c,lineHeight:1}}>{v}</div>
              <div style={{fontSize:12,color:"var(--mt)",marginTop:4,letterSpacing:.5}}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{display:"flex",gap:12,marginBottom:20,flexWrap:"wrap",alignItems:"center"}}>
          {/* Excel export / import */}
          <button onClick={handleExport} style={{padding:"9px 18px",borderRadius:3,fontSize:12,fontWeight:700,cursor:"pointer",background:"#217346",color:"white",border:"none",letterSpacing:.5}}>⬇ Export to Excel</button>
          <button onClick={()=>fileRef.current?.click()} disabled={importing} style={{padding:"9px 18px",borderRadius:3,fontSize:12,fontWeight:700,cursor:"pointer",background:"white",color:"var(--gm)",border:"1px solid var(--br)",letterSpacing:.5}}>
            {importing?"Importing...":"⬆ Import from Excel"}
          </button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleImport} style={{display:"none"}}/>
          <div style={{flex:1}}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, student ID, or email…"
            style={{flex:2,minWidth:200,padding:"10px 14px",border:"1px solid var(--br)",borderRadius:3,fontSize:13}}/>
          {["All","Confirmed","Pending"].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} style={{padding:"9px 18px",borderRadius:3,fontSize:12,fontWeight:600,cursor:"pointer",background:filter===f?"var(--gd)":"white",color:filter===f?"white":"var(--mt)",border:"1px solid var(--br)"}}>{f}</button>
          ))}
        </div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",background:"white",border:"1px solid var(--br)",borderRadius:6,overflow:"hidden"}}>
            <thead>
              <tr style={{background:"var(--gd)"}}>
                {["Name","Student ID","Email","Major","Joined","Payment","Progress","Action"].map(h=>(
                  <th key={h} style={{padding:"12px 16px",textAlign:"left",fontSize:10,fontWeight:600,color:"rgba(255,255,255,.4)",letterSpacing:1.5,textTransform:"uppercase",whiteSpace:"nowrap"}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((m,i)=>(
                <tr key={m.id} style={{borderBottom:"1px solid var(--br)",background:m.email===OWNER.email?"rgba(201,168,76,.05)":i%2===0?"white":"#fafaf8"}}>
                  <td style={{padding:"14px 16px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{width:28,height:28,borderRadius:"50%",background:m.email===OWNER.email?"var(--gold)":"var(--gm)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:m.email===OWNER.email?"var(--gd)":"white",flexShrink:0}}>{m.name?.charAt(0)}</div>
                      <div>
                        <div style={{fontSize:13,fontWeight:600,color:"var(--gd)"}}>{m.name}</div>
                        {m.email===OWNER.email&&<div style={{fontSize:10,color:"var(--gold)",fontWeight:700}}>VP & Admin</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{padding:"14px 16px",fontFamily:"'DM Mono',monospace",fontSize:12,color:"var(--mt)"}}>{m.studentId||"—"}</td>
                  <td style={{padding:"14px 16px",fontSize:12,color:"var(--mt)"}}>{m.email||"—"}</td>
                  <td style={{padding:"14px 16px",fontSize:12,color:"var(--sl)"}}>{m.major||"—"}</td>
                  <td style={{padding:"14px 16px",fontFamily:"'DM Mono',monospace",fontSize:11,color:"var(--mt)",whiteSpace:"nowrap"}}>{m.joined||"—"}</td>
                  <td style={{padding:"14px 16px"}}><Badge color={m.payment==="Confirmed"?"green":"gold"}>{m.payment}</Badge></td>
                  <td style={{padding:"14px 16px"}}>
                    <div style={{display:"flex",gap:3}}>
                      {TRACKS.map(t=>{const s=m.progress?.[t]||"Not Started";const c=SM[s];return<span key={t} title={`${t}: ${s}`} style={{width:8,height:8,borderRadius:"50%",background:c.badge,border:`1px solid ${c.color}`,display:"inline-block"}}/>;  })}
                    </div>
                  </td>
                  <td style={{padding:"14px 16px"}}>
                    {m.email===OWNER.email ? (
                      <span style={{fontSize:11,color:"var(--mt)",fontStyle:"italic"}}>Owner</span>
                    ) : (
                      <button onClick={()=>toggle(m.id)} disabled={saving===m.id} style={{padding:"6px 12px",borderRadius:3,fontSize:11,fontWeight:700,cursor:"pointer",background:m.payment==="Confirmed"?"#fee2e2":"var(--gp)",color:m.payment==="Confirmed"?"#dc2626":"var(--gm)",border:"none",opacity:saving===m.id?.5:1}}>
                        {saving===m.id?"...":m.payment==="Confirmed"?"Revoke":"✓ Confirm"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length===0&&<div style={{textAlign:"center",padding:40,color:"var(--mt)"}}>No members match your search.</div>}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   FOOTER  — built by credit
───────────────────────────────────────── */
const Footer = ({ setPage }) => (
  <footer style={{background:"#080f0a",padding:"60px 5% 32px",borderTop:"1px solid rgba(255,255,255,.06)"}}>
    <div style={{maxWidth:1200,margin:"0 auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:32,paddingBottom:40,borderBottom:"1px solid rgba(255,255,255,.07)",marginBottom:28}}>
        <div style={{maxWidth:300}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
            <Logo size={30}/><span style={{fontFamily:"'Playfair Display',serif",fontSize:14,fontWeight:700,color:"white"}}>TIU Data Science & Analytics</span>
          </div>
          <p style={{fontSize:13,lineHeight:1.6,color:"rgba(255,255,255,.3)",marginBottom:16}}>A student-led academic community at Tokyo International University dedicated to data, AI, and machine learning.</p>
          {/* Builder credit */}
          <div style={{padding:"10px 14px",background:"rgba(201,168,76,.08)",border:"1px solid rgba(201,168,76,.2)",borderRadius:4}}>
            <div style={{fontSize:10,color:"rgba(255,255,255,.3)",letterSpacing:1.5,textTransform:"uppercase",marginBottom:4}}>Website</div>
            <div style={{fontSize:12,color:"var(--goldl)",fontWeight:600}}>Designed & Built by</div>
            <div style={{fontSize:13,color:"white",fontWeight:700}}>Payel Jannat Maliha</div>
            <div style={{fontSize:11,color:"rgba(255,255,255,.4)"}}>Vice President · TIU-DSA</div>
          </div>
        </div>
        <div>
          <h4 style={{fontSize:10,fontWeight:600,letterSpacing:1.5,textTransform:"uppercase",color:"rgba(255,255,255,.3)",marginBottom:14}}>Navigate</h4>
          {["home","about","programs","events","projects","gallery","cohorts","join"].map(p=>(
            <div key={p} style={{marginBottom:8}}>
              <button onClick={()=>setPage(p)} style={{color:"rgba(255,255,255,.45)",fontSize:13,cursor:"pointer",background:"none",border:"none",textTransform:"capitalize"}}>
                {p==="cohorts"?"Cohort Tracker":p}
              </button>
            </div>
          ))}
        </div>
        <div>
          <h4 style={{fontSize:10,fontWeight:600,letterSpacing:1.5,textTransform:"uppercase",color:"rgba(255,255,255,.3)",marginBottom:14}}>Contact</h4>
          <div style={{fontSize:13,color:"rgba(255,255,255,.45)",lineHeight:2}}>
            <div><strong style={{color:"rgba(255,255,255,.6)"}}>VP:</strong> Payel Jannat Maliha</div>
            <div>s24229555@al.tiu.ac.jp</div>
            <div style={{marginTop:8,color:"rgba(255,255,255,.3)"}}>TIU Ikebukuro Campus</div>
            <div style={{color:"rgba(255,255,255,.3)"}}>Tokyo, Japan</div>
          </div>
        </div>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
        <span style={{fontSize:12,color:"rgba(255,255,255,.18)"}}>© 2026 TIU Data Science & Analytics Club. All rights reserved.</span>
        <span style={{fontSize:12,color:"rgba(255,255,255,.18)",fontStyle:"italic"}}>Tokyo International University, Ikebukuro, Tokyo</span>
      </div>
    </div>
  </footer>
);

/* ─────────────────────────────────────────
   APP ROOT
───────────────────────────────────────── */
export default function App() {
  const [page,      setPage]      = useState("home");
  const [user,      setUser]      = useState(null);
  const [projectId, setProjectId] = useState(null);

  const handleRegister = (newUser) => {
    setUser({ ...newUser, isAdmin: newUser.email === OWNER.email });
  };

  const nav = (p) => { setPage(p); window.scrollTo(0,0); };

  return (
    <>
      <G/>
      <Nav page={page} setPage={nav} user={user} onSignOut={()=>setUser(null)}/>
      <main style={{minHeight:"100vh"}}>
        {page==="home"     && <Home       setPage={nav}/>}
        {page==="about"    && <About/>}
        {page==="programs" && <Programs   setPage={nav}/>}
        {page==="events"   && <Events/>}
        {page==="projects" && <ProjectsList setPage={nav} setProjectId={setProjectId}/>}
        {page==="project"  && <ProjectDetail projectId={projectId} setPage={nav}/>}
        {page==="gallery"  && <Gallery/>}
        {page==="cohorts"  && <Cohorts    user={user} setPage={nav}/>}
        {page==="join"     && <Join       onRegister={handleRegister}/>}
        {page==="admin"    && <Admin      user={user}/>}
      </main>
      <Footer setPage={nav}/>
    </>
  );
}
