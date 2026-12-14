
const $=s=>document.querySelector(s);
$("#year").textContent=new Date().getFullYear();
document.querySelectorAll("[data-category]").forEach(a=>a.addEventListener("click",()=>{const sel=document.querySelector('[name="category"]');sel.value=a.dataset.category;}));
$("#ticketForm").addEventListener("submit",async e=>{
 e.preventDefault();const btn=e.submitter;btn.disabled=true;btn.textContent="Sending…";const result=$("#formResult");result.className="";
 try{const body=Object.fromEntries(new FormData(e.currentTarget));const r=await fetch("/api/tickets",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const data=await r.json();if(!r.ok)throw Error(data.error||"Submission failed");result.innerHTML=`<div class="resultbox">✓ <b>Your request has been received.</b><br>Reference: <b>${data.code}</b><br>Save this number. Use it with your email in the status checker below.</div>`;e.currentTarget.reset();}
 catch(err){result.className="error";result.textContent=err.message;}finally{btn.disabled=false;btn.innerHTML='Send private request <span>→</span>';}
});
$("#lookupForm").addEventListener("submit",async e=>{
 e.preventDefault();const btn=e.submitter;btn.disabled=true;btn.textContent="Checking…";const out=$("#lookupResult");out.className="";
 try{const body=Object.fromEntries(new FormData(e.currentTarget));const r=await fetch("/api/lookup",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.error||"Lookup failed");out.innerHTML=`<div class="resultbox"><b>${d.subject}</b><br>Reference: ${d.code}<br>Status: <b>${d.status}</b><br>Category: ${d.category}<br>Submitted: ${new Date(d.created_at).toLocaleString()}</div>`;}
 catch(err){out.className="error";out.textContent=err.message;}finally{btn.disabled=false;btn.textContent="Check request status";}
});
