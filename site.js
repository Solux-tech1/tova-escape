document.documentElement.classList.add('js')
const zh=document.documentElement.lang.startsWith('zh')
const menu=document.querySelector('nav'),toggle=document.querySelector('#toggle')
function expand(open){
 menu.classList.toggle('open',open)
 toggle.setAttribute('aria-expanded',String(open))
}
toggle.onclick=()=>{expand(!menu.classList.contains('open'));if(menu.classList.contains('open')) menu.querySelector('a').focus()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){expand(false);toggle.focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('header')) expand(false)})
const slides=[...document.querySelectorAll('figure')]
let current=0
document.querySelectorAll('.controls button').forEach((button,i)=>button.onclick=()=>{
 slides[current].hidden=true
 current=(current+(i?1:-1)+slides.length)%slides.length
 slides[current].hidden=false
})
const form=document.querySelector('form')
if(form){
 const {trip,date,travellers,message}=form.elements
 const statusBox=form.querySelector('[role=status]'),send=form.querySelector('button')
 trip.value=new URLSearchParams(location.search).get('trip')||''
 const now=new Date()
 date.min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 function sync(){
  const visa=['visa','china-l','china-q2','china-stay'].includes(trip.value)
  document.querySelector('#group').hidden=travellers.disabled=visa
  document.querySelector('.lang').search=trip.value?'?trip='+trip.value:''
  const chinaTrip=['china-all','china','pudong','guilin'].includes(trip.value)
  message.placeholder=chinaTrip?(zh?'想去的城市、旅行天数、兴趣及签证需求':'Cities, trip length, interests and any visa needs'):trip.value.startsWith('china-')?(zh?'护照签发国家或地区、来华目的及停留时间，请勿填写护照号码。':'Passport country or region, purpose and length of stay. No passport numbers.'):visa?(zh?'现居国家或地区、访问目的和预计停留时间':'Country of residence, purpose and length of stay'):(zh?'请告诉我们你的计划和需要。':'Tell us about your plans and preferences.')
 }
 trip.onchange=sync
 sync()
 form.onsubmit=async e=>{
  e.preventDefault()
  if(send.disabled)return
  if(!message.value.trim()||!form.elements.namedItem('name').value.trim()){statusBox.textContent=zh?'请填写姓名和咨询内容。':'Please enter your name and a message.';return}
  const payload=new FormData(form)
  payload.set('trip',trip.selectedOptions[0].text)
  send.disabled=true
  statusBox.textContent=zh?'提交中…':'Sending…'
  try{
   const response=await fetch('https://formsubmit.co/ajax/travel@tovalegal.co.uk',{method:'POST',body:payload,headers:{Accept:'application/json'},signal:AbortSignal.timeout(18000)})
   const result=await response.json()
   if(!response.ok||String(result.success)!=='true'||/activat|confirm your email/i.test(result.message||''))throw Error()
   statusBox.textContent=zh?'已提交咨询，请留意电子邮件。':'Enquiry submitted. Please look out for our email.'
   form.reset();sync()
  }catch{
   statusBox.textContent=zh?'无法确认提交，请稍后重试或发邮件至 travel@tovalegal.co.uk。':'Submission could not be confirmed. Please retry or email travel@tovalegal.co.uk.'
  }finally{send.disabled=false}
 }
}
if(form){
 const language=document.querySelector('.lang')
 language.addEventListener('click',e=>{
  if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button!==0)return
  if(!form.elements.namedItem('name').value&&!form.elements.email.value&&!form.elements.date.value&&!form.elements.travellers.value&&!form.elements.message.value)return
  if(!confirm(zh?'切换语言将清空已填写的个人资料，是否继续？':'Changing language will clear your personal details. Continue?')) e.preventDefault()
 })
}
