import React from 'react'
import DuckArt from './DuckArt.jsx'
import '../styles/flight.css'

function Plane({arrived}) {
  return <svg viewBox="0 0 180 140" width="180" className="plane">
    <g stroke="#163754" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path fill="#f55636" d="M14 88L6 51Q22 45 37 81M86 84L62 51Q82 44 117 85"/>
      <svg x="44" y="4" width="104" height="104"><DuckArt motion={arrived?'cheer':'default'}/></svg>
      <path fill="#e7fbff" d="M117 78L132 55Q146 57 145 81Z"/>
      <path fill="#ff6141" d="M9 78Q21 74 67 76Q104 92 125 73Q157 68 157 90Q156 116 109 113Q45 108 9 86Z"/>
      <path d="M22 83Q91 101 146 89" stroke="#fff3bc" fill="none" strokeWidth="6"/>
      <path fill="#ffc73b" d="M133 73Q124 95 136 111Q158 108 158 89Q157 71 133 73Z"/>
      <path fill="#ffe171" d="M110 91Q91 131 45 130L73 93Z"/>
      <path d="M59 116L81 119" stroke="#fa663f" strokeWidth="6"/>
      <ellipse className="prop" cx="160" cy="90" rx="3" ry="34" fill="#18445a"/>
      <circle cx="161" cy="90" r="7" fill="#ff7549"/>
    </g>
  </svg>
}

export default function FlightLoader({progress:p, title, label, message}) {
  const done = p >= 100
  return <div className="yg-flight">
    <article>
      <div className="sky">
        <svg viewBox="0 0 720 300" preserveAspectRatio="none" width="100%" height="100%">
          <defs>
            <path id="cloud" d="M0 0Q-3-22 22-21C30-59 86-57 91-23Q125-28 128 0Z"/>
            <path id="pine" d="M0 0L13-24H6L18-51L31-24H24L37 0Z"/>
          </defs>
          <circle cx="602" cy="65" r="47" fill="#fff3ad" opacity=".5"/>
          <circle cx="602" cy="65" r="35" fill="#ffdb65"/>
          <g fill="#fff" opacity=".89">
            <use href="#cloud" x="39" y="79"/><use href="#cloud" x="562" y="100"/>
            <use href="#cloud" transform="translate(390 53) scale(.54)"/>
          </g>
          <path fill="#85c7ce" d="M0 234L109 142L167 194L222 158L365 277L527 169L570 204L636 142L720 209V300H0Z"/>
          <path fill="#effcf4" d="M68 177L109 142L150 179L121 169L109 179L96 167ZM598 178L636 142L679 176L646 168L632 177L621 168Z"/>
          <path fill="#78bb85" d="M0 195Q108 179 330 266Q597 163 720 218V300H0Z"/>
          <path fill="#bade85" d="M0 283Q248 168 501 253L720 222V300H0Z"/>
          <path fill="#54b6d0" d="M355 241Q507 249 392 270Q350 281 490 300H270Q265 272 387 262Q478 254 355 241"/>
          <path fill="#258e78" d="M0 222Q128 230 273 300H0ZM720 216Q551 244 476 300H720Z"/>
          <g fill="#17695f">{[7,34,65,109,556,597,643,681].map((x,i)=><use key={x} href="#pine" transform={'translate('+x+' '+(267+14*Math.sin(i))+') scale('+(i%2?1.1:.76)+')'}/>)}</g>
        </svg>
        <div className="route">
          <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 90 Q50 -50 100 90" fill="none" stroke="#24658a" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 9" vectorEffect="non-scaling-stroke"/>
          </svg>
          {!done && <i className="pin"/>}
          <div className="pilot" style={{left:p+'%',top:(90-280*p/100*(1-p/100))+'%'}}><Plane arrived={done}/></div>
        </div>
      </div>
      <section>
        <div className="label">{label}</div>
        <h1>{title}</h1>
        <div className="info"><span role="status">{message}</span><b>{Math.floor(p)}%</b></div>
        <progress value={p} max="100" aria-label="Map loading"/>
      </section>
    </article>
  </div>
}
