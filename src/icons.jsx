// Hand-inked painterly icons in the style of Sylvy's reference: wobbly ink lines,
// flat indigo / periwinkle / ice-blue fills, a deep shadow side and glossy cream highlights.
const INK = '#232225'
const INDIGO = '#4A5082'
const DEEP = '#323761'
const PERI = '#7D86C2'
const ICE = '#B2C3CC'
const ICE_L = '#C7D6DE'
const CREAM = '#EDEAE2'

// Shared filters: a slight ink wobble so every edge looks hand drawn.
export function IconDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id="inkWobble" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="4" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}

// A filled shape with an ink outline plus a faint second "sketch" pass.
function S({ d, f, sw = 1.6 }) {
  return (
    <>
      <path d={d} fill={f} stroke={INK} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke={INK} strokeWidth={sw * 0.45} strokeOpacity=".4" transform="translate(.45 .35)" strokeLinejoin="round" />
    </>
  )
}
const Ln = ({ d, w = 1.1, o = 1, c = INK }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeOpacity={o} strokeLinecap="round" strokeLinejoin="round" />
const Gloss = ({ d, w = 1.5, o = 0.95 }) => <path d={d} fill="none" stroke={CREAM} strokeWidth={w} strokeOpacity={o} strokeLinecap="round" />
const Shade = ({ d, o = 0.55 }) => <path d={d} fill={DEEP} fillOpacity={o} />

const CAT = {
  add: (
    <>
      <S d="M14.5 6 Q17 5.2 19.5 6 L19.5 13.5 L27 13.5 Q27.8 16 27 18.5 L19.5 18.5 L19.5 26 Q17 26.8 14.5 26 L14.5 18.5 L7 18.5 Q6.2 16 7 13.5 L14.5 13.5 Z" f={CREAM} />
      <Gloss d="M16 8 V12" w={1.3} />
    </>
  ),
  all: (
    <>
      <Ln d="M17 10 V8.6 a2.8 2.8 0 1 1 2.8 -2.8" w={1.9} />
      <S d="M17 10 L4.5 20.2 Q3 22.8 6.4 22.8 H27.6 Q31 22.8 29.5 20.2 Z" f={PERI} />
      <Shade d="M17 10 L29.5 20.2 Q31 22.8 27.6 22.8 H22 Z" />
      <path d="M6 24.6 Q17 27.6 28 24.6" fill="none" stroke={DEEP} strokeOpacity=".35" strokeWidth="2.4" strokeLinecap="round" />
      <Gloss d="M8.5 20 L14.5 15" />
    </>
  ),
  tops: (
    <>
      <S d="M11 5 L14 4 Q17 8 20 4 L23 5 L31 11 L27.5 16.2 L24 13.6 V28 Q17 29.6 10 28 V13.6 L6.5 16.2 L3 11 Z" f={PERI} />
      <Shade d="M24 13.6 V28 Q21.5 28.7 19.6 28.9 Q22.4 21 21.2 12.4 Z" />
      <Ln d="M14.2 16.5 Q15.2 21 13.8 25.2 M24 13.6 L24.6 10.4" w={0.9} />
      <Gloss d="M12.2 9.6 Q11.3 12.6 12.4 15.4" />
      <Gloss d="M6.4 11.2 L8.3 9.8" w={1.2} />
    </>
  ),
  bottoms: (
    <>
      <S d="M9 3 H25 L27.6 29 Q23.8 30.2 19.6 29 L17 13 L14.4 29 Q10.2 30.2 6.4 29 Z" f="#9DAEDB" />
      <Shade d="M17 13 L19.6 29 Q21.2 29.5 22.6 29.4 L20.4 12 Z" o={0.4} />
      <Ln d="M9.2 7 H24.8 M17 7 V12" w={1.1} />
      <Ln d="M10.2 16 Q12.2 18.2 10.6 21.2 M23.4 17.6 Q25.2 20 23.8 23.2 M8 26 Q10.4 27 13 26" w={0.85} />
      <Gloss d="M11.6 9.4 L10.6 14.4" />
      <Gloss d="M22.2 9.6 L22.6 12.4" w={1.1} />
    </>
  ),
  jackets: (
    <>
      <S d="M9 6.4 Q17 2.6 25 6.4 L31 12.4 Q32.6 20 30.2 27 L25.6 27 L25.2 16 L25.2 28.8 Q17 31 8.8 28.8 L8.8 16 L8.4 27 L3.8 27 Q1.4 20 3 12.4 Z" f={INDIGO} />
      <S d="M11 6.6 Q17 10.6 23 6.6 Q22.2 2.6 17 2.6 Q11.8 2.6 11 6.6 Z" f={PERI} sw={1.3} />
      <Shade d="M25.2 16 L25.2 28.8 Q22 29.8 19.6 30 Q23 22 22.2 9 Z" o={0.6} />
      <Ln d="M9.4 13.4 Q17 15.6 24.6 13.4 M9.4 19.6 Q17 21.8 24.6 19.6 M9.4 25.4 Q17 27.4 24.6 25.4" w={1} />
      <Ln d="M17 9.6 V29.6" w={1.1} />
      <Gloss d="M11 10.6 Q12.6 11.8 14.2 11.2 M11.4 17 Q13 18.2 14.6 17.6 M19.6 22.8 Q21.2 23.8 22.8 23.2" />
      <path d="M4.6 15 Q3.9 19 4.7 22.6" fill="none" stroke={ICE_L} strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  shoes: (
    <>
      <ellipse cx="18" cy="28.4" rx="15" ry="2.2" fill={DEEP} fillOpacity=".35" />
      <S d="M3.4 22.6 Q2.4 15 6.4 12.2 Q11 11 15 8 Q19.4 6.8 21.4 10.4 Q24.2 15.2 30 16.6 Q33.2 18.2 32.6 22.6 Z" f={CREAM} />
      <S d="M2.8 22.6 H32.6 Q33.2 26.8 30 27.4 H5 Q2.2 26.8 2.8 22.6 Z" f={ICE} sw={1.4} />
      <Ln d="M15.6 11.6 l2.4 2.4 M18.4 10.6 l2.4 2.4" w={1} />
      <circle cx="8" cy="18" r="1.1" fill={PERI} stroke={INK} strokeWidth=".7" />
      <circle cx="11.4" cy="17.2" r="1.1" fill={PERI} stroke={INK} strokeWidth=".7" />
      <Gloss d="M6.2 14.4 Q9.6 13.2 12.4 11.6" w={1.3} />
      <path d="M24 19.4 Q28 20.2 31 19.6" fill="none" stroke={PERI} strokeWidth="1.1" strokeLinecap="round" />
    </>
  ),
  bags: (
    <>
      <path d="M11 13 Q17 0.8 23 13" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M11 13 Q17 0.8 23 13" fill="none" stroke={PERI} strokeWidth="1.4" strokeLinecap="round" />
      <S d="M5 13.2 Q17 10.4 29 13.2 Q31.2 21 28.6 28.6 Q17 30.6 5.4 28.6 Q2.8 21 5 13.2 Z" f={INDIGO} />
      <Shade d="M22 12.2 Q26 12.4 29 13.2 Q31.2 21 28.6 28.6 Q25.6 29.2 22.6 29.4 Q25 21 22 12.2 Z" o={0.6} />
      <Ln d="M5.6 19.6 Q17 22 28.6 19.6" w={1} />
      <Gloss d="M7.6 15.4 Q7 18 7.4 21.4" />
      <Gloss d="M10.4 23.4 Q12.4 24.4 14.4 24" w={1.2} />
    </>
  ),
  accessories: (
    <>
      <Ln d="M15.4 13.4 Q17 11.8 18.6 13.4" w={1.6} />
      <Ln d="M3 12.4 L1.4 10.6 M31 12.4 L32.6 10.6" w={1.4} />
      <S d="M2.8 12.4 Q2.8 10.6 5.6 10.6 H13.6 Q15.6 10.6 15.4 12.6 Q14.8 18.8 9.6 19.2 Q3.6 19.2 2.8 12.4 Z" f={DEEP} />
      <S d="M31.2 12.4 Q31.2 10.6 28.4 10.6 H20.4 Q18.4 10.6 18.6 12.6 Q19.2 18.8 24.4 19.2 Q30.4 19.2 31.2 12.4 Z" f={DEEP} />
      <Gloss d="M5.4 13 L9.4 13 M6.2 15.4 L8 15.4" w={1.2} />
      <Gloss d="M21.2 13 L25 13" w={1.2} />
      <path d="M12.6 14 Q12.4 16.4 10.8 17.4 M28.4 14 Q28.2 16.4 26.6 17.4" fill="none" stroke={PERI} strokeWidth="1" strokeLinecap="round" />
      <path d="M8 24 Q17 29.6 26 24" fill="none" stroke={INK} strokeWidth="1.3" strokeDasharray="1.2 2" strokeLinecap="round" />
      <circle cx="17" cy="27.4" r="1.8" fill={ICE} stroke={INK} strokeWidth="1" />
    </>
  ),
}

export function CatIcon({ name }) {
  return (
    <svg className="cat-icon" viewBox="0 0 34 32" width="34" height="32" aria-hidden="true">
      <g filter="url(#inkWobble)">{CAT[name] || CAT.all}</g>
    </svg>
  )
}

// 24 × 24 nav icons in the same hand.
const NAV = {
  home: (
    <>
      <S d="M4.4 11 V20.6 H19.6 V11" f={ICE} sw={1.5} />
      <S d="M2 12 L12 3.2 L22 12 Q20.6 13.2 19.4 12 L12 5.8 L4.6 12 Q3.4 13.2 2 12 Z" f={INDIGO} sw={1.5} />
      <S d="M9.6 20.6 V15 Q12 14 14.4 15 V20.6" f={PERI} sw={1.3} />
      <Gloss d="M6.4 12.6 V17" w={1.2} />
    </>
  ),
  outfits: (
    <>
      <S d="M8 3.6 L5 5 L2.6 10 L5.6 11.6 L7 9.6 V20.6 Q12 21.8 17 20.6 V9.6 L18.4 11.6 L21.4 10 L19 5 L16 3.6 Q12 7 8 3.6 Z" f={PERI} sw={1.5} />
      <Shade d="M17 9.6 V20.6 Q15.4 21 14.2 21.1 Q16 15 15.4 8.8 Z" />
      <Gloss d="M9 8.6 Q8.4 11 9.2 13.4" w={1.2} />
    </>
  ),
  favs: (
    <>
      <S d="M12 20.6 C4 14.6 2.6 10 4.6 6.8 C6.6 3.8 10.6 4.6 12 7.6 C13.4 4.6 17.4 3.8 19.4 6.8 C21.4 10 20 14.6 12 20.6 Z" f={INDIGO} sw={1.5} />
      <Shade d="M12 20.6 C17 16.8 19.6 13.6 19.8 10.6 Q16 15.4 12 17.4 Z" o={0.6} />
      <Gloss d="M6.4 8.2 Q7.4 6.8 9 7" w={1.3} />
    </>
  ),
  plan: (
    <>
      <S d="M3 6.4 Q3 5 4.6 5 H19.4 Q21 5 21 6.4 V19.6 Q21 21 19.4 21 H4.6 Q3 21 3 19.6 Z" f={ICE} sw={1.5} />
      <path d="M3.8 5.8 H20.2 V10 H3.8 Z" fill={INDIGO} />
      <Ln d="M3 10 H21 M8 3 V7 M16 3 V7" w={1.5} />
      <rect x="7" y="13" width="3.4" height="3" rx=".6" fill={PERI} stroke={INK} strokeWidth=".9" />
      <Ln d="M13.6 14.5 H17 M7.4 18.2 H10" w={1.2} />
      <Gloss d="M5 7.4 H8" w={1.1} />
    </>
  ),
}
export function NavIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <g filter="url(#inkWobble)">{NAV[name]}</g>
    </svg>
  )
}
