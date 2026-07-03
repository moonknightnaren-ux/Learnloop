(function(){
  const toast = document.getElementById('toast');
  function showToast(msg){
    if(!toast) return alert(msg);
    toast.textContent = msg;
    toast.classList.add('active');
    clearTimeout(toast.dismissTimeout);
    toast.dismissTimeout = setTimeout(()=> toast.classList.remove('active'), 2200);
  }

  function getUsers(){
    return JSON.parse(localStorage.getItem('learnloop_users') || '[]');
  }
  function saveUsers(users){
    localStorage.setItem('learnloop_users', JSON.stringify(users));
  }

  function getPendingEnrollment(){
    const params = new URLSearchParams(window.location.search);
    const redirectParam = params.get('redirect');
    if (redirectParam) return { redirectTo: decodeURIComponent(redirectParam) };

    const raw = localStorage.getItem('learnloop_pending_enroll') || sessionStorage.getItem('learnloop_pending_enroll');
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }

  function clearPendingEnrollment(){
    localStorage.removeItem('learnloop_pending_enroll');
    sessionStorage.removeItem('learnloop_pending_enroll');
  }

  function redirectAfterAuth(defaultUrl = 'Learnloop.html'){
    const pending = getPendingEnrollment();
    if (pending?.redirectTo) {
      clearPendingEnrollment();
      location.href = pending.redirectTo;
      return;
    }
    location.href = defaultUrl;
  }

  function setCurrent(user){
    // default persists to localStorage
    localStorage.setItem('learnloop_current', JSON.stringify(user));
  }

  function hasSupabase(){
    return window.learnloopSupabase && typeof window.learnloopSupabase.signUp === 'function';
  }

  async function supabaseRegister({ username, email, password, phone, role }){
    if(!hasSupabase()) return null;
    return await window.learnloopSupabase.signUp({ username, email, password, phone, role });
  }

  async function supabaseLogin(email, password){
    if(!hasSupabase()) return null;
    return await window.learnloopSupabase.signIn(email, password);
  }

  const redirectBanner = document.getElementById('login-redirect-banner');
  const pending = getPendingEnrollment();
  if (redirectBanner && pending?.redirectTo) {
    redirectBanner.style.display = 'block';
  }

  // Tabs
  document.querySelectorAll('.auth-tabs .tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.auth-tabs .tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.target;
      document.querySelectorAll('.auth-form').forEach(f => f.style.display = 'none');
      document.getElementById(target).style.display = 'grid';
    });
  });

  document.getElementById('to-register')?.addEventListener('click', (e)=>{e.preventDefault(); document.querySelector('.auth-tabs .tab[data-target="register"]').click();});
  document.getElementById('to-login')?.addEventListener('click', (e)=>{e.preventDefault(); document.querySelector('.auth-tabs .tab[data-target="login"]').click();});

  // Register (server-first, fallback to local)
  document.getElementById('register').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const form = e.target;
    const username = form.username.value.trim();
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value;
    const remember = !!form.remember?.checked;
    if(!username || !email || !password) return showToast('Please fill all fields.');

    const phone = form.phone?.value?.trim() || '';
    const role = form.role?.value || 'student';

    if(hasSupabase()){
      try{
        const result = await supabaseRegister({ username, email, password, phone, role });
        if(result){
          const { data, error } = result;
          if(!error && data?.user){
            if(data.session?.access_token){
              if(remember) localStorage.setItem('learnloop_token', data.session.access_token); else sessionStorage.setItem('learnloop_token', data.session.access_token);
            }
            const current = { id: data.user.id, username: data.user.user_metadata?.username || username, email: data.user.email, phone: data.user.user_metadata?.phone || phone, role: data.user.user_metadata?.role || role };
            if(remember) localStorage.setItem('learnloop_current', JSON.stringify(current)); else sessionStorage.setItem('learnloop_current', JSON.stringify(current));
            showToast('Account created — signed in (Supabase)');
          return setTimeout(()=> redirectAfterAuth('Learnloop.html'), 900);
          }
          if (error) {
    console.error("SUPABASE REGISTER ERROR:", error);
    alert(error.message);
    return;
}
        }
      }catch(err){
        console.error('Supabase register failed', err);
      }
    }

    // Try server-side register
    try{
      const res = await fetch('http://localhost:5000/api/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, phone, role })
      });
      const data = await res.json();
      if(res.ok && data.token){
        if(remember) localStorage.setItem('learnloop_token', data.token); else sessionStorage.setItem('learnloop_token', data.token);
        const current = { id: data.user.id, username: data.user.username, email: data.user.email, phone: data.user.phone || '', role: data.user.role || 'student' };
        if(remember) localStorage.setItem('learnloop_current', JSON.stringify(current)); else sessionStorage.setItem('learnloop_current', JSON.stringify(current));
        showToast('Account created — signed in (server)');
        return setTimeout(()=> redirectAfterAuth('Learnloop.html'), 900);
      }
      if(data && data.error) showToast(data.error);
    }catch(err){
      // server unreachable — fallback below
    }

    // Local fallback
    const users = getUsers();
    if(users.find(u => u.email === email)) return showToast('An account with that email already exists.');
    const user = { id: Date.now(), username, email, password, phone, role };
    users.push(user);
    saveUsers(users);
    const current = { id: user.id, username: user.username, email: user.email, phone: user.phone, role: user.role };
    if(remember){
      localStorage.setItem('learnloop_current', JSON.stringify(current));
    } else {
      sessionStorage.setItem('learnloop_current', JSON.stringify(current));
    }
    showToast('Account created — signed in (local)');
    setTimeout(()=> redirectAfterAuth('Learnloop.html'), 900);
  });

  // Login (server-first, fallback to local)
  document.getElementById('login').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const form = e.target;
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value;
    const remember = !!form.remember?.checked;

    if(hasSupabase()){
      try{
        const result = await supabaseLogin(email, password);
        if(result){
          const { data, error } = result;
          if(!error && data?.session){
            const token = data.session.access_token;
            if(remember) localStorage.setItem('learnloop_token', token); else sessionStorage.setItem('learnloop_token', token);
              const current = { id: data.user.id, username: data.user.user_metadata?.username || '', email: data.user.email, phone: data.user.user_metadata?.phone || '', role: data.user.user_metadata?.role || 'student' };
              if(remember) localStorage.setItem('learnloop_current', JSON.stringify(current)); else sessionStorage.setItem('learnloop_current', JSON.stringify(current));
              showToast('Signed in — redirecting (Supabase)');
              return setTimeout(()=> redirectAfterAuth('Learnloop.html'), 700);
          }
          if (error) {
    console.error("SUPABASE LOGIN ERROR:", error);
    alert(error.message);
    return;
}
        }
      }catch(err){
        console.error('Supabase login failed', err);
      }
    }

    // Try server login
    try{
      const res = await fetch('http://localhost:5000/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if(res.ok && data.token){
        if(remember) localStorage.setItem('learnloop_token', data.token); else sessionStorage.setItem('learnloop_token', data.token);
        const current = { id: data.user.id, username: data.user.username, email: data.user.email };
        if(remember) localStorage.setItem('learnloop_current', JSON.stringify(current)); else sessionStorage.setItem('learnloop_current', JSON.stringify(current));
        showToast('Signed in — redirecting (server)');
        return setTimeout(()=> redirectAfterAuth('Learnloop.html'), 700);
      }
      if(data && data.error) showToast(data.error);
    }catch(err){
      // fallback to local
    }

    // Local fallback
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if(!user) return showToast('Invalid email or password.');
    const current = { id: user.id, username: user.username, email: user.email, phone: user.phone || '', role: user.role || 'student' };
    if(remember){
      localStorage.setItem('learnloop_current', JSON.stringify(current));
    } else {
      sessionStorage.setItem('learnloop_current', JSON.stringify(current));
    }
    showToast('Signed in — redirecting (local)');
    setTimeout(()=> redirectAfterAuth('Learnloop.html'), 700);
  });

  // logout utility
  function logout(){
    localStorage.removeItem('learnloop_current');
    sessionStorage.removeItem('learnloop_current');
    showToast('Signed out');
    setTimeout(()=> location.href = 'Learnloop.html', 500);
  }

  // expose for other pages
  window.learnloop = window.learnloop || {};
  window.learnloop.logout = logout;

})();
