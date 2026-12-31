import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", {status:405});
  const auth = req.headers.get("Authorization") || "";
  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const userClient = createClient(url, anon, {global:{headers:{Authorization:auth}}});
  const {data:{user},error:authError} = await userClient.auth.getUser();
  if(authError || !user) return Response.json({error:"Não autorizado"},{status:401});
  const {message} = await req.json();
  if(typeof message !== "string" || !message.trim() || message.length > 4000)
    return Response.json({error:"Mensagem inválida (máximo 4.000 caracteres)."},{status:400});
  const admin = createClient(url, service);
  const {data: destinations,error:destError} = await admin.from("destinations")
    .select("id,destination").eq("user_id",user.id).eq("platform","telegram");
  if(destError) return Response.json({error:destError.message},{status:500});
  const {data: log,error:logError} = await admin.from("broadcasts")
    .insert({user_id:user.id,message,status:"sending"}).select().single();
  if(logError) return Response.json({error:logError.message},{status:500});
  const token = Deno.env.get("TELEGRAM_BOT_TOKEN");
  if(!token) return Response.json({error:"Configure TELEGRAM_BOT_TOKEN nos secrets da função."},{status:500});
  const results = [];
  for(const d of destinations || []) {
    try {
      const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{
        method:"POST",headers:{"content-type":"application/json"},
        body:JSON.stringify({chat_id:d.destination,text:message})
      });
      const body = await r.json();
      results.push({destination:d.destination,ok:r.ok,error:body.description||null});
    } catch(e) { results.push({destination:d.destination,ok:false,error:String(e)}); }
  }
  const ok = results.filter(x=>x.ok).length;
  await admin.from("broadcasts").update({status:`${ok}/${results.length} enviados`,details:results}).eq("id",log.id);
  return Response.json({message:`Enviado para ${ok} de ${results.length} destinos Telegram.`,results});
});
