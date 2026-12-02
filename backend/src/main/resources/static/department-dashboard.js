const API='/api/issues', token=sessionStorage.getItem('civicpulseToken'), user=JSON.parse(sessionStorage.getItem('civicpulseUser')||'null');
const config={
 'Electricity':{name:'Electricity Department',aliases:['Electricity']},
 'Water Supply':{name:'Water Supply Department',aliases:['Water Supply']},
 'Sanitation & Waste':{name:'Garbage Department',aliases:['Sanitation & Waste']},
 'Roads & Potholes':{name:'Road Department',aliases:['Roads & Potholes']}
};
const params=new URLSearchParams(location.search);let department=params.get('department')||'Electricity';
if(!config[department]) department='Electricity';
let rows=[],officers=[];const headers={'Content-Type':'application/json','Authorization':`Bearer ${token||''}`};
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function msg(t,err=false){const e=document.getElementById('message');e.textContent=t;e.className=err?'error':''}
async function request(url,opts={}){const r=await fetch(url,{...opts,headers:{...headers,...opts.headers}});const d=await r.json().catch(()=>({message:'Unexpected server response'}));if(!r.ok)throw Error(d.message||`Request failed (${r.status})`);return d}
function render(){
 const q=document.getElementById('search').value.toLowerCase();
 const list=rows.filter(x=>(x.predicted_department||x.category_name)===department&&[x.title,x.description,x.location,x.status].join(' ').toLowerCase().includes(q));
 document.getElementById('stats').innerHTML=[['Department complaints',rows.length],['Reported',rows.filter(x=>x.status==='REPORTED').length],['Assigned / in progress',rows.filter(x=>['ASSIGNED','IN_PROGRESS'].includes(x.status)).length],['Resolved',rows.filter(x=>x.status==='RESOLVED').length]].map(([a,b])=>`<div class="stat"><small>${a}</small><strong>${b}</strong></div>`).join('');
 document.getElementById('complaints').innerHTML=list.length?list.map(i=>{const matching=officers.filter(o=>o.department===department);return `<article class="complaint"><div class="complaint-top"><div><h3>#${i.issue_id} · ${esc(i.title)}</h3><p class="muted">${esc(i.description)}</p></div><span class="pill">${esc(i.status)}</span></div><div class="meta"><span>Department: <b>${esc(config[department].name)}</b></span><span>Location: ${esc(i.location)}</span><span>Created: ${esc(i.created_at||'')}</span></div><div class="controls"><select id="officer-${i.issue_id}"><option value="">Choose officer in this department</option>${matching.map(o=>`<option value="${o.id}" ${o.id===i.assigned_officer_id?'selected':''}>${esc(o.full_name)} · ${esc(o.email)}</option>`).join('')}</select><button onclick="assignIssue(${i.issue_id})">Assign job to officer</button></div></article>`}).join(''):'<div class="empty">No complaints are currently routed to this department.</div>';
}
window.assignIssue=async id=>{try{const officer_id=document.getElementById(`officer-${id}`).value;if(!officer_id){msg('Choose an officer in this department first.',true);return}await request(`${API}/${id}/assign`,{method:'POST',body:JSON.stringify({department,officer_id})});msg(`Complaint #${id} assigned successfully.`);await load()}catch(e){msg(e.message,true)}};
async function load(){try{if(!token||user?.role!=='ADMIN')throw Error('Please log in with an Admin account.');const d=await request(`${API}/admin/complaints`);const all=d.issues||[];rows=all.filter(x=>(x.predicted_department||x.category_name)===department);officers=(d.officers||[]).filter(o=>o.department===department);document.getElementById('heading').textContent=`${config[department].name} · Command Center`;document.getElementById('deptEyebrow').textContent=`${config[department].name} OPERATIONS`;render();if(!officers.length)msg('No officers are registered in this department yet. Register officers with the matching department to assign jobs.')}catch(e){msg(e.message,true);document.getElementById('complaints').innerHTML='<div class="empty">'+esc(e.message)+'</div>'}}
document.getElementById('refresh').onclick=load;document.getElementById('search').oninput=render;document.getElementById('logout').onclick=()=>{sessionStorage.clear();location.href='index.html'};load();
