import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:8000";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@400;500;600&display=swap');`;

const CATEGORY_COLORS = {
  "Loans & Finance":             { bg: "#EEF2FF", accent: "#4F46E5", icon: "💰" },
  "Women Entrepreneurs":         { bg: "#FDF2F8", accent: "#DB2777", icon: "👩" },
  "Manufacturing":               { bg: "#FFF7ED", accent: "#EA580C", icon: "🏭" },
  "Manufacturing & Industry":    { bg: "#FFF7ED", accent: "#EA580C", icon: "🏭" },
  "Skill Development":           { bg: "#F0FDF4", accent: "#16A34A", icon: "📚" },
  "Training & Skill Development":{ bg: "#F0FDF4", accent: "#16A34A", icon: "📚" },
  "Rural & Agriculture":         { bg: "#FEFCE8", accent: "#CA8A04", icon: "🌱" },
  "Technology & Innovation":     { bg: "#F0F9FF", accent: "#0284C7", icon: "💡" },
  "General Support":             { bg: "#F5F3FF", accent: "#7C3AED", icon: "🤝" },
};
const DC = { bg: "#F9FAFB", accent: "#374151", icon: "📌" };
const cc = (n) => CATEGORY_COLORS[n] || DC;

const GOALS = [
  { id:"start",  icon:"🚀", label:"Start a new business" },
  { id:"loan",   icon:"💰", label:"Get a loan or funding" },
  { id:"expand", icon:"📈", label:"Expand existing business" },
  { id:"women",  icon:"👩", label:"Women entrepreneur support" },
  { id:"rural",  icon:"🌱", label:"Rural or agriculture business" },
  { id:"skill",  icon:"📚", label:"Skill development & training" },
];

const GOAL_QUESTIONS = {
  start: [
    { key:"business_idea", text:"What kind of business do you want to start?",      options:["Manufacturing unit","Service business","Tech startup","Food & beverage","Retail shop","Handicraft / Artisan","Other"] },
    { key:"category",      text:"Which category do you belong to?",                 options:["General","SC / ST","OBC","Minority","Women","Ex-serviceman","Differently abled"] },
    { key:"location",      text:"Where will your business be located?",              options:["Urban city","Small town","Rural / Village"] },
    { key:"investment",    text:"How much are you planning to invest?",              options:["Under ₹1 lakh","₹1–10 lakh","₹10–25 lakh","₹25 lakh–1 crore","Above ₹1 crore"] },
    { key:"experience",    text:"Do you have prior business or work experience?",    options:["No experience","Some work experience","Industry experience","Previously ran a business"] },
  ],
  loan: [
    { key:"loan_purpose",    text:"What do you need the loan for?",                  options:["Start new business","Buy equipment/machinery","Working capital","Expand business","Export finance","Other"] },
    { key:"business_size",   text:"What is your business size?",                     options:["Micro (under ₹1Cr turnover)","Small (₹1–10Cr turnover)","Medium (₹10–50Cr turnover)","Not started yet"] },
    { key:"loan_amount",     text:"How much loan do you need?",                      options:["Under ₹5 lakh","₹5–25 lakh","₹25 lakh–1 crore","Above ₹1 crore"] },
    { key:"collateral",      text:"Do you have collateral to offer?",                options:["Yes, I have property/assets","Partial collateral","No collateral at all"] },
    { key:"msme_registered", text:"Is your business MSME registered?",               options:["Yes, registered","No, but I can register","Not applicable"] },
  ],
  expand: [
    { key:"expansion_type",  text:"What kind of expansion are you planning?",        options:["Buy new machinery","Open new location","Enter export market","Go digital / e-commerce","Hire more people","Other"] },
    { key:"business_age",    text:"How long has your business been running?",        options:["Less than 1 year","1–3 years","3–5 years","More than 5 years"] },
    { key:"turnover",        text:"What is your current annual turnover?",           options:["Under ₹10 lakh","₹10–50 lakh","₹50 lakh–1 crore","Above ₹1 crore"] },
    { key:"sector",          text:"What sector is your business in?",                options:["Manufacturing","Service","Agriculture","Technology","Retail","Other"] },
    { key:"msme_registered", text:"Is your business MSME registered?",               options:["Yes","No, but planning to","No"] },
  ],
  women: [
    { key:"stage",          text:"What stage is your business at?",                  options:["Just an idea","Planning to start","Recently started (under 1yr)","Running for 1+ years","Looking to expand"] },
    { key:"sector",         text:"What sector interests you?",                       options:["Manufacturing","Service","Food & beverage","Handicraft / Textiles","Technology","Beauty & wellness","Other"] },
    { key:"location",       text:"Where are you located?",                           options:["Urban city","Small town","Rural / Village"] },
    { key:"support_needed", text:"What kind of support are you looking for?",        options:["Loan / Funding","Training & skills","Marketing support","Raw material access","All of the above"] },
    { key:"investment",     text:"What is your investment capacity?",                options:["Under ₹1 lakh","₹1–10 lakh","₹10–25 lakh","Above ₹25 lakh"] },
  ],
  rural: [
    { key:"business_type",  text:"What kind of rural business are you planning?",    options:["Crop farming","Animal husbandry / Dairy","Food processing","Handicraft / Cottage industry","Agri-equipment","Other"] },
    { key:"region",         text:"Which region of India are you in?",                options:["North India","South India","East India","West India","North-East India","Central India"] },
    { key:"support_needed", text:"What support do you need?",                        options:["Loan / Credit","Equipment / Tools","Training","Market linkage","Storage / Cold chain"] },
    { key:"land",           text:"Do you own agricultural land?",                    options:["Yes, own land","Leased land","No land"] },
    { key:"income",         text:"What is your annual household income?",            options:["Under ₹1 lakh","₹1–3 lakh","₹3–5 lakh","Above ₹5 lakh"] },
  ],
  skill: [
    { key:"skill_area",    text:"What skill area are you interested in?",            options:["Technical / Engineering","Digital / IT","Business management","Handicraft / Traditional art","Agriculture skills","Beauty & wellness","Other"] },
    { key:"education",     text:"What is your current education level?",             options:["Below 8th standard","8th–10th standard","10th–12th standard","Graduate","Post-graduate"] },
    { key:"employment",    text:"What is your current employment status?",           options:["Unemployed","Employed (looking to upskill)","Self-employed","Student"] },
    { key:"age_group",     text:"What is your age group?",                          options:["15–25 years","26–35 years","36–45 years","Above 45 years"] },
    { key:"training_type", text:"What type of training do you prefer?",              options:["Short-term course (under 3 months)","Certificate program","Apprenticeship","Online / Remote","Any format"] },
  ],
};

const css = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #f5f3ef; font-family: 'DM Sans', sans-serif; min-height: 100vh; }
  .app { max-width: 800px; margin: 0 auto; padding: 48px 24px 80px; }

  /* Hero */
  .hero { margin-bottom: 36px; }
  .hero-flag { display: flex; gap: 4px; margin-bottom: 16px; }
  .flag-stripe { height: 4px; border-radius: 2px; width: 32px; }
  .hero h1 { font-family: 'Instrument Serif', serif; font-size: 42px; font-weight: 400; color: #1a1a2e; line-height: 1.15; }
  .hero h1 span { color: #e07b39; font-style: italic; }
  .hero p { margin-top: 10px; font-size: 15px; color: #6b6b6b; }

  /* Main feature cards */
  .main-features { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 12px; }
  .main-card { background: #fff; border-radius: 20px; padding: 28px; border: 1.5px solid #ebe8e2; cursor: pointer; transition: all 0.2s; position: relative; overflow: hidden; }
  .main-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.1); border-color: #e07b39; }
  .main-card.active { border-color: #e07b39; box-shadow: 0 4px 16px rgba(224,123,57,0.15); }
  .main-card-icon { font-size: 36px; margin-bottom: 12px; }
  .main-card-title { font-family: 'Instrument Serif', serif; font-size: 22px; color: #1a1a2e; margin-bottom: 6px; }
  .main-card-desc { font-size: 13px; color: #888; line-height: 1.5; }
  .main-card-badge { position: absolute; top: 16px; right: 16px; background: #fff3ed; color: #e07b39; font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 6px; letter-spacing: 0.04em; }

  /* Tools section */
  .tools-label { font-size: 11px; font-weight: 500; color: #bbb; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 10px; margin-top: 24px; }
  .tools-row { display: flex; gap: 10px; }
  .tool-btn { flex: 1; display: flex; align-items: center; gap: 8px; padding: 12px 16px; background: #fff; border: 1.5px solid #ebe8e2; border-radius: 14px; cursor: pointer; transition: all 0.18s; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500; color: #555; }
  .tool-btn:hover { border-color: #e07b39; color: #1a1a2e; background: #fff8f4; }
  .tool-btn.active { border-color: #e07b39; color: #e07b39; background: #fff8f4; }
  .tool-icon { font-size: 18px; }

  /* Content area */
  .content { margin-top: 20px; }
  .card { background: #fff; border-radius: 20px; padding: 28px; border: 1px solid #ebe8e2; }
  .card-header { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
  .card-header-icon { font-size: 24px; }
  .card-header-title { font-family: 'Instrument Serif', serif; font-size: 22px; color: #1a1a2e; }
  .back-btn { background: #f0ede7; color: #1a1a2e; border: none; padding: 8px 14px; font-size: 13px; border-radius: 10px; cursor: pointer; font-family: 'DM Sans', sans-serif; font-weight: 500; transition: all 0.15s; }
  .back-btn:hover { background: #e5e0d8; }

  /* Form */
  .label { font-size: 12px; font-weight: 500; color: #999; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 8px; }
  input[type=text], textarea, select { width: 100%; padding: 13px 16px; border-radius: 12px; border: 1.5px solid #e8e4de; font-family: 'DM Sans', sans-serif; font-size: 15px; color: #1a1a2e; background: #faf9f7; outline: none; transition: border 0.15s; resize: vertical; }
  input[type=text]:focus, textarea:focus, select:focus { border-color: #e07b39; background: #fff; }
  .hint { font-size: 13px; color: #999; margin-top: 4px; }
  .btn { display: inline-flex; align-items: center; gap: 8px; padding: 13px 28px; background: #1a1a2e; color: #fff; border: none; border-radius: 12px; font-family: 'DM Sans', sans-serif; font-size: 15px; font-weight: 500; cursor: pointer; transition: all 0.18s; margin-top: 16px; }
  .btn:hover { background: #e07b39; }
  .btn:disabled { background: #ccc; cursor: not-allowed; }
  .btn-sm { padding: 8px 16px; font-size: 13px; margin-top: 0; }
  .btn-outline { background: transparent; color: #1a1a2e; border: 1.5px solid #1a1a2e; }
  .btn-outline:hover { background: #1a1a2e; color: #fff; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 14px; }
  .field { display: flex; flex-direction: column; gap: 6px; }
  .divider { height: 1px; background: #ebe8e2; margin: 20px 0; }

  /* Result */
  .result-box { margin-top: 24px; background: #faf9f7; border-radius: 16px; padding: 24px; border-left: 4px solid #e07b39; }
  .result-label { font-size: 11px; font-weight: 500; color: #e07b39; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 12px; }
  .result-text { font-size: 15px; color: #2d2d2d; line-height: 1.75; white-space: pre-wrap; }
  .source-tag { display: inline-block; font-size: 12px; background: #f0ede7; color: #888; padding: 4px 10px; border-radius: 6px; margin-top: 12px; margin-right: 6px; }

  /* Loading */
  .loading-dots { display: inline-flex; gap: 4px; align-items: center; }
  .dot { width: 6px; height: 6px; border-radius: 50%; background: #fff; animation: bounce 1.2s infinite; }
  .dot:nth-child(2) { animation-delay: 0.2s; }
  .dot:nth-child(3) { animation-delay: 0.4s; }
  @keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-4px)} }
  .loading-text { color: #999; font-size: 14px; text-align: center; padding: 40px; }

  /* Browse */
  .cat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 4px; }
  .cat-card { border-radius: 16px; padding: 20px; cursor: pointer; transition: all 0.18s; border: 1.5px solid transparent; }
  .cat-card:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.1); }
  .cat-icon { font-size: 28px; margin-bottom: 8px; }
  .cat-name { font-size: 15px; font-weight: 500; color: #1a1a2e; }
  .cat-count { font-size: 13px; color: #999; margin-top: 2px; }
  .scheme-item { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; background: #faf9f7; border-radius: 12px; margin-bottom: 8px; border: 1px solid #ebe8e2; transition: all 0.15s; }
  .scheme-item:hover { border-color: #e07b39; background: #fff8f4; }
  .scheme-item-name { font-size: 14px; font-weight: 500; color: #1a1a2e; }
  .detail-header { padding: 22px; border-radius: 14px; margin-bottom: 20px; }
  .detail-name { font-size: 20px; font-weight: 600; color: #fff; line-height: 1.3; }
  .detail-cat-label { font-size: 13px; color: rgba(255,255,255,0.8); margin-top: 5px; }
  .detail-body { font-size: 15px; color: #374151; line-height: 1.8; white-space: pre-wrap; }

  /* Wizard */
  .goal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 4px; }
  .goal-card { padding: 20px; background: #faf9f7; border-radius: 14px; border: 1.5px solid #ebe8e2; cursor: pointer; transition: all 0.18s; text-align: center; }
  .goal-card:hover { border-color: #e07b39; background: #fff8f4; }
  .goal-icon { font-size: 32px; margin-bottom: 8px; }
  .goal-label { font-size: 14px; font-weight: 500; color: #1a1a2e; }
  .goal-badge { display: inline-flex; align-items: center; gap: 6px; background: #fff3ed; color: #e07b39; border-radius: 8px; padding: 6px 12px; font-size: 13px; font-weight: 500; margin-bottom: 16px; }
  .progress-bar { display: flex; gap: 5px; margin-bottom: 6px; }
  .progress-seg { height: 4px; flex: 1; border-radius: 2px; background: #ebe8e2; transition: background 0.3s; }
  .progress-seg.done { background: #e07b39; }
  .q-step { font-size: 12px; color: #999; margin-bottom: 20px; }
  .question-box { background: #faf9f7; border-radius: 16px; padding: 24px; border: 1px solid #ebe8e2; }
  .question-text { font-size: 17px; font-weight: 500; color: #1a1a2e; margin-bottom: 16px; line-height: 1.4; }
  .answer-options { display: flex; flex-wrap: wrap; gap: 8px; }
  .answer-btn { padding: 10px 18px; border-radius: 10px; border: 1.5px solid #ebe8e2; background: #fff; font-size: 14px; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.15s; color: #1a1a2e; }
  .answer-btn:hover { border-color: #e07b39; color: #e07b39; background: #fff8f4; }
  .other-input { display: flex; gap: 8px; margin-top: 10px; }
  .other-input input { flex: 1; padding: 10px 14px; border-radius: 10px; border: 1.5px solid #e07b39; font-family: 'DM Sans', sans-serif; font-size: 14px; background: #fff; outline: none; }
  .wizard-nav { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
  .match-card { background: #faf9f7; border-radius: 14px; padding: 18px; margin-bottom: 12px; border: 1.5px solid #ebe8e2; transition: all 0.15s; }
  .match-card:hover { border-color: #e07b39; }
  .match-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; gap: 12px; }
  .match-name { font-size: 15px; font-weight: 500; color: #1a1a2e; }
  .match-pct { font-size: 12px; font-weight: 600; color: #fff; background: #138808; padding: 3px 10px; border-radius: 20px; white-space: nowrap; }
  .match-reason { font-size: 13px; color: #666; line-height: 1.6; }
  .match-benefit { font-size: 13px; color: #e07b39; margin-top: 6px; font-weight: 500; }
  .match-actions { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }

  @media(max-width:600px) {
    .main-features, .grid2, .cat-grid, .goal-grid { grid-template-columns: 1fr; }
    .tools-row { flex-wrap: wrap; }
    .hero h1 { font-size: 32px; }
  }
`;

function Dots({ label }) {
  return <div className="loading-dots"><div className="dot"/><div className="dot"/><div className="dot"/><span style={{marginLeft:8}}>{label}</span></div>;
}

export default function App() {
  const [view, setView] = useState(null); // null=home, 'browse','wizard','search','simplify','eligibility'
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // Search
  const [query, setQuery] = useState("");

  // Simplify
  const [schemeText, setSchemeText] = useState("");

  // Eligibility
  const [eligText, setEligText] = useState("");
  const [profile, setProfile] = useState({ business_type:"", business_size:"micro", registered:"true", annual_turnover:"", sector:"service", loan_needed:"" });

  // Browse
  const [categories, setCategories] = useState([]);
  const [browsing, setBrowsing] = useState(false);
  const [selectedCat, setSelectedCat] = useState(null);
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [schemeDetail, setSchemeDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Wizard
  const [wStep, setWStep] = useState(0);
  const [wGoal, setWGoal] = useState(null);
  const [wAnswers, setWAnswers] = useState({});
  const [wResults, setWResults] = useState(null);
  const [otherText, setOtherText] = useState("");
  const [showOther, setShowOther] = useState(false);

  useEffect(() => {
    if (view === "browse" && categories.length === 0) {
      setBrowsing(true);
      axios.get(`${API}/schemes`)
        .then(r => { setCategories(r.data.categories || []); setBrowsing(false); })
        .catch(() => setBrowsing(false));
    }
  }, [view]);

  const openScheme = async (name, cat) => {
    setSelectedScheme({ name, cat });
    setSchemeDetail(null);
    setDetailLoading(true);
    try {
      const r = await axios.post(`${API}/search`, { query: name, top_k: 3 });
      setSchemeDetail(r.data.answer);
    } catch { setSchemeDetail("Could not load details."); }
    setDetailLoading(false);
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true); setResult(null);
    try {
      const r = await axios.post(`${API}/search`, { query, top_k: 5 });
      setResult({ answer: r.data.answer, sources: r.data.sources });
    } catch(e) { setResult({ answer:"Error: "+e.message }); }
    setLoading(false);
  };

  const handleSimplify = async () => {
    if (!schemeText.trim()) return;
    setLoading(true); setResult(null);
    try {
      const r = await axios.post(`${API}/simplify`, { scheme_text: schemeText });
      setResult({ answer: r.data.simplified });
    } catch(e) { setResult({ answer:"Error: "+e.message }); }
    setLoading(false);
  };

  const handleElig = async () => {
    if (!eligText.trim()) return;
    setLoading(true); setResult(null);
    try {
      const r = await axios.post(`${API}/eligibility`, {
        scheme_text: eligText,
        user_profile: { ...profile, registered: profile.registered === "true" }
      });
      setResult({ answer: r.data.eligible });
    } catch(e) { setResult({ answer:"Error: "+e.message }); }
    setLoading(false);
  };

  const currentQs = wGoal ? GOAL_QUESTIONS[wGoal] : [];
  const goalObj = GOALS.find(g => g.id === wGoal);

  const submitAnswer = async (key, value) => {
    const ans = { ...wAnswers, [key]: value };
    setWAnswers(ans);
    setShowOther(false); setOtherText("");
    const next = wStep + 1;
    setWStep(next);
    if (next > currentQs.length) {
      setLoading(true);
      try {
        const r = await axios.post(`${API}/wizard`, { goal: goalObj?.label, answers: ans });
        setWResults(r.data);
      } catch { setWResults({ matched_schemes: [] }); }
      setLoading(false);
    }
  };

  const goBack = () => {
    if (wStep > 1) {
      const prev = wStep - 1;
      const key = currentQs[prev - 1]?.key;
      if (key) { const a = {...wAnswers}; delete a[key]; setWAnswers(a); }
      setWStep(prev);
    } else { resetWizard(); }
    setShowOther(false); setOtherText("");
  };

  const resetWizard = () => { setWStep(0); setWGoal(null); setWAnswers({}); setWResults(null); setShowOther(false); setOtherText(""); };

  const goHome = () => { setView(null); setResult(null); setSelectedCat(null); setSelectedScheme(null); resetWizard(); };
  const openView = (v) => { setView(v); setResult(null); };

  const TOOLS = [
    { id:"search",      icon:"🔍", label:"Search" },
    { id:"simplify",    icon:"📝", label:"Simplify" },
    { id:"eligibility", icon:"✅", label:"Check Eligibility" },
  ];

  return (
    <>
      <style>{FONTS}{css}</style>
      <div className="app">

        {/* Hero */}
        <div className="hero">
          <div className="hero-flag">
            <div className="flag-stripe" style={{background:"#FF9933"}}/>
            <div className="flag-stripe" style={{background:"#fff",border:"1px solid #ddd"}}/>
            <div className="flag-stripe" style={{background:"#138808"}}/>
          </div>
          <h1>India's schemes,<br/><span>made simple.</span></h1>
          <p>Find, understand, and check your eligibility for government schemes — powered by AI.</p>
        </div>

        {/* Main feature cards — always visible */}
        <div className="main-features">
          <div className={`main-card ${view==="browse"?"active":""}`} onClick={() => openView("browse")}>
            <div className="main-card-badge">BROWSE</div>
            <div className="main-card-icon">📋</div>
            <div className="main-card-title">All Schemes</div>
            <div className="main-card-desc">Explore all Indian government schemes organized by category</div>
          </div>
          <div className={`main-card ${view==="wizard"?"active":""}`} onClick={() => { openView("wizard"); resetWizard(); }}>
            <div className="main-card-badge">SMART</div>
            <div className="main-card-icon">🧙</div>
            <div className="main-card-title">Find My Scheme</div>
            <div className="main-card-desc">Answer a few questions — we'll match you to the right schemes</div>
          </div>
        </div>

        {/* Tools row */}
        <div className="tools-label">More tools</div>
        <div className="tools-row">
          {TOOLS.map(t => (
            <button key={t.id} className={`tool-btn ${view===t.id?"active":""}`}
              onClick={() => openView(t.id)}>
              <span className="tool-icon">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        {/* Content area */}
        {view && (
          <div className="content">
            <div className="card">

              {/* Header with back */}
              <div className="card-header">
                <button className="back-btn" onClick={goHome}>← Home</button>
                <span className="card-header-icon">
                  {view==="browse"?"📋":view==="wizard"?"🧙":view==="search"?"🔍":view==="simplify"?"📝":"✅"}
                </span>
                <span className="card-header-title">
                  {view==="browse"?"All Schemes":view==="wizard"?"Find My Scheme":view==="search"?"Search":view==="simplify"?"Simplify":"Check Eligibility"}
                </span>
              </div>

              {/* ── Search ── */}
              {view === "search" && (
                <div>
                  <div className="label">Ask about any scheme</div>
                  <input type="text" value={query} onChange={e=>setQuery(e.target.value)}
                    onKeyDown={e=>e.key==="Enter"&&handleSearch()}
                    placeholder="e.g. loan for small business, scheme for women entrepreneurs..."/>
                  <p className="hint">Press Enter or click Search</p>
                  <button className="btn" onClick={handleSearch} disabled={loading}>
                    {loading ? <Dots label="Searching"/> : "Search →"}
                  </button>
                  {result && (
                    <div className="result-box">
                      <div className="result-label">Result</div>
                      <div className="result-text">{result.answer}</div>
                      {result.sources?.map(s=><span key={s} className="source-tag">📄 {s}</span>)}
                    </div>
                  )}
                </div>
              )}

              {/* ── Simplify ── */}
              {view === "simplify" && (
                <div>
                  <div className="label">Paste scheme text</div>
                  <textarea value={schemeText} onChange={e=>setSchemeText(e.target.value)}
                    rows={6} placeholder="Paste any government scheme description here..."/>
                  <button className="btn" onClick={handleSimplify} disabled={loading}>
                    {loading ? <Dots label="Simplifying"/> : "Simplify →"}
                  </button>
                  {result && (
                    <div className="result-box">
                      <div className="result-label">Simplified</div>
                      <div className="result-text">{result.answer}</div>
                    </div>
                  )}
                </div>
              )}

              {/* ── Eligibility ── */}
              {view === "eligibility" && (
                <div>
                  <div className="label">Scheme description</div>
                  <textarea value={eligText} onChange={e=>setEligText(e.target.value)}
                    rows={4} placeholder="Paste the scheme you want to check eligibility for..."/>
                  <div className="divider"/>
                  <div className="label">Your profile</div>
                  <div className="grid2">
                    {[["business_type","Business type","e.g. tailoring shop"],
                      ["annual_turnover","Annual turnover","e.g. Rs. 5 lakh"],
                      ["loan_needed","Loan needed","e.g. Rs. 10 lakh"]].map(([k,l,p])=>(
                      <div key={k} className="field">
                        <span style={{fontSize:13,color:'#666'}}>{l}</span>
                        <input type="text" value={profile[k]} onChange={e=>setProfile({...profile,[k]:e.target.value})} placeholder={p}/>
                      </div>
                    ))}
                    <div className="field"><span style={{fontSize:13,color:'#666'}}>Business size</span>
                      <select value={profile.business_size} onChange={e=>setProfile({...profile,business_size:e.target.value})}>
                        <option value="micro">Micro</option><option value="small">Small</option><option value="medium">Medium</option>
                      </select>
                    </div>
                    <div className="field"><span style={{fontSize:13,color:'#666'}}>Sector</span>
                      <select value={profile.sector} onChange={e=>setProfile({...profile,sector:e.target.value})}>
                        <option value="service">Service</option><option value="manufacturing">Manufacturing</option>
                      </select>
                    </div>
                    <div className="field"><span style={{fontSize:13,color:'#666'}}>MSME Registered?</span>
                      <select value={profile.registered} onChange={e=>setProfile({...profile,registered:e.target.value})}>
                        <option value="true">Yes</option><option value="false">No</option>
                      </select>
                    </div>
                  </div>
                  <button className="btn" onClick={handleElig} disabled={loading}>
                    {loading ? <Dots label="Checking"/> : "Check eligibility →"}
                  </button>
                  {result && (
                    <div className="result-box">
                      <div className="result-label">Eligibility result</div>
                      <div className="result-text">{result.answer}</div>
                    </div>
                  )}
                </div>
              )}

              {/* ── Browse ── */}
              {view === "browse" && (
                <div>
                  {selectedScheme ? (
                    <div>
                      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:20}}>
                        <button className="back-btn" onClick={()=>setSelectedScheme(null)}>← Back</button>
                        <span style={{fontSize:13,color:'#999'}}>{cc(selectedScheme.cat).icon} {selectedScheme.cat}</span>
                      </div>
                      <div className="detail-header" style={{background:`linear-gradient(135deg, ${cc(selectedScheme.cat).accent}ee, ${cc(selectedScheme.cat).accent}99)`}}>
                        <div className="detail-name">{selectedScheme.name}</div>
                        <div className="detail-cat-label">{cc(selectedScheme.cat).icon} {selectedScheme.cat}</div>
                      </div>
                      {detailLoading
                        ? <div className="loading-text">Loading details...</div>
                        : <div className="detail-body">{schemeDetail}</div>
                      }
                      <div style={{display:'flex',gap:8,marginTop:20,flexWrap:'wrap'}}>
                        <button className="btn btn-sm" onClick={()=>{setEligText(selectedScheme.name); openView("eligibility");}}>Check eligibility →</button>
                        <button className="btn btn-outline btn-sm" onClick={()=>{setSchemeText(selectedScheme.name+" scheme"); openView("simplify");}}>Simplify →</button>
                      </div>
                    </div>
                  ) : selectedCat ? (
                    <div>
                      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:20}}>
                        <button className="back-btn" onClick={()=>setSelectedCat(null)}>← Back</button>
                        <span style={{fontSize:20}}>{cc(selectedCat.name).icon}</span>
                        <span style={{fontWeight:600,fontSize:17}}>{selectedCat.name}</span>
                      </div>
                      {selectedCat.schemes?.map((s,i) => (
                        <div key={i} className="scheme-item">
                          <span className="scheme-item-name">{s}</span>
                          <button className="btn btn-sm" style={{marginTop:0}} onClick={()=>openScheme(s, selectedCat.name)}>View →</button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    browsing ? <div className="loading-text">Loading schemes...</div> : (
                      <div className="cat-grid">
                        {categories.map(cat => {
                          const c = cc(cat.name);
                          return (
                            <div key={cat.name} className="cat-card" style={{background:c.bg}} onClick={()=>setSelectedCat(cat)}>
                              <div className="cat-icon">{c.icon}</div>
                              <div className="cat-name">{cat.name}</div>
                              <div className="cat-count">{cat.schemes?.length||0} schemes</div>
                            </div>
                          );
                        })}
                      </div>
                    )
                  )}
                </div>
              )}

              {/* ── Wizard ── */}
              {view === "wizard" && (
                <div>
                  {wStep === 0 && (
                    <>
                      <p style={{color:'#666',fontSize:14,marginBottom:16}}>Answer a few questions — we'll match you to the right schemes.</p>
                      <div className="goal-grid">
                        {GOALS.map(g => (
                          <div key={g.id} className="goal-card" onClick={()=>{setWGoal(g.id); setWStep(1);}}>
                            <div className="goal-icon">{g.icon}</div>
                            <div className="goal-label">{g.label}</div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {wStep >= 1 && wStep <= currentQs.length && !wResults && !loading && (
                    <>
                      <div className="wizard-nav">
                        <button className="back-btn" onClick={goBack}>← Back</button>
                        <div style={{flex:1}}>
                          <div className="progress-bar">
                            {currentQs.map((_,i) => <div key={i} className={`progress-seg ${i<wStep?"done":""}`}/>)}
                          </div>
                          <div className="q-step">Question {wStep} of {currentQs.length}</div>
                        </div>
                      </div>
                      <div className="goal-badge">{goalObj?.icon} {goalObj?.label}</div>
                      <div className="question-box">
                        <div className="question-text">{currentQs[wStep-1].text}</div>
                        <div className="answer-options">
                          {currentQs[wStep-1].options.filter(o=>o!=="Other").map(opt=>(
                            <button key={opt} className="answer-btn" onClick={()=>submitAnswer(currentQs[wStep-1].key, opt)}>{opt}</button>
                          ))}
                          {currentQs[wStep-1].options.includes("Other") && (
                            <button className="answer-btn" onClick={()=>setShowOther(!showOther)}>Other ✏️</button>
                          )}
                        </div>
                        {showOther && (
                          <div className="other-input">
                            <input type="text" value={otherText} onChange={e=>setOtherText(e.target.value)}
                              onKeyDown={e=>e.key==="Enter"&&otherText.trim()&&submitAnswer(currentQs[wStep-1].key, otherText.trim())}
                              placeholder="Type your answer and press Enter..." autoFocus/>
                            <button className="btn btn-sm" style={{marginTop:0}} disabled={!otherText.trim()}
                              onClick={()=>submitAnswer(currentQs[wStep-1].key, otherText.trim())}>Submit</button>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {loading && <div className="loading-text">🔍 Finding your matching schemes...</div>}

                  {wResults && (
                    <>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
                        <div>
                          <div style={{fontWeight:600,fontSize:17}}>{goalObj?.icon} Matched schemes</div>
                          <div style={{fontSize:13,color:'#999',marginTop:3}}>{wResults.matched_schemes?.length||0} schemes found</div>
                        </div>
                        <button className="btn btn-outline btn-sm" onClick={resetWizard}>Start over</button>
                      </div>
                      {wResults.matched_schemes?.length > 0 ? wResults.matched_schemes.map((s,i)=>(
                        <div key={i} className="match-card">
                          <div className="match-header">
                            <div className="match-name">{s.name}</div>
                            <div className="match-pct">{s.match_percent}% match</div>
                          </div>
                          <div className="match-reason">{s.reason}</div>
                          {s.benefit && <div className="match-benefit">✦ {s.benefit}</div>}
                          <div className="match-actions">
                            <button className="btn btn-sm" style={{marginTop:0}} onClick={()=>{setQuery(s.name); openView("search");}}>Learn more →</button>
                            <button className="btn btn-outline btn-sm" style={{marginTop:0}} onClick={()=>{setEligText(s.name); openView("eligibility");}}>Check eligibility</button>
                          </div>
                        </div>
                      )) : (
                        <div style={{textAlign:'center',padding:'32px 0',color:'#999'}}>
                          <div style={{fontSize:36,marginBottom:12}}>😕</div>
                          <div>No exact matches found. Try the Search tool.</div>
                          <button className="btn" style={{margin:'16px auto 0'}} onClick={resetWizard}>Try again</button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </>
  );
}