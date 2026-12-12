'use client';
import { useState, useEffect, useRef, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const formatTime = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const IconBack = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>;
const IconChat = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>;
const IconRooms = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>;
const IconProfile = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
const IconOnline = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="3" fill="currentColor"></circle></svg>;

function Auth({ onSessionExpired }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [state, setState] = useState('');
  const [mode, setMode] = useState('login');
  const [expiredMsg, setExpiredMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const ages = Array.from({ length: 83 }, (_, i) => (i + 18).toString());
  const states = ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Gujarat', 'Uttar Pradesh', 'West Bengal', 'Rajasthan', 'Kerala', 'Punjab'];

  useEffect(() => {
    if (onSessionExpired) setExpiredMsg('Session expired. Please login again.');
  }, [onSessionExpired]);

  async function submitLogin() {
    setExpiredMsg(''); setErrorMsg('');
    if (!email || !password) return setErrorMsg('Access Denied: Email and Password are required.');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return setErrorMsg(error.message);
  }

  async function submitSignup() {
    setExpiredMsg(''); setErrorMsg('');
    if (!email || !password || !username || !age || !gender || !state) return setErrorMsg('Access Denied: All fields are required.');
    if (parseInt(age) < 18) return setErrorMsg('Access Denied: You must be at least 18 years old.');
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return setErrorMsg(error.message);
    if (data.user) {
      await supabase.from('profiles').insert({ id: data.user.id, username, gender, avatar_url: `AGE:${age},STATE:${state}` });
      alert('Account created! Please sign in.'); setMode('login');
    }
  }

  async function submitGuest() {
    setExpiredMsg(''); setErrorMsg('');
    if (!username || !age || !gender || !state) return setErrorMsg('Access Denied: All fields are required.');
    if (parseInt(age) < 18) return setErrorMsg('Access Denied: You must be at least 18 years old.');
    const guestId = `guest_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const guestEmail = `${guestId}@guest.local`; const guestPass = `pass_${guestId}`;
    const { data, error } = await supabase.auth.signUp({ email: guestEmail, password: guestPass });
    if (error) return setErrorMsg(error.message);
    if (data.user) {
      await supabase.from('profiles').insert({ id: data.user.id, username, gender, avatar_url: `AGE:${age},STATE:${state}` });
      localStorage.setItem('guest_email', guestEmail); localStorage.setItem('guest_pass', guestPass); localStorage.setItem('guest_login_time', Date.now().toString());
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">✦</div>
          <h1>{mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create Account' : 'Guest Signup'}</h1>
          <p>{mode === 'login' ? 'Enter your details to continue' : 'Fill details to start session'}</p>
        </div>
        {expiredMsg && <div className="msg-box expired">{expiredMsg}</div>}
        {errorMsg && <div className="msg-box error">{errorMsg}</div>}
        <div className="auth-form">
          {(mode === 'signup' || mode === 'guest') && (
            <>
              <div className="input-group"><input type="text" placeholder="Nickname" value={username} onChange={e => setUsername(e.target.value)} required /></div>
              <div className="input-row">
                <div className="input-group">
                  <select value={age} onChange={e => setAge(e.target.value)} required>
                    <option value="">Select Age</option>
                    {ages.map(a => <option key={a} value={a}>{a} years</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <select value={gender} onChange={e => setGender(e.target.value)} required>
                    <option value="">Select Gender</option>
                    <option value="male">Male</option><option value="female">Female</option><option value="gay">Gay</option><option value="lesbian">Lesbian</option>
                  </select>
                </div>
              </div>
              <div className="input-group">
                <select value={state} onChange={e => setState(e.target.value)} required>
                  <option value="">Select State</option>
                  {states.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </>
          )}
          {mode !== 'guest' && (
            <>
              <div className="input-group"><input type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} required /></div>
              <div className="input-group"><input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required /></div>
            </>
          )}
          <button className={`auth-submit ${mode === 'guest' ? 'guest' : ''}`} onClick={mode === 'login' ? submitLogin : mode === 'signup' ? submitSignup : submitGuest}>{mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Sign Up' : 'Start Guest Session'}</button>
          {mode === 'login' && <button className="auth-submit guest" onClick={() => setMode('guest')}>Continue as Guest</button>}
        </div>
        <div className="auth-footer">
          {mode !== 'login' ? (<><div className="divider">or</div><span>Already have an account? <button className="text-btn" onClick={() => setMode('login')}>Sign in</button></span></>) : (<><div className="divider">or</div><span>New here? <button className="text-btn" onClick={() => setMode('signup')}>Sign up</button></span></>)}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [session, setSession] = useState(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [tab, setTab] = useState('chats');
  const [me, setMe] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [dmId, setDmId] = useState(null);
  const [dmWith, setDmWith] = useState(null);
  const [dmMsgs, setDmMsgs] = useState([]);
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null); 
  const [dmsList, setDmsList] = useState([]);
  const [theme, setTheme] = useState('dark'); 
  const [isUploading, setIsUploading] = useState(false);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  const [hasNewMsg, setHasNewMsg] = useState(false);
  const [highlightedDm, setHighlightedDm] = useState(null);

  const bottomRef = useRef(null);
  const fileRef = useRef(null);
  const profilePicRef = useRef(null);
  const currentDmId = useRef(dmId); 

  useEffect(() => { currentDmId.current = dmId; }, [dmId]);

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'SIGNED_OUT') setSessionExpired(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // 1. PRESENCE TRACKING (ONLINE USERS)
  useEffect(() => {
    if (!session) return;
    const room = supabase.channel('online-users', { config: { presence: { key: session.user.id } } });
    room.on('presence', { event: 'sync' }, () => {
      const state = room.presenceState();
      const onlineIds = Object.keys(state);
      if (onlineIds.length > 0) {
        supabase.from('profiles').select('*').in('id', onlineIds).then(({ data }) => {
          setUsers(data ? data.filter(u => u.id !== session.user.id) : []);
        });
      } else {
        setUsers([]);
      }
    });
    room.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await room.track({ online_at: new Date().toISOString() });
      }
    });
    return () => { supabase.removeChannel(room); };
  }, [session]);

  useEffect(() => {
    if (!session) return;
    supabase.from('profiles').select('*').eq('id', session.user.id).single().then(({ data }) => setMe(data));
  }, [session]);

  useEffect(() => {
    if (!session) return;
    supabase.from('rooms').select('*').order('created_at').then(({ data }) => setRooms(data || []));
  }, [session]);

  // 2. REAL-TIME DM LIST & AUTO REFRESH
  useEffect(() => {
    if (!session) return;
    
    const loadDMs = () => {
      supabase.from('dms').select('*').or(`user_a.eq.${session.user.id},user_b.eq.${session.user.id}`).then(async ({ data }) => {
        if (!data) return;
        const withMessages = await Promise.all(data.map(async (dm) => {
          const { data: lastMsg } = await supabase.from('dm_messages').select('*').eq('dm_id', dm.id).order('created_at', { ascending: false }).limit(1).maybeSingle();
          return { ...dm, lastMsg };
        }));
        setDmsList(withMessages.sort((a, b) => {
          const tA = a.lastMsg ? new Date(a.lastMsg.created_at).getTime() : 0;
          const tB = b.lastMsg ? new Date(b.lastMsg.created_at).getTime() : 0;
          return tB - tA;
        }));
      });
    };
    
    loadDMs(); 
    
    const ch = supabase.channel('global-notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'dm_messages' }, (payload) => {
        loadDMs(); 
        const newMsg = payload.new;
        
        // Auto refresh if message is in the chat we are currently viewing
        if (newMsg.dm_id === currentDmId.current) {
          window.location.reload(); 
        }
        
        // Show red dot for other chats
        if (newMsg.sender_id !== session.user.id && newMsg.dm_id !== currentDmId.current) {
          setHasNewMsg(true);
          setHighlightedDm(newMsg.dm_id);
          setTimeout(() => setHighlightedDm(null), 3000);
        }
      }).subscribe();
      
    return () => supabase.removeChannel(ch);
  }, [session]);

  // 3. REAL-TIME ROOM MESSAGES
  useEffect(() => {
    if (!activeRoom) return;
    supabase.from('messages').select('*').eq('room_id', activeRoom.id).order('created_at').then(({ data }) => setMsgs(data || []));
    
    const ch = supabase.channel('room-live-' + activeRoom.id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${activeRoom.id}` }, 
        payload => setMsgs(m => [...m, payload.new])
      ).subscribe();
      
    return () => supabase.removeChannel(ch);
  }, [activeRoom]);

  // 4. REAL-TIME DM MESSAGES (INSIDE CHAT)
  useEffect(() => {
    if (!dmId) return;
    supabase.from('dm_messages').select('*').eq('dm_id', dmId).order('created_at').then(({ data }) => setDmMsgs(data || []));
    
    const ch = supabase.channel('dm-live-' + dmId)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'dm_messages', filter: `dm_id=eq.${dmId}` }, 
        payload => setDmMsgs(m => [...m, payload.new])
      ).subscribe();
      
    return () => supabase.removeChannel(ch);
  }, [dmId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, dmMsgs]);

  const filteredUsers = useMemo(() => {
    return users.filter(u => u.username?.toLowerCase().includes(search.toLowerCase()));
  }, [users, search]);

  async function openDM(otherId) {
    setSelectedUser(null); 
    setHasNewMsg(false);
    const a = session.user.id < otherId ? session.user.id : otherId;
    const b = session.user.id < otherId ? otherId : session.user.id;
    let { data } = await supabase.from('dms').select('*').eq('user_a', a).eq('user_b', b).maybeSingle();
    if (!data) { const ins = await supabase.from('dms').insert({ user_a: a, user_b: b }).select().single(); data = ins.data; }
    setActiveRoom(null); setDmId(data.id); setDmWith(users.find(u => u.id === otherId) || { username: 'User' });
    setIsMobileChatOpen(true);
  }

  async function uploadAvatar(e) {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploading(true);
    const path = `avatars/${session.user.id}-${Date.now()}.jpg`;
    const { error } = await supabase.storage.from('chat-images').upload(path, file);
    if (error) { alert(error.message); setIsUploading(false); return; }
    const publicUrl = supabase.storage.from('chat-images').getPublicUrl(path).data.publicUrl;
    await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', session.user.id);
    setMe(prev => ({ ...prev, avatar_url: publicUrl }));
    setIsUploading(false);
  }

  async function uploadImage() {
    if (!file) return null;
    const path = `${Date.now()}-${file.name.replace(/\s/g, '_')}`;
    const { error } = await supabase.storage.from('chat-images').upload(path, file);
    if (error) { alert(error.message); return null; }
    return supabase.storage.from('chat-images').getPublicUrl(path).data.publicUrl;
  }

  async function send() {
    if (!text.trim() && !file) return;
    const msgText = text;
    setText(''); 
    const image_url = await uploadImage();
    setFile(null); if (fileRef.current) fileRef.current.value = '';
    const newMsg = { id: Date.now().toString(), sender_id: session.user.id, content: msgText || null, image_url, created_at: new Date().toISOString() };
    
    if (dmId) {
      setDmMsgs(prev => [...prev, newMsg]);
      await supabase.from('dm_messages').insert({ dm_id: dmId, sender_id: session.user.id, content: msgText || null, image_url });
    } else if (activeRoom) {
      setMsgs(prev => [...prev, newMsg]);
      await supabase.from('messages').insert({ room_id: activeRoom.id, sender_id: session.user.id, content: msgText || null, image_url });
    }
  }

  async function createRoom() {
    const n = prompt('Room name?');
    if (n) { await supabase.from('rooms').insert({ name: n, created_by: session.user.id }); const { data } = await supabase.from('rooms').select('*').order('created_at'); setRooms(data || []); }
  }

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');
  const closeChat = () => { setIsMobileChatOpen(false); setActiveRoom(null); setDmId(null); };

  if (!session) return <Auth onSessionExpired={sessionExpired} />;
  const activeChat = dmId ? { name: dmWith?.username || 'Chat', avatar: dmWith?.avatar_url } : activeRoom ? { name: '#' + activeRoom.name, avatar: null } : null;

  const parseProfileDetails = (avatar_url) => {
    if (!avatar_url || avatar_url.startsWith('http')) return { age: 'N/A', state: 'N/A' };
    const match = avatar_url.match(/AGE:(\d+),STATE:([^,]+)/);
    return match ? { age: match[1], state: match[2] } : { age: 'N/A', state: 'N/A' };
  };

  return (
    <div className="app">
      <div className="app-body">
        <aside className="sidebar">
          <div className="sidebar-header">
            <div className="header-top">
              <h2>Messages</h2>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="theme-toggle" onClick={toggleTheme}>
                  {theme === 'dark' ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                  )}
                </button>
                {tab === 'chats' && <div className="online-count"><div className="online-dot-small"></div> {users.length} Online</div>}
              </div>
            </div>
            <div className="tabs">
              <button className={tab === 'chats' ? 'active' : ''} onClick={() => setTab('chats')}>Chats</button>
              <button className={tab === 'rooms' ? 'active' : ''} onClick={() => setTab('rooms')}>Rooms</button>
              <button className={tab === 'online' ? 'active' : ''} onClick={() => setTab('online')}>Online</button>
            </div>
            {tab === 'chats' && <input className="search" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />}
          </div>
          
          <div className="list">
            {tab === 'chats' && dmsList.map(dm => {
              const otherId = dm.user_a === session.user.id ? dm.user_b : dm.user_a;
              const otherUser = users.find(u => u.id === otherId) || { username: 'User', gender: '' };
              return (
                <div key={dm.id} className={`list-item ${dmId === dm.id ? 'active' : ''} ${highlightedDm === dm.id ? 'highlight' : ''}`} onClick={() => { setActiveRoom(null); setDmId(dm.id); setDmWith(otherUser); setIsMobileChatOpen(true); setHasNewMsg(false); }}>
                  <div className="avatar" onClick={(e) => { e.stopPropagation(); if(otherUser.id) setSelectedUser(otherUser); }}>
                    {otherUser.avatar_url && otherUser.avatar_url.startsWith('http') ? <img src={otherUser.avatar_url} alt="" /> : (otherUser.username?.[0]?.toUpperCase() || '?')}
                    {users.find(u => u.id === otherId) && <div className="online-dot"></div>}
                  </div>
                  <div className="item-text">
                    <div className="item-top"><div className="item-name">{otherUser.username}</div>{dm.lastMsg && <div className="item-time">{formatTime(dm.lastMsg.created_at)}</div>}</div>
                    <div className="item-sub">{dm.lastMsg ? (dm.lastMsg.image_url ? '📷 Photo' : dm.lastMsg.content) : 'No messages yet'}</div>
                  </div>
                </div>
              );
            })}

            {tab === 'online' && filteredUsers.map(u => (
              <div key={u.id} className="list-item" onClick={() => openDM(u.id)}>
                <div className="avatar" onClick={(e) => { e.stopPropagation(); setSelectedUser(u); }}>
                  {u.avatar_url && u.avatar_url.startsWith('http') ? <img src={u.avatar_url} alt="" /> : (u.username?.[0]?.toUpperCase() || '?')}
                  <div className="online-dot"></div>
                </div>
                <div className="item-text">
                  <div className="item-top"><div className="item-name">{u.username}</div></div>
                  <div className="item-sub">{u.gender}</div>
                </div>
              </div>
            ))}

            {tab === 'rooms' && (
              <>
                {rooms.map(r => (
                  <div key={r.id} className={`list-item ${activeRoom?.id === r.id ? 'active' : ''}`} onClick={() => { setDmId(null); setActiveRoom(r); setIsMobileChatOpen(true); }}>
                    <div className="avatar">#</div>
                    <div className="item-text"><div className="item-name">{r.name}</div></div>
                  </div>
                ))}
                <div className="list-item" onClick={createRoom} style={{ color: '#0a84ff' }}>
                  <div className="avatar">+</div><div className="item-text"><div className="item-name">New room</div></div>
                </div>
              </>
            )}
          </div>
          <div className="sidebar-footer">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="avatar" style={{ width: 32, height: 32 }} onClick={() => profilePicRef.current?.click()}>
                {me?.avatar_url && me.avatar_url.startsWith('http') ? <img src={me.avatar_url} alt="" /> : (me?.username?.[0]?.toUpperCase() || '?')}
              </div>
              <span>@{me?.username || 'me'} {isUploading && '...'}</span>
              <input type="file" ref={profilePicRef} hidden accept="image/*" onChange={uploadAvatar} />
            </div>
            <button onClick={() => supabase.auth.signOut()}>Sign out</button>
          </div>
        </aside>

        <main className={`chat ${isMobileChatOpen ? 'active' : ''}`}>
          {!activeChat ? (
            <div className="empty">Select a chat or room</div>
          ) : (
            <>
              <header className="chat-header">
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <button className="back-btn" onClick={closeChat}>
                    <IconBack />
                  </button>
                  <h3>{activeChat.name}</h3>
                </div>
              </header>
              <div className="messages">
                {(dmId ? dmMsgs : msgs).map(m => {
                  const mine = m.sender_id === session.user.id;
                  const other = users.find(u => u.id === m.sender_id);
                  return (
                    <div key={m.id} className={`bubble-row ${mine ? 'me' : ''}`}>
                      <div className={`bubble ${mine ? 'me' : 'them'}`}>
                        {!mine && <div style={{ fontSize: 11, color: '#0a84ff', marginBottom: 4 }}>{other?.username || 'User'}</div>}
                        {m.content}
                        {m.image_url && <img src={m.image_url} />}
                        <div className="t">{formatTime(m.created_at)}</div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>
              <div className="composer">
                <input type="file" ref={fileRef} accept="image/*" hidden onChange={e => setFile(e.target.files[0])} />
                <button className="icon-btn" onClick={() => fileRef.current?.click()}>📎</button>
                <input type="text" placeholder="iMessage" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
                <button className="send-btn" onClick={send}>↑</button>
              </div>
            </>
          )}
        </main>
      </div>

      <div className="mobile-dockbar">
        <button className={tab === 'online' ? 'active' : ''} onClick={() => { setTab('online'); closeChat(); }}>
          <IconOnline /> Online
        </button>
        <button className={tab === 'chats' ? 'active' : ''} onClick={() => { setTab('chats'); closeChat(); setHasNewMsg(false); }}>
          <IconChat /> Chats
          {hasNewMsg && <div className="nav-dot"></div>}
        </button>
        <button className={tab === 'rooms' ? 'active' : ''} onClick={() => { setTab('rooms'); closeChat(); }}>
          <IconRooms /> Rooms
        </button>
        <button className={tab === 'profile' ? 'active' : ''} onClick={() => { setTab('profile'); closeChat(); }}>
          <IconProfile /> Profile
        </button>
      </div>

      {tab === 'profile' && !isMobileChatOpen && (
        <div className="mobile-tab-profile" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: 'calc(100vh - 60px)', zIndex: 50, background: theme === 'dark' ? '#000' : '#f2f2f7' }}>
          <div style={{ position: 'absolute', top: 20, left: 20 }}>
             <button className="back-btn" onClick={() => { setTab('chats'); }}><IconBack /></button>
          </div>
          <div style={{ marginTop: '80px', textAlign: 'center' }}>
            <h2 style={{ marginBottom: '30px' }}>My Profile</h2>
            <div className="avatar" style={{ width: 120, height: 120, fontSize: 50, margin: '0 auto 20px' }} onClick={() => profilePicRef.current?.click()}>
              {me?.avatar_url && me.avatar_url.startsWith('http') ? <img src={me.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (me?.username?.[0]?.toUpperCase() || '?')}
              <input type="file" ref={profilePicRef} hidden accept="image/*" onChange={uploadAvatar} />
            </div>
            <h3>@{me?.username}</h3>
            <p style={{ color: '#8e8e93', marginTop: '5px' }}>Tap image to change profile photo</p>
            {isUploading && <p style={{ color: '#0a84ff', fontSize: '12px' }}>Uploading...</p>}
            
            <div style={{ marginTop: '40px', padding: '0 20px' }}>
              <button className="auth-submit" onClick={toggleTheme} style={{ background: 'rgba(128,128,128,0.2)', color: 'inherit', marginBottom: '15px' }}>
                Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode
              </button>
              <button className="auth-submit" onClick={() => supabase.auth.signOut()} style={{ background: '#ff453a' }}>
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-avatar">
              {selectedUser.avatar_url && selectedUser.avatar_url.startsWith('http') ? <img src={selectedUser.avatar_url} alt="" /> : (selectedUser.username?.[0]?.toUpperCase() || '?')}
            </div>
            <div className="modal-name">{selectedUser.username}</div>
            <div className="modal-details">
              {(() => {
                const d = parseProfileDetails(selectedUser.avatar_url);
                return <><div>Age: {d.age}</div><div>Gender: {selectedUser.gender}</div><div>State: {d.state}</div></>;
              })()}
            </div>
            <button className="modal-btn" onClick={() => openDM(selectedUser.id)}>Message</button>
            <button className="modal-btn close" onClick={() => setSelectedUser(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}