import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit, Sparkles, ArrowRight, Plus, Clock3, GitBranch, BookOpen,
  Lightbulb, History, Compass, Search, Menu, X, ChevronRight, RotateCcw,
  Send, Save, Trash2, LockKeyhole, CheckCircle2, CircleHelp, Layers3,
  TrendingUp, MessageCircle, PanelLeftClose, ExternalLink
} from 'lucide-react';

const starter = [
  {
    id: 'sample-arrays',
    title: 'Arrays and linked lists',
    topic: 'Computer science',
    createdAt: '2026-12-08T10:30:00.000Z',
    initial: 'I think arrays and linked lists are basically the same because both store multiple values.',
    current: 'Arrays store elements in contiguous memory, while linked lists connect nodes through references. Their trade-offs make them useful in different situations.',
    evidence: 'I compared how insertion works and noticed that linked lists can change links without shifting every later element.',
    change: 'I moved from focusing only on what both structures do to understanding how their underlying organisation changes the operations.',
    status: 'Revised understanding'
  },
  {
    id: 'sample-study',
    title: 'More study hours means better results?',
    topic: 'Learning habits',
    createdAt: '2026-12-06T14:00:00.000Z',
    initial: 'If I spend more hours studying, my marks should automatically improve.',
    current: 'Study quality, retrieval practice, breaks and revision strategy also matter. Time is only one part of effective learning.',
    evidence: 'I noticed that rereading for a long time did not help me recall as much as trying to explain the topic from memory.',
    change: 'I now distinguish time spent from what I can actually explain or apply.',
    status: 'Revised understanding'
  }
];

const STORAGE_KEY = 'mindtrace.v1.sessions';
const readSessions = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : starter;
  } catch { return starter; }
};
const dateLabel = (iso) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

function App() {
  const [sessions, setSessions] = useState(readSessions);
  const [page, setPage] = useState('home');
  const [activeId, setActiveId] = useState(sessions[0]?.id || null);
  const [mobileNav, setMobileNav] = useState(false);
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState('');
  const [draft, setDraft] = useState({ title: '', topic: 'Learning', initial: '', current: '', evidence: '', change: '' });
  const [chat, setChat] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [challenge, setChallenge] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions)), [sessions]);
  useEffect(() => {
    if (toast) { const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t); }
  }, [toast]);

  const active = sessions.find(s => s.id === activeId) || sessions[0];
  const filtered = useMemo(() => sessions.filter(s => `${s.title} ${s.topic} ${s.initial} ${s.current}`.toLowerCase().includes(query.toLowerCase())), [sessions, query]);

  const notify = (msg) => setToast(msg);
  const navigate = (next) => { setPage(next); setMobileNav(false); };
  const saveSession = (e) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.initial.trim()) { notify('Add a title and your starting thought first.'); return; }
    const item = { ...draft, id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: draft.current.trim() ? 'Revised understanding' : 'In progress' };
    setSessions(prev => [item, ...prev]);
    setActiveId(item.id);
    setDraft({ title: '', topic: 'Learning', initial: '', current: '', evidence: '', change: '' });
    setPage('rewind');
    notify('Your thought snapshot has been saved.');
  };
  const deleteSession = (id) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    if (activeId === id) setActiveId(sessions.find(s => s.id !== id)?.id || null);
    notify('Snapshot deleted from this browser.');
  };
  const sendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const text = chatInput.trim();
    setChat(prev => [...prev, { from: 'you', text }]);
    setChatInput('');
    const response = guideResponse(text);
    setTimeout(() => setChat(prev => [...prev, { from: 'guide', text: response }]), 250);
  };

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><BrainCircuit size={21}/></div><span>MINDTRACE</span><button className="icon-btn mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-label">YOUR THINKING SPACE</div>
      <nav>
        <NavButton icon={<Layers3 size={18}/>} label="Overview" active={page === 'home'} onClick={() => navigate('home')}/>
        <NavButton icon={<MessageCircle size={18}/>} label="Thinking room" active={page === 'thinking'} onClick={() => {setChat([]); navigate('thinking');}}/>
        <NavButton icon={<History size={18}/>} label="Thought rewind" active={page === 'rewind'} onClick={() => navigate('rewind')}/>
        <NavButton icon={<GitBranch size={18}/>} label="Thought connections" active={page === 'map'} onClick={() => navigate('map')}/>
        <NavButton icon={<Compass size={18}/>} label="Reflection challenge" active={page === 'challenge'} onClick={() => navigate('challenge')}/>
      </nav>
      <div className="sidebar-bottom">
        <div className="privacy-card"><LockKeyhole size={16}/><div><b>Your thoughts, your choice</b><span>Snapshots stay in this browser in this prototype.</span></div></div>
        <div className="profile"><div className="avatar">S</div><div><b>Student workspace</b><span>Personal space</span></div><span className="online-dot"/></div>
      </div>
    </aside>

    {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}
    <main className="main">
      <header className="topbar">
        <button className="icon-btn menu-toggle" onClick={() => setMobileNav(true)}><Menu size={20}/></button>
        <div className="breadcrumb">Workspace <ChevronRight size={14}/> <span>{pageTitle(page)}</span></div>
        <div className="top-actions"><span className="save-indicator"><span/> Saved locally</span><button className="avatar small">S</button></div>
      </header>

      <AnimatePresence mode="wait">
        <motion.div key={page} className="page-content" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.2}}>
          {page === 'home' && <Home sessions={sessions} onNew={() => navigate('new')} onOpen={(id) => {setActiveId(id);navigate('rewind');}} onNavigate={navigate} onDemo={() => setShowDemo(true)}/>}
          {page === 'new' && <NewThought draft={draft} setDraft={setDraft} onSubmit={saveSession} onCancel={() => navigate('home')}/>}
          {page === 'thinking' && <ThinkingRoom chat={chat} input={chatInput} setInput={setChatInput} onSend={sendChat} onCapture={() => navigate('new')}/>}
          {page === 'rewind' && <Rewind sessions={sessions} active={active} setActive={setActiveId} onDelete={deleteSession} onNew={() => navigate('new')}/>}
          {page === 'map' && <ThoughtMap sessions={sessions} onOpen={(id) => {setActiveId(id);navigate('rewind');}}/>}
          {page === 'challenge' && <Challenge active={active} challenge={challenge} setChallenge={setChallenge} answer={challengeAnswer} setAnswer={setChallengeAnswer}/>}
        </motion.div>
      </AnimatePresence>
      <footer className="footer"><span>© 2026 MINDTRACE</span><span>Designed to make thinking visible, not replace it.</span><button onClick={() => notify('Prototype feedback: tell us what felt useful or confusing.')}>Share feedback</button></footer>
    </main>
    {showDemo && <DemoModal onClose={() => setShowDemo(false)} onStart={() => {setShowDemo(false);setActiveId('sample-arrays');navigate('rewind');}}/>}
    <AnimatePresence>{toast && <motion.div className="toast" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:12}}><CheckCircle2 size={17}/>{toast}</motion.div>}</AnimatePresence>
  </div>;
}

function pageTitle(p) { return ({home:'Overview',new:'Capture a thought',thinking:'Thinking room',rewind:'Thought rewind',map:'Thought connections',challenge:'Reflection challenge'})[p] || 'Overview'; }
function NavButton({icon,label,active,onClick}) { return <button className={`nav-item ${active?'active':''}`} onClick={onClick}>{icon}<span>{label}</span>{active && <span className="nav-active"/>}</button>; }

function Home({sessions,onNew,onOpen,onNavigate,onDemo}) {
  const recent = sessions.slice(0,3);
  return <div className="page-wrap">
    <div className="welcome-row"><div><div className="eyebrow"><Sparkles size={14}/> A SPACE FOR YOUR IDEAS</div><h1>Your thinking,<br/><span>in motion.</span></h1><p className="lead">Not just what you learned. How your understanding got there.</p></div><div className="orb-wrap"><div className="orb"><div className="orb-core"/><i/><i/><i/></div><span className="orb-label">THOUGHTS CONNECT</span></div></div>
    <div className="hero-actions"><button className="primary-btn" onClick={onNew}><Plus size={17}/> Capture a thought <ArrowRight size={16}/></button><button className="secondary-btn" onClick={onDemo}><Sparkles size={16}/> Explore the demo</button></div>
    <div className="section-heading"><div><span className="eyebrow">YOUR SPACE</span><h2>A clearer view of your thinking</h2></div><span className="muted small-text">{sessions.length} saved snapshots</span></div>
    <div className="feature-grid">
      <FeatureCard icon={<History/>} title="Thought Rewind" desc="Compare what you thought then with what you understand now." action="Explore rewind" onClick={() => onNavigate('rewind')} accent="violet"/>
      <FeatureCard icon={<GitBranch/>} title="Thought connections" desc="See how saved ideas relate across different sessions." action="Explore map" onClick={() => onNavigate('map')} accent="cyan"/>
      <FeatureCard icon={<Compass/>} title="Reflection challenge" desc="Try applying an idea before asking AI for the answer." action="Try a challenge" onClick={() => onNavigate('challenge')} accent="amber"/>
    </div>
    <div className="section-heading recent-heading"><div><span className="eyebrow">RECENT SNAPSHOTS</span><h2>Your thinking trail</h2></div><button className="text-btn" onClick={() => onNavigate('rewind')}>View all <ArrowRight size={15}/></button></div>
    {recent.length ? <div className="recent-list">{recent.map(s => <button className="recent-item" key={s.id} onClick={() => onOpen(s.id)}><div className="recent-icon"><Lightbulb size={18}/></div><div className="recent-info"><b>{s.title}</b><span>{s.topic} · {dateLabel(s.createdAt)}</span></div><span className="status-pill">{s.status}</span><ChevronRight size={17} className="muted"/></button>)}</div> : <EmptyState title="Your thinking trail starts here" desc="Capture an initial thought to create your first snapshot." action="Capture a thought" onClick={onNew}/>}
    <div className="callout"><div className="callout-icon"><BrainCircuit/></div><div><b>AI should help you notice your thinking.</b><p>MINDTRACE keeps your ideas at the centre. You decide what to save, revisit and change.</p></div><button className="text-btn" onClick={() => onNavigate('thinking')}>Enter thinking room <ArrowRight size={15}/></button></div>
  </div>;
}

function FeatureCard({icon,title,desc,action,onClick,accent}) { return <button className={`feature-card ${accent}`} onClick={onClick}><div className="feature-icon">{icon}</div><b>{title}</b><p>{desc}</p><span>{action} <ArrowRight size={14}/></span></button>; }
function EmptyState({title,desc,action,onClick}) { return <div className="empty-state"><div className="empty-icon"><BrainCircuit/></div><b>{title}</b><p>{desc}</p><button className="secondary-btn" onClick={onClick}>{action}</button></div>; }

function NewThought({draft,setDraft,onSubmit,onCancel}) {
  const update = (k,v) => setDraft(d => ({...d,[k]:v}));
  return <div className="page-wrap narrow">
    <div className="eyebrow"><Lightbulb size={14}/> THOUGHT CAPTURE</div><h1>Start with what<br/><span>you think.</span></h1><p className="lead">Capture your current understanding in your own words. It doesn't need to be perfect.</p>
    <form className="form-panel" onSubmit={onSubmit}>
      <label>Thought title<input value={draft.title} onChange={e=>update('title',e.target.value)} placeholder="e.g. How do linked lists work?" required/></label>
      <label>Topic<select value={draft.topic} onChange={e=>update('topic',e.target.value)}><option>Learning</option><option>Computer science</option><option>Science</option><option>Creative thinking</option><option>Everyday decisions</option><option>Other</option></select></label>
      <label>Your starting thought <span className="label-note">What do you currently believe or understand?</span><textarea value={draft.initial} onChange={e=>update('initial',e.target.value)} placeholder="Write your current idea, assumption, question or explanation..." rows="5" required/></label>
      <label>What do you understand now? <span className="label-note">Optional — you can return to this later.</span><textarea value={draft.current} onChange={e=>update('current',e.target.value)} placeholder="Add your updated understanding when it changes..." rows="4"/></label>
      <label>What influenced the change? <span className="label-note">Optional</span><textarea value={draft.evidence} onChange={e=>update('evidence',e.target.value)} placeholder="A question, example, experiment, discussion or source..." rows="3"/></label>
      <label>What changed in your thinking? <span className="label-note">Optional</span><textarea value={draft.change} onChange={e=>update('change',e.target.value)} placeholder="Describe the difference between your earlier and current view..." rows="3"/></label>
      <div className="privacy-note"><LockKeyhole size={15}/> Your snapshot is stored locally in this browser in this prototype. You control what you write.</div>
      <div className="form-actions"><button type="button" className="secondary-btn" onClick={onCancel}>Cancel</button><button className="primary-btn" type="submit"><Save size={16}/> Save thought snapshot</button></div>
    </form>
  </div>;
}

function ThinkingRoom({chat,input,setInput,onSend,onCapture}) {
  return <div className="page-wrap narrow">
    <div className="eyebrow"><MessageCircle size={14}/> THINKING ROOM</div><h1>Let's explore,<br/><span>not rush.</span></h1><p className="lead">Share an idea or question. This guided demo uses reflective prompts to help you examine your own reasoning.</p>
    <div className="notice"><Sparkles size={17}/><span><b>Prototype mode:</b> This conversation uses built-in demonstration logic, not a connected AI model. You can still explore the interaction pattern.</span></div>
    <div className="chat-panel">
      <div className="chat-intro"><div className="ai-avatar"><BrainCircuit/></div><div><b>Thinking guide</b><span>Curious, supportive, non-judgemental</span></div><span className="live-tag">DEMO</span></div>
      <div className="chat-messages">
        {!chat.length && <div className="guide-welcome"><span className="guide-spark"><Sparkles/></span><h3>What are you thinking about?</h3><p>Start with an idea you believe, a concept you're unsure about, or a problem you're trying to understand.</p><div className="prompt-chips"><button onClick={()=>setInput('I think studying for longer always leads to better results.')}>Study habits</button><button onClick={()=>setInput('I think arrays and linked lists work in the same way.')}>Programming concept</button><button onClick={()=>setInput('I have an idea but I am not sure it will work.')}>An early idea</button></div></div>}
        {chat.map((m,i)=><div className={`message ${m.from}`} key={i}><div className="message-avatar">{m.from==='you'?'Y':<Sparkles size={14}/>}</div><div className="message-bubble"><span>{m.from==='you'?'YOUR THOUGHT':'THINKING GUIDE'}</span><p>{m.text}</p></div></div>)}
      </div>
      <form className="chat-input" onSubmit={onSend}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Share what you're thinking..." aria-label="Your thought"/><button className="send-btn" aria-label="Send thought"><Send size={17}/></button></form>
    </div>
    <div className="capture-row"><div><b>Want to revisit this later?</b><span>Save your own thought as a snapshot.</span></div><button className="secondary-btn" onClick={onCapture}><Save size={15}/> Capture a thought</button></div>
  </div>;
}
function guideResponse(t) {
  const lower=t.toLowerCase();
  if (lower.includes('study') || lower.includes('hour')) return "What makes you connect the number of hours with better results? Can you think of a time when you studied for a long time but did not remember much?";
  if (lower.includes('array') || lower.includes('linked')) return "You have noticed a similarity: both can hold collections of values. What might be different about how each structure reaches or inserts an element?";
  if (lower.includes('idea') || lower.includes('work')) return "Let's examine the idea before judging it. What assumption does it depend on, and what is one small way you could test that assumption?";
  if (lower.includes('because') || lower.includes('think')) return "What is the strongest reason supporting that view? What observation or example might challenge it?";
  return "Interesting starting point. What led you to that conclusion? Can you share one example, and one thing you're still uncertain about?";
}

function Rewind({sessions,active,setActive,onDelete,onNew}) {
  return <div className="page-wrap">
    <div className="eyebrow"><History size={14}/> SIGNATURE EXPERIENCE</div><h1>Thought <span>Rewind.</span></h1><p className="lead">Return to an earlier version of your understanding. Notice what changed — and what helped it change.</p>
    <div className="rewind-layout">
      <aside className="snapshot-list"><div className="list-head"><b>Saved snapshots</b><span>{sessions.length}</span></div>{sessions.map(s=><button key={s.id} className={`snapshot-choice ${active?.id===s.id?'selected':''}`} onClick={()=>setActive(s.id)}><span className="snapshot-dot"/><span><b>{s.title}</b><small>{dateLabel(s.createdAt)}</small></span><ChevronRight size={15}/></button>)}<button className="add-snapshot" onClick={onNew}><Plus size={15}/> New snapshot</button></aside>
      {active ? <div className="rewind-detail">
        <div className="detail-top"><div><span className="eyebrow">{active.topic.toUpperCase()} · {dateLabel(active.createdAt)}</span><h2>{active.title}</h2></div><button className="icon-btn danger" title="Delete snapshot" onClick={()=>onDelete(active.id)}><Trash2 size={17}/></button></div>
        <div className="compare-grid">
          <div className="thought-card before"><div className="thought-card-head"><span className="state-dot old"/>EARLIER THINKING</div><p>{active.initial}</p><span className="card-foot">Your starting point</span></div>
          <div className="compare-arrow"><ArrowRight/></div>
          <div className="thought-card after"><div className="thought-card-head"><span className="state-dot new"/>CURRENT UNDERSTANDING</div><p>{active.current || 'No updated understanding saved yet. You can add one by creating a new snapshot with both versions.'}</p><span className="card-foot">Your latest perspective</span></div>
        </div>
        <div className="change-panel"><div className="change-heading"><Sparkles size={17}/><b>The shift in your thinking</b></div><p>{active.change || 'You have captured an earlier thought. Add a reflection about what changed to make the evolution visible.'}</p></div>
        <div className="evidence-panel"><div><Lightbulb size={17}/><b>What influenced the change?</b></div><p>{active.evidence || 'No influence or evidence has been added to this snapshot yet.'}</p></div>
        <div className="rewind-prompt"><RotateCcw size={18}/><div><b>Revisit this thought</b><p>Can you explain your current understanding without looking at the saved version? What would you investigate next?</p></div></div>
      </div> : <EmptyState title="No snapshots yet" desc="Capture a thought to begin your rewind journey." action="Create first snapshot" onClick={onNew}/>}
    </div>
  </div>;
}

function ThoughtMap({sessions,onOpen}) {
  return <div className="page-wrap">
    <div className="eyebrow"><GitBranch size={14}/> YOUR IDEAS, CONNECTED</div><h1>Thought <span>connections.</span></h1><p className="lead">A simple view of the ideas you've chosen to save. Connections are suggestions to explore, not claims about your mind.</p>
    <div className="map-panel"><div className="map-legend"><span><i className="legend-dot violet"/> Learning</span><span><i className="legend-dot cyan"/> Computer science</span><span><i className="legend-dot amber"/> Other topics</span></div>
      {sessions.length ? <div className="node-field"><svg className="map-lines" viewBox="0 0 800 360" preserveAspectRatio="none"><path d="M130 110 C270 20 300 180 420 130 S620 40 680 150"/><path d="M130 110 C240 280 340 300 420 130"/><path d="M420 130 C500 250 570 270 680 150"/></svg>{sessions.slice(0,6).map((s,i)=><button key={s.id} className={`thought-node node-${i%6}`} onClick={()=>onOpen(s.id)}><span className="node-glow"/><b>{s.title}</b><small>{s.topic}</small></button>)}</div> : <EmptyState title="No ideas to connect yet" desc="Save a few thought snapshots to see them here." action="Go to overview" onClick={()=>onOpen(null)}/>}
      <div className="map-caption"><Sparkles size={15}/> Demo visual: nodes represent saved snapshots. The current prototype does not infer semantic relationships automatically.</div>
    </div>
    <div className="section-heading"><div><span className="eyebrow">SAVED IDEAS</span><h2>Explore a thought</h2></div></div>
    <div className="recent-list">{sessions.map(s=><button className="recent-item" key={s.id} onClick={()=>onOpen(s.id)}><div className="recent-icon"><Lightbulb size={18}/></div><div className="recent-info"><b>{s.title}</b><span>{s.topic} · {dateLabel(s.createdAt)}</span></div><ChevronRight size={17}/></button>)}</div>
  </div>;
}

function Challenge({active,challenge,setChallenge,answer,setAnswer}) {
  const [revealed,setRevealed] = useState(false);
  const prompt = active?.title.toLowerCase().includes('array') ? 'A collection needs frequent insertions near the beginning. Which data structure would you consider, and what trade-off would you check before choosing it?' : 'Think of a topic you recently learned. What is one new situation where you could apply that understanding, and what might make the situation different?';
  return <div className="page-wrap narrow">
    <div className="eyebrow"><Compass size={14}/> APPLY YOUR UNDERSTANDING</div><h1>Think beyond<br/><span>the answer.</span></h1><p className="lead">A reflection challenge invites you to use what you already understand in a new situation.</p>
    <div className="challenge-card"><div className="challenge-top"><span><Sparkles size={16}/> YOUR CHALLENGE</span><span className="difficulty">REFLECTION</span></div><h2>{challenge || prompt}</h2><p>Try to explain your reasoning in your own words before consulting an AI or reference.</p><textarea rows="6" value={answer} onChange={e=>{setAnswer(e.target.value);setRevealed(false);}} placeholder="Start with your reasoning..."/><div className="challenge-actions"><button className="secondary-btn" onClick={()=>{setChallenge(prompt);setAnswer('');setRevealed(false);}}><RotateCcw size={15}/> Reset</button><button className="primary-btn" onClick={()=>setRevealed(true)} disabled={!answer.trim()}>Review my reasoning <ArrowRight size={15}/></button></div>{revealed && <div className="self-review"><b>Pause and review</b><p>Did you explain why your choice fits? Did you identify a trade-off or limitation? What evidence would help you check your reasoning?</p><span>This prototype offers reflection prompts, not an automated assessment of your answer.</span></div>}</div>
    <div className="privacy-note"><LockKeyhole size={15}/> Your response is not graded or judged. The purpose is to practise explaining your own reasoning.</div>
  </div>;
}

function DemoModal({onClose,onStart}) {
  return <div className="modal-backdrop" onMouseDown={onClose}><motion.div className="demo-modal" onMouseDown={e=>e.stopPropagation()} initial={{opacity:0,scale:.97}} animate={{opacity:1,scale:1}}><button className="icon-btn modal-close" onClick={onClose}><X/></button><div className="eyebrow"><Sparkles size={14}/> A 30-SECOND TOUR</div><h2>See the journey,<br/><span>not just the answer.</span></h2><p>MINDTRACE invites students to save what they think, return to earlier snapshots and describe how their understanding changed.</p><div className="demo-steps"><div><span>01</span><b>Capture</b><small>Save an honest starting point.</small></div><div><span>02</span><b>Explore</b><small>Question and investigate.</small></div><div><span>03</span><b>Rewind</b><small>Compare your thinking over time.</small></div></div><button className="primary-btn full" onClick={onStart}>Explore Thought Rewind <ArrowRight size={16}/></button></motion.div></div>;
}

export default App;
