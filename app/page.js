    if (dmId) { setDmMsgs(prev => [...prev, newMsg]); await supabase.from('dm_messages').insert({ dm_id: dmId, sender_id: session.user.id, content: msgText || null, image_url }); }
    else if (activeRoom) { setMsgs(prev => [...prev, newMsg]); await supabase.from('messages').insert({ room_id: activeRoom.id, sender_id: session.user.id, content: msgText || null, image_url }); }
  }

  async function createRoom() {
    const n = prompt('Room name?');
    if (n) { await supabase.from('rooms').insert({ name: n, created_by: session.user.id }); const { data } = await supabase.from('rooms').select('*').order('created_at'); setRooms(data || []); }
  }

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  if (!session) return <Auth onSessionExpired={sessionExpired} />;
  const activeChat = dmId ? { name: dmWith?.username || 'Chat', avatar: dmWith?.avatar_url } : activeRoom ? { name: '#' + activeRoom.name, avatar: null } : null;

  const parseProfileDetails = (avatar_url) => {
    if (!avatar_url || avatar_url.startsWith('http')) return { age: 'N/A', state: 'N/A' };
    const match = avatar_url.match(/AGE:(\d+),STATE:([^,]+)/);
    return match ? { age: match[1], state: match[2] } : { age: 'N/A', state: 'N/A' };
  };

  return (
    <div className="app">
      {/* DESKTOP SIDEBAR & MOBILE CHATS/ROOMS LIST */}
      <aside className="sidebar" style={{ display: (isMobileChatOpen) ? 'none' : 'flex' }}>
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
            <button className={tab === 'chats' ? 'active' : ''} onClick={() => setTab('chats')}>Direct</button>
            <button className={tab === 'rooms' ? 'active' : ''} onClick={() => setTab('rooms')}>Rooms</button>
          </div>
          {tab === 'chats' && <input className="search" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />}
        </div>
        
        <div className="list">
          {tab === 'chats' && dmsList.map(dm => {
            const otherId = dm.user_a === session.user.id ? dm.user_b : dm.user_a;
            const otherUser = users.find(u => u.id === otherId) || { username: 'User', gender: '' };
            return (
              <div key={dm.id} className={`list-item ${dmId === dm.id ? 'active' : ''}`} onClick={() => { setActiveRoom(null); setDmId(dm.id); setDmWith(otherUser); setIsMobileChatOpen(true); }}>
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
          
          {tab === 'chats' && users.length > 0 && (<div style={{ padding: '20px 12px 10px', fontSize: 12, color: '#8e8e93', fontWeight: 600 }}>ONLINE USERS</div>)}

          {tab === 'chats' && filteredUsers.filter(u => !dmsList.some(d => d.user_a === u.id || d.user_b === u.id)).map(u => (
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

        {/* Desktop Profile Footer */}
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

      {/* MAIN CHAT AREA */}
      <main className={`chat ${isMobileChatOpen ? 'active' : ''}`}>
        {!activeChat ? (
          <div className="empty">Select a chat or room</div>
        ) : (
          <>
            <header className="chat-header">
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <button className="back-btn" onClick={() => setIsMobileChatOpen(false)}>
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

      {/* MOBILE DOCKBAR */}
      <div className="mobile-dockbar">
        <button className={mobileTab === 'chats' ? 'active' : ''} onClick={() => { setMobileTab('chats'); setTab('chats'); setIsMobileChatOpen(false); }}>
          <IconChat /> Chats
        </button>
        <button className={mobileTab === 'rooms' ? 'active' : ''} onClick={() => { setMobileTab('rooms'); setTab('rooms'); setIsMobileChatOpen(false); }}>
          <IconRooms /> Rooms
        </button>
        <button className={mobileTab === 'profile' ? 'active' : ''} onClick={() => { setMobileTab('profile'); setIsMobileChatOpen(false); }}>
          <IconProfile /> Profile
        </button>
      </div>

      {/* MOBILE PROFILE TAB (Overlay for Profile Tab) */}
      {mobileTab === 'profile' && !isMobileChatOpen && (
        <div className="mobile-tab-profile" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: 'calc(100vh - 60px)', zIndex: 50, background: theme === 'dark' ? '#000' : '#f2f2f7' }}>
          <div style={{ marginTop: '50px', textAlign: 'center' }}>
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

      {/* PROFILE MODAL FOR OTHER USERS */}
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