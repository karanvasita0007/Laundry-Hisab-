const $=id=>document.getElementById(id);
const KEY='laundryHisab_v1';
let db=load(), activeCustomer=null, editingCustomer=null;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{customers:[],entries:[],payments:[]}}catch(e){return {customers:[],entries:[],payments:[]}}}
function save(){localStorage.setItem(KEY,JSON.stringify(db));render()}
function today(){let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function monthNow(){return today().slice(0,7)}
function month(){return $('monthPicker').value||monthNow()}
function money(n){return '₹'+Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2})}
function count(id){return Math.max(0,Math.floor(Number($(id).value)||0))}
function calc(p,b,d){return p*8+b*30+d*80}
function customerMonth(c,m){return db.entries.filter(e=>e.customerId===c.id&&e.date.startsWith(m))}
function totals(c,m){let es=customerMonth(c,m),p=0,b=0,d=0;es.forEach(e=>{p+=e.press;b+=e.bed;d+=e.dry});let bill=calc(p,b,d);let paid=db.payments.filter(x=>x.customerId===c.id&&x.month===m).reduce((s,x)=>s+x.amount,0);return {p,b,d,bill,paid,due:Math.max(0,bill-paid),es}}
function monthTotals(m){let bill=0,paid=0,press=0;db.customers.forEach(c=>{let t=totals(c,m);bill+=t.bill;paid+=t.paid;press+=t.p});return {bill,paid,press,due:Math.max(0,bill-paid)}}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){
 const m=month(),mt=monthTotals(m);$('monthTitle').textContent=new Date(m+'-02').toLocaleDateString('en-IN',{month:'long',year:'numeric'})+' Hisab';$('monthLabel').textContent=m;
 $('statCustomers').textContent=db.customers.length;$('statPress').textContent=mt.press;$('statBill').textContent=money(mt.bill);$('statDue').textContent=money(mt.due);
 $('monthBill').textContent=money(mt.bill);$('monthPaid').textContent=money(mt.paid);$('monthPending').textContent=money(mt.due);
 const q=$('search').value.toLowerCase();let list=db.customers.filter(c=>c.name.toLowerCase().includes(q)||String(c.phone||'').includes(q));
 $('customerList').innerHTML=list.length?list.map(c=>{let t=totals(c,m);return `<div class="customer"><div class="info"><b>${esc(c.name)}</b><small>${esc(c.phone||'No mobile number')} · ${t.es.length} day(s) recorded</small></div><div class="amount">${money(t.bill)}<small>Due ${money(t.due)}</small></div><button class="small" onclick="openEntry('${c.id}')">Add</button><button class="small secondary" onclick="editCustomer('${c.id}')">⋯</button></div>`}).join(''):'<div class="empty">Abhi koi customer nahi hai. “Add customer” dabakar shuru karein.</div>';
}
function openDialog(id){$(id).showModal()}function closeDialog(id){$(id).close()}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closeDialog(b.dataset.close));
$('monthPicker').value=monthNow();$('monthPicker').onchange=render;$('search').oninput=render;
$('addCustomerBtn').onclick=()=>{editingCustomer=null;$('customerDialogTitle').textContent='Add customer';$('customerName').value='';$('customerPhone').value='';$('customerPaymentBtn').hidden=true;openDialog('customerDialog')};
$('customerPaymentBtn').onclick=()=>{activeCustomer=editingCustomer;$('paymentAmount').value='';$('paymentDate').value=today();closeDialog('customerDialog');openDialog('paymentDialog')};
$('saveCustomerBtn').onclick=()=>{let name=$('customerName').value.trim();if(!name){alert('Customer name likhein.');return}if(editingCustomer){let c=db.customers.find(x=>x.id===editingCustomer);c.name=name;c.phone=$('customerPhone').value.trim()}else db.customers.push({id:crypto.randomUUID(),name,phone:$('customerPhone').value.trim(),created:today()});closeDialog('customerDialog');save()};
window.editCustomer=id=>{let c=db.customers.find(x=>x.id===id);if(!c)return;editingCustomer=id;$('customerDialogTitle').textContent='Edit customer';$('customerName').value=c.name;$('customerPhone').value=c.phone||'';$('customerPaymentBtn').hidden=false;openDialog('customerDialog')};
window.openEntry=id=>{activeCustomer=id;let c=db.customers.find(x=>x.id===id);$('entryCustomerName').textContent=c.name;$('entryDate').value=today();loadEntry();openDialog('entryDialog')};
function loadEntry(){let e=db.entries.find(x=>x.customerId===activeCustomer&&x.date===$('entryDate').value);$('pressCount').value=e?.press||0;$('bedCount').value=e?.bed||0;$('dryCount').value=e?.dry||0;updateDailyTotal();$('entryHistory').innerHTML=''}
function updateDailyTotal(){$('dailyTotal').textContent=money(calc(count('pressCount'),count('bedCount'),count('dryCount')))}
['pressCount','bedCount','dryCount'].forEach(id=>$(id).oninput=updateDailyTotal);$('entryDate').onchange=loadEntry;
$('saveEntryBtn').onclick=()=>{let date=$('entryDate').value;if(!date){alert('Date select karein.');return}let p=count('pressCount'),b=count('bedCount'),d=count('dryCount');let idx=db.entries.findIndex(e=>e.customerId===activeCustomer&&e.date===date);let obj={customerId:activeCustomer,date,press:p,bed:b,dry:d,amount:calc(p,b,d)};if(idx>=0)db.entries[idx]=obj;else db.entries.push(obj);$('monthPicker').value=date.slice(0,7);save();alert('Daily entry save ho gayi.');};
$('historyBtn').onclick=()=>{let m=month(),es=customerMonth(db.customers.find(c=>c.id===activeCustomer),m).sort((a,b)=>b.date.localeCompare(a.date));$('entryHistory').innerHTML='<div class="card"><h3>This month entries</h3>'+(es.length?es.map(e=>`<div class="entry"><span>${new Date(e.date+'T00:00:00').toLocaleDateString('en-IN')}<small>Press ${e.press} · Bedsheet ${e.bed} · Dry clean ${e.dry}</small></span><strong>${money(e.amount)}</strong></div>`).join(''):'<small>No entries for this month.</small>')+'</div>'};
$('paymentBtn').onclick=()=>{alert('Customer list mein customer ke saamne ⋯ dabayein, phir Record monthly payment select karein.');};
$('exportBtn').onclick=()=>{let blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='laundry-hisab-backup-'+today()+'.json';a.click();URL.revokeObjectURL(a.href)};
$('importBtn').onclick=()=>$('importFile').click();$('importFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!Array.isArray(x.customers)||!Array.isArray(x.entries)||!Array.isArray(x.payments))throw Error();if(confirm('Current data will be replaced. Continue?')){db=x;save();alert('Backup restored.')}}catch(err){alert('Backup file valid nahi hai.')}e.target.value=''};
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();