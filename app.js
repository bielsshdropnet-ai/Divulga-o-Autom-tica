(() => {
  const cfg = window.DROPNET_CONFIG || {};
  const ready = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes("SEU-PROJETO") && !cfg.SUPABASE_ANON_KEY.includes("SUA_CHAVE");
  const $ = id => document.getElementById(id);
  if (!ready) { $("loginStatus").textContent = "Configure primeiro o arquivo config.js com a URL e a chave pública do Supabase."; return; }
  const db = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  let user = null;
  async function refresh() {
    const {data: ds} = await db.from("destinations").select("*").eq("user_id",user.id).order("created_at");
    $("destinations").innerHTML = "";
    (ds||[]).forEach(d => { const li=document.createElement("li"); li.textContent=d.destination+" "; const b=document.createElement("button"); b.textContent="Remover"; b.className="secondary"; b.onclick=async()=>{await db.from("destinations").delete().eq("id",d.id);refresh()};li.append(b);$("destinations").append(li); });
    const {data: hs} = await db.from("broadcasts").select("*").eq("user_id",user.id).order("created_at",{ascending:false}).limit(10);
    $("history").innerHTML="";
    (hs||[]).forEach(h=>{const li=document.createElement("li");li.textContent=new Date(h.created_at).toLocaleString("pt-BR")+" — "+h.status+" — "+(h.message||"").slice(0,90);$("history").append(li)});
  }
  async function showSession(session) {
    user = session?.user || null;
    $("login").classList.toggle("hidden",!!user);
    $("dashboard").classList.toggle("hidden",!user);
    if(user) await refresh();
  }
  $("loginBtn").onclick=async()=>{ $("loginStatus").textContent="Entrando..."; const {data,error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value}); $("loginStatus").textContent=error?error.message:""; if(data.session)showSession(data.session); };
  $("logoutBtn").onclick=async()=>{await db.auth.signOut();showSession(null)};
  $("addBtn").onclick=async()=>{const v=$("destination").value.trim();if(!v)return;const {error}=await db.from("destinations").insert({user_id:user.id,destination:v,platform:"telegram"});if(error)alert(error.message);else{$("destination").value="";refresh()}};
  $("sendBtn").onclick=async()=>{
    const btn=$("sendBtn");btn.disabled=true;$("sendStatus").textContent="Enviando...";
    let msg=$("message").value.trim();const link=$("appLink").value.trim();if(link)msg += "\n\n📲 Baixe o aplicativo: "+link;
    const {data,error}=await db.functions.invoke("send-test",{body:{message:msg}});
    $("sendStatus").textContent=error?("Falha: "+error.message):(data?.message||"Solicitação concluída. Confira o histórico.");
    btn.disabled=false;await refresh();
  };
  db.auth.getSession().then(({data})=>showSession(data.session));
})();
