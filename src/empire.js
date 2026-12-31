// Framework-independent so the map and future clients can share the HTTP contract.
export function empireClient(region,request=fetch){
  const path='/api/empire/saves/'+encodeURIComponent(region)
  async function call(url,body){
    const response=await request(url,{credentials:'same-origin',cache:'no-store',
      ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
    const data=await response.json().catch(()=>null)
    if(!response.ok||!data){
      const error=new Error(data?.message||'Cloud unavailable. Local saves still work.')
      error.status=response.status
      throw error
    }
    return data
  }
  return {
    session:()=>call('/api/auth/me'),
    login:(email,password)=>call('/api/auth/login',{email,password}),
    logout:()=>call('/api/auth/logout',{}),
    read:()=>call(path),
    write:(accountId,revision,state)=>call(path,{accountId,revision,state})
  }
}

export function empireCloud({region,snapshot,restore,client=empireClient(region)}){
  const place=region==='nyc'?'NYC':'Livingston'
  const dialog=document.createElement('dialog')
  dialog.className='empire-cloud'
  dialog.setAttribute('aria-label','Empire cloud saves')
  dialog.innerHTML=`<button class="close" aria-label="Close cloud saves">×</button>
    <strong>EMPIRE · CLOUD</strong><h2></h2>
    <p class="status" role="status"></p>
    <form hidden><label>Email<input type="email" name="email" autocomplete="username" required></label>
    <label>Password<input type="password" name="password" autocomplete="current-password" required></label>
    <button>Sign in</button></form>
    <div hidden><p class="summary"></p><button class="upload">Save to cloud</button>
    <button class="download">Load from cloud</button> <button class="logout">Sign out</button></div>
    <button class="refresh">Refresh</button>
    <small>One cloud save per region. Local progress stays on this browser, even after sign-out.</small>`
  document.body.append(dialog)
  const el=s=>dialog.querySelector(s)
  const form=el('form'),actions=el('div'),status=el('.status')
  el('h2').textContent=place
  let current,enabled=false,busy=false
  function buttons(){
    for(const b of dialog.querySelectorAll('button:not(.close)'))b.disabled=busy
    el('.upload').disabled=busy||!enabled||!current
    el('.download').disabled=busy||!current?.save
  }
  async function run(fn){
    if(busy)return
    busy=true;buttons()
    try{await fn()}catch(error){
      status.textContent=error.message
      if([401,409].includes(error.status)){current=null;actions.hidden=true;form.hidden=error.status!==401}
    }finally{busy=false;buttons()}
  }
  function summary(){
    const s=current.save
    el('.summary').textContent=s?'Level '+s.state.house.level+' · '+s.state.base+' · revision '+s.revision+' · '+new Date(s.updatedAt).toLocaleString():'No cloud save yet.'
  }
  async function refresh(){
    current=null;actions.hidden=form.hidden=true
    status.textContent='Checking account…'
    const {user}=await client.session()
    const result=await client.read()
    if(!user||String(user.id||user._id)!==result.accountId)throw Error('Account changed. Refresh to continue.')
    current=result
    status.textContent='Signed in as '+user.name
    actions.hidden=false
    summary()
  }
  function notify(){
    if(typeof BroadcastChannel!=='undefined'){
      const channel=new BroadcastChannel('ygis-session')
      channel.postMessage('changed');channel.close()
    }
  }
  form.onsubmit=e=>{
    e.preventDefault()
    run(async()=>{
      const credentials=new FormData(form)
      form.reset()
      await client.login(credentials.get('email'),credentials.get('password'))
      notify();await refresh()
    })
  }
  el('.upload').onclick=()=>run(async()=>{
    const state=snapshot()
    if(current.save&&!confirm('Replace the displayed '+place+' cloud save with your local progress?'))return
    const meta=await client.write(current.accountId,current.save?.revision||0,state)
    current.save={...meta,state}
    summary();status.textContent='Cloud save complete.'
  })
  el('.download').onclick=()=>run(async()=>{
    const latest=await client.read()
    if(latest.accountId!==current.accountId||latest.save?.revision!==current.save.revision){
      throw Object.assign(Error('Account or save changed. Refresh to continue.'),{status:409})
    }
    await restore(latest.save.state)
  })
  el('.logout').onclick=()=>run(async()=>{
    await client.logout();notify()
    current=null;actions.hidden=true;form.hidden=false;status.textContent='Signed out.'
  })
  el('.refresh').onclick=()=>run(refresh)
  el('.close').onclick=()=>dialog.close()
  dialog.onclose=()=>form.reset()
  return {open(){dialog.showModal();run(refresh)},enable(value){enabled=value;buttons()}}
}
