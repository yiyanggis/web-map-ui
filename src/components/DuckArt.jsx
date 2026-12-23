import React, { useId } from "react";

export default function DuckArt({ motion }) {
  const id = useId().replaceAll(":", "");
  const yellow = "url(#down" + id + ")";
  const orange = "#ff912c";
  const brown = "#502d22";
  return <svg viewBox="0 0 160 160" className={"yg-art yg-" + motion} aria-hidden="true"
    stroke={brown} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill={yellow}>
    <defs>
      <radialGradient id={"down"+id} cx="42%" cy="32%" r="70%">
        <stop stopColor="#fff697"/><stop offset=".62" stopColor="#ffde4b"/><stop offset="1" stopColor="#f7a525"/>
      </radialGradient>
    </defs>
    <g className="yg-water" fill="none" stroke="#47a7b9" strokeWidth="4">
      <ellipse cx="80" cy="136" rx="63" ry="10" fill="#a1e6ee" />
      <path stroke="white" d="M34 136q15 5 36 4m34-1 19-3"/>
    </g>
    <g className="yg-front">
      <ellipse cx="80" cy="146" rx="51" ry="8" fill="#203654" opacity=".2" stroke="none"/>
      <g className="yg-body">
        <path d="M40 122Q28 80 80 74Q132 80 120 122C112 151 48 151 40 122Z"/>
        <ellipse cx="80" cy="121" rx="26" ry="18" fill="#fff5bf" stroke="none"/>
        {[-1,1].map(side=><g key={side} transform={side===1?"":"translate(160) scale(-1 1)"}>
          <path fill={orange} d="M94 132Q104 120 114 133Q126 134 119 142Q120 150 108 148Q95 151 91 144Z"/>
          <path d="M100 141l2-5m9 5-2-5" fill="none" stroke="#c45124" strokeWidth="2"/>
        </g>)}
        <path fill="#158b85" d="M94 99q32 0 39 17l-13-1 2 11q-18-5-28-27Z"/>
        <path fill="#11736e" d="M44 85Q80 102 116 85L113 102Q82 123 47 102Z"/>
        <path stroke="#72d4af" strokeWidth="3" fill="none" d="M54 102q22 10 42 4"/>
        <circle cx="82" cy="108" r="9" fill="#ffbe4b"/>
        <path d="M87 102l-3 8-7 4 3-8Z" fill="#b84029" stroke="none"/>
        <g className="yg-head">
          <path d="M33 58Q35 25 69 20Q59 6 76 11L85 17Q92 3 98 9Q102 13 96 21Q124 27 127 58C153 116 7 116 33 58Z"/>
          <path stroke="#fff7b0" strokeWidth="5" fill="none" d="M44 48Q49 36 61 33"/>
          {[54,106].map(x=><g key={x}>
            <ellipse cx={x+(x<80?-8:8)} cy="74" rx="10" ry="5.5" fill="#fc9265" stroke="none"/>
            <g className="yg-eyes">
              <ellipse cx={x} cy="59" rx="7.8" ry="10.3" fill="#322632" stroke="none"/>
              <circle cx={x-2} cy="55" r="3.1" fill="white" stroke="none"/>
              <circle cx={x+3} cy="63" r="1.4" fill="#fff4b5" stroke="none"/>
            </g>
            <path className="yg-happy" fill="none" d={"M"+(x-8)+" 61q8-14 16 0"}/>
            <path className="yg-sad" fill="none" d={"M"+(x-8)+" 58q8 10 16 0"}/>
          </g>)}
          <g className="yg-mouth"><path fill="#72262b" d="M63 75Q80 101 97 75Z"/>
            <ellipse fill="#fc8b80" stroke="none" cx="80" cy="84" rx="6" ry="2.5"/></g>
          <path fill={orange} d="M60 73Q60 69 69 68Q80 59 91 68Q100 69 100 73Q80 86 60 73Z"/>
          <path d="M71 70l4-2" stroke="#ffe0a0" strokeWidth="3"/>
        </g>
        {[1,-1].map(side=><g key={side} transform={side===1?"":"translate(160) scale(-1 1)"}>
          <g className={side===1?"yg-wing yg-cover":"yg-wing"}>
            <path d="M110 98Q120 89 130 108Q138 126 126 122Q125 134 116 126Q107 134 106 120Z"/>
            <path d="M115 102q4-2 9 7" stroke="#fff498" strokeWidth="3" fill="none"/>
          </g>
        </g>)}
        <path className="yg-facepalm" d="M111 113Q79 83 51 69Q37 63 49 57Q43 47 61 49Q61 38 82 46Q113 52 120 99Q124 110 111 113Z"/>
      </g>
      <g className="yg-notes" fill="#128584" stroke="#fff" strokeWidth="1.8">
        {[0,1,2].map(i=><g key={i} transform={"translate("+[12,130,117][i]+" "+[50,59,33][i]+")"}>
          <path d="M0 0v-21l14-3v8l-9 2V0C5 10-10 11-10 4Q-10-2 0 0Z"/></g>)}
      </g>
      <g className="yg-sigh" stroke="#558394" strokeWidth="2" fill="#eefcff">
        <path d="M67 88L49 91C44 79 32 87 33 92C16 91 18 112 32 110C35 120 51 114 50 104Z"/>
      </g>
    </g>
    <g className="yg-side">
      <path d="M36 88Q46 61 72 76L110 104Q128 102 139 90Q143 141 82 139Q37 138 36 88Z"/>
      <path fill="#158b85" d="M38 84L85 80L91 95L45 107Z"/>
      <path d="M22 54Q25 19 64 25L76 16L74 27Q103 42 93 72Q81 99 43 91Q14 86 22 54Z"/>
      <path fill={orange} d="M35 67Q21 61 9 70Q5 83 33 80Q40 72 35 67Z"/>
      <ellipse cx="46" cy="55" rx="7" ry="10" fill="#322632" stroke="none"/>
      <circle cx="44" cy="51" r="3" fill="white" stroke="none"/>
      <ellipse cx="62" cy="71" rx="10" ry="5" fill="#fc9265" stroke="none"/>
      <path className="yg-paddle" d="M72 112Q85 89 118 108Q107 135 77 124Z"/>
    </g>
  </svg>;
}
