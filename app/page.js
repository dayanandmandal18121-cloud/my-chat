'use client';
import { useState, useEffect, useRef, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const formatTime = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function Auth({ onSessionExpired }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [gender, setGender] = useState('male');
  const [age, setAge] = useState('18');
  const [state, setState] = useState('Maharashtra');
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
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return setErrorMsg(error.message);
  }

  async function submitSignup() {
    setExpiredMsg(''); setErrorMsg('');
    if (parseInt(age) < 18) return setErrorMsg('You must be at least 18 years old.');
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return setErrorMsg(error.message);
    if (data.user) {
      await supabase.from('profiles').insert({ id: data.user.id, username, gender, avatar_url: `AGE:${age},STATE:${state}` });
      alert('Account created! Please sign in.'); setMode('login');
    }
  }

  async function submitGuest() {
    setExpiredMsg(''); setErrorMsg('');
    if (parseInt(age) < 18) return setErrorMsg('You must be at least 18 years old.');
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
              <div className="input-group"><input type="text" placeholder="Nickname" value={username} onChange={e => setUsername(e.target.value)} /></div>
              <div className="input-row">
                <div className="input-group"><select value={age} onChange={e => setAge(e.target.value)}>{ages.map(a => <option key={a} value={a}>{a} years</option>)}</select></div>
                <div className="input-group"><select value={gender} onChange={e => setGender(e.target.value)}><option value="male">Male</option><option value="female">Female</option><option value="gay">Gay</option><option value="lesbian">Lesbian</option></select></div>
              </div>
              <div className="input-group"><select value={state} onChange={e => setState(e.target.value)}>{states.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
            </>
          )}
          {mode !== 'guest' && (
            <>
              <div className="input-group"><input type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} /></div>
              <div className="input-group"><input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} /></div>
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

  const bottomRef = useRef(null);
  const fileRef = useRef(null);
  const isOnlineRef = useRef(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'SIGNED_OUT') setSessionExpired(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    if (!isOnlineRef.current) {
      supabase.from('profiles').update({ is_online: true }).eq('id', session.user.id).then();
      isOnlineRef.current = true;
    }
    const handleUnload = () => supabase.from('profiles').update({ is_online: false }).eq('id', session.user.id).then();
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      supabase.from('profiles').update({ is_online: false }).eq('id', session.user.id).then();
    };
  }, [session]);

  useEffect(() => {
    if (!session) return;
    const checkExpiry = setInterval(() => {
      const savedTime = localStorage.getItem('guest_login_time');
      if (savedTime && Date.now() - parseInt(savedTime) > 2 * 60 * 60 * 1000) {
        supabase.auth.signOut(); setSessionExpired(true);
        localStorage.removeItem('guest_email'); localStorage.removeItem('guest_pass'); localStorage.removeItem('guest_login_time');
      }
    }, 10000);
    return () => clearInterval(checkExpiry);
  }, [session]);

  useEffect(() => {
    if (!session) return;
    supabase.from('profiles').select('*').eq('id', session.user.id).single().then(({ data }) => setMe(data));
    const load = () => supabase.from('profiles').select('*').eq('is_online', true).neq('id', session.user.id).then(({ data }) => setUsers(data || []));
    load();
    const ch = supabase.channel('profiles-live').on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, load).subscribe();
    return () => supabase.removeChannel(ch);
  }, [session]);

  useEffect(() => {
    if (!session) return;
    supabase.from('rooms').select('*').order('created_at').then(({ data }) => setRooms(data || []));
  }, [session]);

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
    const ch = supabase.channel('dms-live').on('postgres_changes', { event: '*', schema: 'public', table: 'dm_messages' }, loadDMs).subscribe();
    return () => supabase.removeChannel(ch);
  }, [session]);

  useEffect(() => {
    if (!activeRoom) return;
    supabase.from('messages').select('*').eq('room_id', activeRoom.id).order('created_at').then(({ data }) => setMsgs(data || []));
    const ch = supabase.channel('room-' + activeRoom.id).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${activeRoom.id}` }, p => setMsgs(m => [...m, p.new])).subscribe();
    return () => supabase.removeChannel(ch);
  }, [activeRoom]);

  useEffect(() => {
    if (!dmId) return;
    supabase.from('dm_messages').select('*').eq('dm_id', dmId).order('created_at').then(({ data }) => setDmMsgs(data || []));
    const ch = supabase.channel('dm-' + dmId).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'dm_messages', filter: `dm_id=eq.${dmId}` }, p => setDmMsgs(m => [...m, p.new])).subscribe();
    return () => supabase.removeChannel(ch);
  }, [dmId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, dmMsgs]);

  const filteredUsers = useMemo(() => {
    return users.filter(u => u.username?.toLowerCase().includes(search.toLowerCase()));
  }, [users, search]);

  async function openDM(otherId) {
    setSelectedUser(null); 
    const a = session.user.id < otherId ? session.user.id : otherId;
    const b = session.user.id < otherId ? otherId : session.user.id;
    let { data } = await supabase.from('dms').select('*').eq('user_a', a).eq('user_b', b).maybeSingle();
    if (!data) { const ins = await supabase.from('dms').insert({ user_a: a, user_b: b }).select().single(); data = ins.data; }
    setActiveRoom(null); setDmId(data.id); setDmWith(users.find(u => u.id === otherId) || users.find(u => u.id === otherId) || { username: 'User' });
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
    setFile(null); 
    if (fileRef.current) fileRef.current.value = '';

    const newMsg = {
      id: Date.now().toString(), 
      sender_id: session.user.id,
      content: msgText || null,
      image_url,
      created_at: new Date().toISOString()
    };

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

  if (!session) return <Auth onSessionExpired={sessionExpired} />;
  const activeChat = dmId ? { name: dmWith?.username || 'Chat' } : activeRoom ? { name: '#' + activeRoom.name } : null;

  const parseProfileDetails = (avatar_url) => {
    if (!avatar_url) return { age: 'N/A', state: 'N/A' };
    const match = avatar_url.match(/AGE:(\d+),STATE:([^,]+)/);
    return match ? { age: match[1], state: match[2] } : { age: 'N/A', state: 'N/A' };
  };

  return (
    <div className="app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; font-family: 'Inter', -apple-system, sans-serif; background: #000; color: #ededed; }
        .app { display: grid; grid-template-columns: 320px 1fr; height: 100vh; background: #000; }
        .sidebar { background: #09090b; border-right: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; }
        .sidebar-header { padding: 24px 20px; border-bottom: 1px solid rgba(255,255,255,0.08); }
        .header-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
        .header-top h2 { margin: 0; font-size: 20px; color: #fff; }
        .online-count { background: rgba(50, 215, 75, 0.15); color: #32d74b; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; display: flex; align-items: center; gap: 4px; }
        .online-dot-small { width: 6px; height: 6px; background: #32d74b; border-radius: 50%; display: inline-block; }
        .tabs { display: flex; gap: 4px; margin-bottom: 16px; background: rgba(255,255,255,0.05); padding: 4px; border-radius: 10px; }
        .tabs button { flex: 1; padding: 8px; border-radius: 8px; border: none; background: transparent; color: #8e8e93; cursor: pointer; font-size: 13px; }
        .tabs button.active { background: rgba(255,255,255,0.1); color: #fff; }
        .search { width: 100%; padding: 10px; border-radius: 10px; border: none; background: rgba(255,255,255,0.05); color: #fff; margin-bottom: 12px; }
        .list { flex: 1; overflow-y: auto; padding: 8px; }
        .list-item { display: flex; gap: 12px; padding: 12px; align-items: center; border-radius: 12px; cursor: pointer; }
        .list-item:hover { background: rgba(255,255,255,0.05); }
        .list-item.active { background: rgba(10,132,255,0.1); }
        .avatar { width: 40px; height: 40px; border-radius: 50%; background: #2c2c2e; display: flex; align-items: center; justify-content: center; color: #fff; cursor: pointer; position: relative; flex-shrink: 0; }
        .avatar .online-dot { position: absolute; bottom: 0; right: 0; width: 12px; height: 12px; background: #32d74b; border: 2px solid #09090b; border-radius: 50%; }
        .item-text { flex: 1; overflow: hidden; }
        .item-top { display: flex; justify-content: space-between; margin-bottom: 2px; }
        .item-name { font-size: 14px; color: #fff; font-weight: 500; }
        .item-time { font-size: 11px; color: #8e8e93; }
        .item-sub { font-size: 12px; color: #8e8e93; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .sidebar-footer { padding: 16px 20px; border-top: 1px solid rgba(255,255,255,0.08); display: flex; justify-content: space-between; color: #8e8e93; font-size: 13px; }
        .sidebar-footer button { background: none; border: none; color: #ff453a; cursor: pointer; }
        .chat { display: flex; flex-direction: column; background: #000; }
        .chat-header { padding: 20px 32px; border-bottom: 1px solid rgba(255,255,255,0.08); }
        .chat-header h3 { margin: 0; color: #fff; }
        .messages { flex: 1; overflow-y: auto; padding: 32px; display: flex; flex-direction: column; gap: 6px; }
        .bubble-row { display: flex; justify-content: flex-start; margin-bottom: 4px; }
        .bubble-row.me { justify-content: flex-end; }
        .bubble { max-width: 60%; padding: 10px 16px; border-radius: 20px; font-size: 14px; line-height: 1.5; word-wrap: break-word; }
        .bubble.me { background: #0a84ff; color: #fff; border-bottom-right-radius: 4px; }
        .bubble.them { background: #1c1c1e; color: #fff; border-bottom-left-radius: 4px; border: 1px solid rgba(255,255,255,0.05); }
        .bubble img { max-width: 250px; border-radius: 12px; display: block; margin-top: 8px; }
        .bubble .t { font-size: 10px; opacity: 0.5; margin-top: 6px; text-align: right; }
        .composer { padding: 20px 32px; border-top: 1px solid rgba(255,255,255,0.08); display: flex; gap: 12px; }
        .composer input[type=text] { flex: 1; padding: 14px 20px; border-radius: 24px; border: none; background: #1c1c1e; color: #fff; outline: none; }
        .icon-btn { background: transparent; border: none; color: #8e8e93; font-size: 20px; cursor: pointer; }
        .send-btn { background: #0a84ff; border: none; color: #fff; width: 40px; height: 40px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; }
        .empty { flex: 1; display: flex; align-items: center; justify-content: center; color: #8e8e93; }
        .modal-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: #1c1c1e; border-radius: 24px; width: 320px; padding: 30px; text-align: center; border: 1px solid rgba(255,255,255,0.1); }
        .modal-avatar { width: 80px; height: 80px; border-radius: 50%; background: #0a84ff; display: flex; align-items: center; justify-content: center; font-size: 32px; color: #fff; margin: 0 auto 16px; }
        .modal-name { font-size: 20px; color: #fff; margin-bottom: 6px; }
        .modal-details { color: #8e8e93; margin-bottom: 20px; }
        .modal-btn { width: 100%; padding: 12px; background: #0a84ff; color: #fff; border: none; border-radius: 12px; cursor: pointer; margin-bottom: 10px; font-weight: 500; }
        .modal-btn.close { background: transparent; color: #8e8e93; border: 1px solid rgba(255,255,255,0.1); }
      `}</style>

      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="header-top">
            <h2>Messages</h2>
            {tab === 'chats' && <div className="online-count"><div className="online-dot-small"></div> {users.length} Online</div>}
          </div>
          <div className="tabs">
            <button className={tab === 'chats' ? 'active' : ''} onClick={() => setTab('chats')}>Direct</button>
            <button className={tab === 'rooms' ? 'active' : ''} onClick={() => setTab('rooms')}>Rooms</button>
          </div>
          {tab === 'chats' && <input className="search" placeholder="Search conversations..." value={search} onChange={e => setSearch(e.target.value)} />}
        </div>
        
        <div className="list">
          {tab === 'chats' && dmsList.map(dm => {
            const otherId = dm.user_a === session.user.id ? dm.user_b : dm.user_a;
            const otherUser = users.find(u => u.id === otherId) || { username: 'User', gender: '' };
            
            return (
              <div key={dm.id} className={`list-item ${dmId === dm.id ? 'active' : ''}`} onClick={() => { setActiveRoom(null); setDmId(dm.id); setDmWith(otherUser); }}>
                <div className="avatar" onClick={(e) => { e.stopPropagation(); if(otherUser.id) setSelectedUser(otherUser); }}>
                  {otherUser.username?.[0]?.toUpperCase() || '?'}
                  {users.find(u => u.id === otherId) && <div className="online-dot"></div>}
                </div>
                <div className="item-text">
                  <div className="item-top">
                    <div className="item-name">{otherUser.username}</div>
                    {dm.lastMsg && <div className="item-time">{formatTime(dm.lastMsg.created_at)}</div>}
                  </div>
                  <div className="item-sub">
                    {dm.lastMsg ? (dm.lastMsg.image_url ? '📷 Photo' : dm.lastMsg.content) : 'No messages yet'}
                  </div>
                </div>
              </div>
            );
          })}

          {tab === 'chats' && dmsList.length === 0 && (
            <div style={{ padding: 20, color: '#8e8e93', fontSize: 13, textAlign: 'center' }}>No chats yet. Click on 'Rooms' to start or wait for online users.</div>
          )}
          
          {tab === 'chats' && users.length > 0 && (
             <div style={{ padding: '20px 12px 10px', fontSize: 12, color: '#8e8e93', fontWeight: 600 }}>ONLINE USERS</div>
          )}

          {tab === 'chats' && filteredUsers.filter(u => !dmsList.some(d => d.user_a === u.id || d.user_b === u.id)).map(u => (
            <div key={u.id} className="list-item" onClick={() => openDM(u.id)}>
              <div className="avatar" onClick={(e) => { e.stopPropagation(); setSelectedUser(u); }}>
                {u.username?.[0]?.toUpperCase() || '?'}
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
                <div key={r.id} className={`list-item ${activeRoom?.id === r.id ? 'active' : ''}`} onClick={() => { setDmId(null); setActiveRoom(r); }}>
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
          <span>@{me?.username || 'me'}</span>
          <button onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </aside>

      <main className="chat">
        {!activeChat ? (
          <div className="empty">Select a chat or room</div>
        ) : (
          <>
            <header className="chat-header"><h3>{activeChat.name}</h3></header>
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
              <input type="text" placeholder="Message..." value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
              <button className="send-btn" onClick={send}>↑</button>
            </div>
          </>
        )}
      </main>

      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-avatar">{selectedUser.username?.[0]?.toUpperCase() || '?'}</div>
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