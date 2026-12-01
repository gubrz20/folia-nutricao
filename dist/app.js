const services = [
  ['Consulta individual','Consultas','Presencial',210,'Uma escuta atenta para montar seu primeiro plano alimentar.','Inclui avaliação da rotina alimentar e plano individual. Sessão de 60 minutos.','♧'],
  ['Plano trimestral','Planos','Online',540,'Três encontros para acompanhar sua evolução de perto.','Inclui três consultas de 50 minutos. Selecione a data do primeiro encontro.','◷'],
  ['Nutrição esportiva','Consultas','Online',240,'Estratégias de alimentação alinhadas ao seu treino.','Uma consulta de 60 minutos para conhecer seus treinos, horários e objetivos.','↗'],
  ['Bioimpedância','Avaliações','Presencial',95,'Conheça sua composição corporal e acompanhe as mudanças.','Avaliação presencial de 30 minutos com explicação dos resultados.','◎']
];
const $ = selector => document.querySelector(selector);
const money = value => value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const get = (key,initial) => JSON.parse(localStorage.getItem('folia.'+key) || JSON.stringify(initial));
const save = (key,value) => localStorage.setItem('folia.'+key,JSON.stringify(value));
const cart = get('cart',{});
const dialog = $('#panel'), content = $('#content');
const total = () => Object.entries(cart).reduce((sum,[id,n])=>sum+services[id][3]*n,0);
const quantity = () => Object.values(cart).reduce((sum,n)=>sum+n,0);
function change(id,delta){
  cart[id]=Math.max(0,(cart[id]||0)+delta);
  if(!cart[id]) delete cart[id];
  save('cart',cart); $('#count').textContent=quantity();
}
function show(title,body){
  content.innerHTML='<h2 id="heading">'+title+'</h2>'+body;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
function button(label,action,style='solid'){return '<button class="'+style+'" data-step="'+action+'">'+label+'</button>'}
function cards(category='Todos'){
  $('#filters').innerHTML=['Todos','Consultas','Planos','Avaliações'].map(c=>'<button class="chip '+(category===c?'active':'')+'" aria-pressed="'+(category===c)+'" data-filter="'+c+'">'+c+'</button>').join('');
  $('#cards').innerHTML=services.map(([name,group,mode,price,description,,,],id)=>group!==category && category!=='Todos'?'':'<article class="card"><span class="icon" aria-hidden="true">'+services[id][6]+'</span><small>'+mode+'</small><h3>'+name+'</h3><p>'+description+'</p><strong>'+money(price)+'</strong>'+button('Ver detalhes','detail'+id,'outline')+'</article>').join('');
}
function summary(){
  const items=Object.entries(cart).map(([id,n])=>'<div class="item"><strong>'+services[id][0]+'</strong> · '+money(n*services[id][3])+'<div class="row"><button aria-label="Diminuir quantidade" data-dec="'+id+'">−</button>'+n+'<button aria-label="Aumentar quantidade" data-inc="'+id+'">+</button><button data-remove="'+id+'">Remover</button></div></div>').join('');
  show('Meu agendamento',(items||'<p>Escolha um serviço para começar seu agendamento.</p>')+(items?'<p><strong>Total '+money(total())+'</strong></p>'+button('Escolher horário','agenda'):'')+' '+button('Ver serviços','catalog','outline')+(sessionStorage.getItem('folia.receipt')?'<p>'+button('Último comprovante','receipt','under')+'</p>':''));
}
const localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>localDate(new Date());
let date=today(), time='';
const displayDate=d=>d.split('-').reverse().join('/');
const slots=['08:00','09:00','10:00','11:00','13:00','14:00','15:00','16:00'];
function busy(day,hour){
  const now=new Date();
  return !day || new Date(day+'T'+hour)<=now || (Number(day.slice(-2))+slots.indexOf(hour))%5===0 || get('reserved',[]).includes(day+' '+hour);
}
function agenda(){
  if(busy(date,time)||!slots.includes(time)) time='';
  show('Agenda de atendimento','<p>Selecione a data e o horário do primeiro atendimento. Os horários riscados estão indisponíveis.</p><label>Data <input type="date" id="day" min="'+today()+'" value="'+date+'"></label><div class="row">'+slots.map(h=>'<button '+(busy(date,h)?'disabled':'')+' class="'+(time===h?'active':'')+'" data-hour="'+h+'">'+h+'</button>').join('')+'</div>'+(!quantity()?'<p>Escolha um serviço para continuar.</p>'+button('Escolher serviço','catalog'):'<button class="solid" data-step="patient" '+(!time?'disabled':'')+'>Continuar</button>')+' '+button('Ver resumo','resumo','under'));
}
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let draft={};
function checkout(){
  show('Finalizar agendamento','<p>'+displayDate(date)+' às '+time+' · <strong>'+money(total())+'</strong></p><p>Simulação acadêmica. Use dados fictícios.</p><form id="patient"><label>Nome completo<input name="nome" required minlength="3"></label><label>CPF<input name="cpf" inputmode="numeric" required placeholder="000.000.000-00" pattern="([0-9]{11}|[0-9]{3}\\.[0-9]{3}\\.[0-9]{3}-[0-9]{2})"></label><label>E-mail de contato<input name="email" type="email" required></label><label>Objetivo principal<textarea name="objetivo" required></textarea></label><label>Pagamento<select name="payment"><option>PIX</option><option>Cartão de Débito</option><option>Cartão de Crédito</option></select></label><label id="install">Parcelamento<select name="parts"></select></label><button class="solid">Confirmar agendamento</button> '+button('Voltar','agenda','under').replace('<button','<button type="button"')+'</form>');
  const form=$('#patient');
  form.parts.innerHTML=[1,2,3,4,5,6].map(n=>{
    const cents=Math.round(total()*100),base=Math.floor(cents/n),extra=cents%n;
    const label=extra?(n-extra)+' × '+money(base/100)+' + '+extra+' × '+money((base+1)/100):n+' × '+money(base/100);
    return '<option value="'+n+'">'+label+' sem juros</option>';
  }).join('');
  for(const [key,v] of Object.entries(draft)) if(form.elements[key])form.elements[key].value=v;
  function update(){ $('#install').style.display=form.payment.value==='Cartão de Crédito'?'grid':'none'; }
  update();form.oninput=()=>{draft=Object.fromEntries(new FormData(form));update()};
  form.onsubmit=e=>{
    e.preventDefault();
    if(!quantity()||busy(date,time)){time='';agenda();return}
    const data=Object.fromEntries(new FormData(form));
    const payment=data.payment+(data.payment==='Cartão de Crédito'?' · '+form.parts.selectedOptions[0].textContent:'');
    const receipt={date,time,data,payment,total:total(),items:Object.entries(cart).map(([id,n])=>n+' × '+services[id][0])};
    save('reserved',[...get('reserved',[]),date+' '+time]);sessionStorage.setItem('folia.receipt',JSON.stringify(receipt));
    for(const id of Object.keys(cart))change(id,-cart[id]);
    draft={};time='';showReceipt();
  };
}
function showReceipt(){
  const r=JSON.parse(sessionStorage.getItem('folia.receipt'));
  show('Agendamento confirmado!', '<p>Seu atendimento foi reservado nesta simulação.</p><strong>'+displayDate(r.date)+' às '+r.time+'</strong><p>'+r.items.join('<br>')+'</p><p>'+escapeHtml(r.data.nome)+'<br>CPF final '+escapeHtml(r.data.cpf.slice(-2))+'<br>'+escapeHtml(r.data.email)+'<br>Objetivo: '+escapeHtml(r.data.objetivo)+'</p><p>'+r.payment+'<br><strong>Total '+money(r.total)+'</strong></p>'+button('Concluir','catalog'));
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset,step=d.step||'';
  if(b.matches('.close')) dialog.close();
  else if(d.filter)cards(d.filter);
  else if(d.hour){time=d.hour;agenda()}
  else if('inc' in d || 'dec' in d || 'remove' in d){const id=d.inc??d.dec??d.remove;change(id,'remove' in d?-cart[id]:'inc' in d?1:-1);summary()}
  else if(step.startsWith('detail')){const id=Number(step.slice(6)),s=services[id];show(s[0],'<p>'+s[4]+'</p><p>'+s[5]+'</p><p>'+s[2]+' · <strong>'+money(s[3])+'</strong></p>'+button('Adicionar ao resumo','add'+id))}
  else if(step.startsWith('add')){change(Number(step.slice(3)),1);summary()}
  else if(step==='agenda')agenda();else if(step==='resumo')summary();else if(step==='patient')checkout();else if(step==='receipt')showReceipt();
  else if(step==='catalog'){dialog.close();location.hash='servicos';$('#servicos').scrollIntoView()}
});
document.addEventListener('change',e=>{if(e.target.id==='day'){date=e.target.value;time='';agenda()}});
$('#count').textContent=quantity();cards();
