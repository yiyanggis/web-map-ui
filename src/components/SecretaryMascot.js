import '../styles/secretary.css'

export const elenaPortrait=`<svg viewBox="0 0 110 132" aria-hidden="true" stroke="#462624" stroke-width="2" stroke-linejoin="round">
 <g class="elena-head">
 <ellipse cx="52" cy="20" rx="23" ry="17" fill="#70382a"/>
 <path d="M36 16Q48 2 62 11M31 26Q50 17 73 26" fill="none" stroke="#edb94f" stroke-width="5"/>
 <path fill="#613129" d="M18 77Q1 21 51 20Q100 19 90 74L78 88H30Z"/>
 <path fill="#ffcca0" d="M21 55Q38 55 58 31Q65 50 86 54L85 61C101 53 96 76 84 73Q79 91 54 92Q27 91 23 73C10 75 8 54 22 61Z"/>
 <path d="M22 47Q30 31 48 30M70 32Q80 35 84 44" fill="none" stroke="#ad6442" stroke-width="4" stroke-linecap="round"/>
 <g fill="#ef8c73" stroke="none"><ellipse cx="31" cy="74" rx="7" ry="4"/><ellipse cx="76" cy="74" rx="7" ry="4"/></g>
 <path d="M32 54Q37 50 43 53M63 53Q70 50 75 54M47 79Q53 85 60 78" fill="none" stroke-linecap="round"/>
 <g class="elena-eyes" fill="#352329"><ellipse cx="39" cy="65" rx="3" ry="5"/><ellipse cx="68" cy="65" rx="3" ry="5"/></g>
 <g fill="none" stroke="#865322"><circle cx="38" cy="65" r="12"/><circle cx="69" cy="65" r="12"/><path d="M50 64Q53 61 57 64M26 63L20 60M81 63L87 60"/></g>
 <g fill="#ffd76e"><circle cx="19" cy="74" r="4"/><circle cx="89" cy="74" r="4"/></g></g>
 <path d="M18 117Q20 91 45 90H63Q86 93 90 118Q53 139 18 117Z" fill="#13615f"/>
 <path d="M34 93L45 89L54 96L63 89L73 94L54 116Z" fill="#fff5df"/>
 <circle cx="54" cy="99" r="5" fill="#eeb344"/>
 <g transform="rotate(-12 74 111)"><rect x="53" y="95" width="35" height="33" rx="4" fill="#944830"/><path stroke="#ffcf70" d="M60 96V127M66 104H82M66 110H78"/></g>
 <path d="M28 112L45 116" stroke="#edb94f" stroke-width="6"/>
 <g fill="#ffcca0"><circle cx="43" cy="115" r="8"/><circle cx="85" cy="114" r="8"/></g>
 </svg>`

export function secretaryMascot(role){
 const root=document.createElement('aside')
 root.className='elena'
 root.innerHTML=`
 <button class="elena-face" aria-label="Talk to Elena, ${role}" aria-expanded="false">
 ${elenaPortrait}<b aria-hidden="true">!</b></button>
 <div class="elena-note" hidden><button aria-label="Close Elena’s advice">×</button>
 <strong>Elena</strong><small>${role}</small><p aria-live="polite"></p><div></div></div>`
 document.body.append(root)
 const face=root.firstElementChild, note=root.lastElementChild
 function toggle(open){
  note.hidden=!open
  face.setAttribute('aria-expanded',String(open))
  if(open)face.lastElementChild.hidden=true
 }
 face.onclick=()=>toggle(note.hidden)
 note.firstElementChild.onclick=()=>{toggle(false);face.focus()}
 root.onkeydown=e=>{if(e.key==='Escape')note.firstElementChild.click()}
 document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))toggle(false)})
 return (message,actions)=>{
  const line=note.querySelector('p')
  if(line.textContent===message)return
  line.textContent=message
  face.lastElementChild.hidden=!note.hidden
  note.lastElementChild.replaceChildren(...actions.map(([label,run])=>{
   const button=document.createElement('button')
   button.textContent=label
   button.onclick=()=>{toggle(false);face.focus();run()}
   return button
  }))
 }
}
