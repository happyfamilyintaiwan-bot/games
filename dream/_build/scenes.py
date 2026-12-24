"""八種夢的場景（自己畫的 SVG，viewBox 0 0 300 380）與鐵窗花紋。"""
INK = '#22313a'


def tooth(x, y, s=1, r=0):
    return f'<path transform="translate({x} {y}) rotate({r}) scale({s})" d="M-17-20q17-10 34 0q9 14 0 30q-4 20-9 20q-6 0-8-16q-2 16-8 16q-5 0-9-20q-9-16 0-30z" fill="#fffdf6" stroke="{INK}" stroke-width="2.5"/>'


def bird(x, y, s=1):
    return f'<path transform="translate({x} {y}) scale({s})" d="M-14-5q8-7 14 4q6-11 14-4" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'


SCENES = {
'snake': f'''<rect width="300" height="380" fill="#8fb3a6"/><path d="M0 250h300v130H0z" fill="#d9b98c"/><path d="M0 285h300M0 325h300M90 250l-30 130M210 250l30 130" stroke="#c4a173" stroke-width="2"/>
<rect x="172" y="50" width="92" height="200" fill="#2f4a55"/><path d="M172 50l-38 22v208l38-30z" fill="#c4704f"/><circle cx="144" cy="170" r="4" fill="#ffd98a"/><circle cx="228" cy="92" r="14" fill="#f6ecc9"/>
<path d="M52 306q42-52 84-14t78-14t26-46t-38 4" fill="none" stroke="#2f6b57" stroke-width="21" stroke-linecap="round"/><path d="M52 306q42-52 84-14t78-14t26-46t-38 4" fill="none" stroke="#e8cf7c" stroke-width="4" stroke-dasharray="3 14" stroke-linecap="round"/><circle cx="201" cy="233" r="3.5" fill="#fff"/><path d="M191 239l-15 5m8-2l-5 7" stroke="#c23f2c" stroke-width="2.5" fill="none"/>
<path d="M42 336q2-14 22-14q24 0 24 12q0 10-23 10t-23-8z" fill="#f3e3d0" stroke="{INK}" stroke-width="2.5"/><path d="M42 333q2-18 24-14l2 22q-24 4-26-8z" fill="#5b7fa3" stroke="{INK}" stroke-width="2.5"/>''',

'teeth': f'''<rect width="300" height="380" fill="#a9c7cf"/><path d="M0 60h300M0 120h300M0 180h300M60 0v240M120 0v240M180 0v240M240 0v240" stroke="#94b5be" stroke-width="2"/>
<rect x="82" y="36" width="136" height="176" rx="68" fill="#eef6f3" stroke="{INK}" stroke-width="4"/><circle cx="150" cy="118" r="38" fill="#f0c9a8"/><path d="M110 116q0-48 40-48t40 48q-12-26-40-26t-40 26z" fill="#3c3432"/><circle cx="136" cy="120" r="4" fill="{INK}"/><circle cx="164" cy="120" r="4" fill="{INK}"/><ellipse cx="150" cy="138" rx="9" ry="8" fill="#7c2f2b"/><path d="M104 200q8-44 46-44t46 44q-20 12-46 12t-46-12z" fill="#c4704f"/>
<path d="M0 252h300v128H0z" fill="#f3efe4"/><path d="M50 268h200q-8 86-100 86T50 268z" fill="#fff" stroke="{INK}" stroke-width="3"/><path d="M76 284h148q-14 52-74 52t-74-52z" fill="#cfe3e6"/>
{tooth(112, 306, .62, -18)}{tooth(150, 316, .62, 8)}{tooth(188, 304, .62, 28)}
<path d="M222 236h40l-5 52h-30z" fill="#e2a34f" stroke="{INK}" stroke-width="3"/><path d="M236 236l-8-44M248 236l10-40" stroke="#c23f2c" stroke-width="5" stroke-linecap="round"/>''',

'fall': '''<rect width="300" height="380" fill="#38506b"/><g fill="#f6ecc9"><circle cx="190" cy="36" r="2"/><circle cx="268" cy="44" r="2.5"/><circle cx="150" cy="70" r="2"/><circle cx="272" cy="190" r="2"/></g>
<path d="M0 82h112v298H0z" fill="#b9785a"/><path d="M0 70h124v18H0z" fill="#e0a67d"/><g fill="#ffd98a"><path d="M18 120h26v36H18zM64 200h26v36H64zM18 280h26v36H18z"/></g><g fill="#7d4c3b"><path d="M64 120h26v36H64zM18 200h26v36H18zM64 280h26v36H64z"/></g>
<path d="M130 120v60M176 100v70M206 250v60" stroke="#8fa6bd" stroke-width="3" stroke-linecap="round"/>
<g transform="translate(152 212) rotate(28)"><path d="M-4 14l-30 34M8 14l26 36M-10-14l-36-24M14-12l36-20" stroke="#f0c9a8" stroke-width="11" stroke-linecap="round"/><path d="M-19-24q20-10 40 0l-4 50h-32z" fill="#e2a34f"/><circle cy="-42" r="19" fill="#f0c9a8"/><path d="M-20-44q0-22 20-22t20 22q-10-9-20-9t-20 9z" fill="#2b2523"/></g>
<g transform="translate(231 102) rotate(-20)"><ellipse rx="36" ry="9" fill="#c23f2c"/><path d="M-20-2q0-26 20-26t20 26z" fill="#d9583f"/></g>
<path d="M112 380q30-40 70-24q30-28 60-6q34-14 58 10v20z" fill="#6f879f"/>''',

'chase': f'''<rect width="300" height="380" fill="#4b5874"/><path d="M0 0h104l24 190L0 330zM300 0h-86l-34 190 120 140z" fill="#35405a"/><path d="M128 190h52l120 140v50H0v-50z" fill="#8791a5"/><path d="M152 200l-10 180M158 200l12 180" stroke="#a5aebe" stroke-width="3" stroke-dasharray="16 14"/>
<path d="M69 115v130" stroke="{INK}" stroke-width="6"/><circle cx="69" cy="95" r="44" fill="#ffd98a" opacity=".35"/><circle cx="69" cy="95" r="17" fill="#ffd98a"/>
<path d="M201 82q-34 0-34 44q0 20-10 50q-6 26 44 26t44-26q-10-30-10-50q0-44-34-44z" fill="#161b2a"/><circle cx="189" cy="124" r="5" fill="#f6ecc9"/><circle cx="213" cy="124" r="5" fill="#f6ecc9"/>
<g transform="translate(108 262)"><path d="M0 28l-28 34-20-6M6 28l24 26 4 30M-8-6l-32 22M12-6l28 16" stroke="#f0c9a8" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-16-16q16-8 32 0l-4 48h-26z" fill="#c4704f"/><circle cy="-33" r="18" fill="#f0c9a8"/><path d="M-19-32q-2-24 20-24q20 0 18 20q-10-7-18-7z" fill="#2b2523"/></g>
<g transform="translate(216 328) rotate(-14)"><path d="M-28 8q0-22 14-20l12 8q24 2 30 14v6h-56z" fill="#fffdf6" stroke="{INK}" stroke-width="2.5"/><path d="M-28 9h56v8h-56z" fill="#c23f2c"/></g>''',

'exam': f'''<rect width="300" height="380" fill="#d8cfae"/><path d="M0 0h300v150H0z" fill="#e8e0c5"/><path d="M22 34h130v84H22z" fill="#47695c" stroke="#8a6440" stroke-width="6"/><path d="M40 62h60M40 82h86" stroke="#cfe0d6" stroke-width="4" stroke-linecap="round"/>
<circle cx="210" cy="80" r="44" fill="#fffdf6" stroke="{INK}" stroke-width="5"/><path d="M210 80V50M210 80l22 14" stroke="{INK}" stroke-width="5" stroke-linecap="round"/><path d="M210 80l-24 18" stroke="#c23f2c" stroke-width="3"/><path d="M262 48q14 30 2 62M274 40q18 38 2 78" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>
<path d="M14 186h272l14 194H0z" fill="#c08a57"/><path d="M14 186h272l2 14H12z" fill="#d6a572"/>
<g transform="rotate(-5 144 258)"><path d="M84 206h122v118H84z" fill="#fffdf6" stroke="{INK}" stroke-width="2.5"/><path d="M98 226h44" stroke="{INK}" stroke-width="4"/><path d="M98 250h94M98 272h94M98 294h94" stroke="#cbc3ad" stroke-width="2.5"/><path d="M178 222q2-10 10-8q9 3 1 11q-4 3-4 7M185 238v2" stroke="#c23f2c" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>
<g stroke="{INK}" stroke-width="2"><path d="M220 298l26 14-5 9-26-14z" fill="#e2a34f"/><path d="M252 322l22 12-1 8-26-11z" fill="#e2a34f"/><path d="M273 334l12 11-13-3z" fill="#f0d9b5"/></g>''',

'fly': f'''<rect width="300" height="380" fill="#9cc6d8"/><circle cx="58" cy="66" r="30" fill="#ffe6a6"/><g fill="#fff" opacity=".85"><ellipse cx="96" cy="118" rx="52" ry="14"/><ellipse cx="246" cy="222" rx="58" ry="15"/><ellipse cx="40" cy="246" rx="44" ry="11"/></g>
{bird(216, 62)}{bird(246, 82, .8)}{bird(232, 104, .65)}{bird(264, 54, .6)}
<g transform="translate(141 167) rotate(-14)"><path d="M-16 4l-66 16M-16 12l-58 32" stroke="#f0c9a8" stroke-width="11" stroke-linecap="round"/><path d="M24-4l46-34M24 6l50 8" stroke="#f0c9a8" stroke-width="10" stroke-linecap="round"/><path d="M-26-10q28-14 58-6v22q-30 14-58 8z" fill="#c23f2c"/><circle cx="48" cy="-8" r="18" fill="#f0c9a8"/><path d="M34-20q8-14 24-7q12 6 6 20q-8-10-20-8q-6 12-12 12z" fill="#2b2523"/></g>
<path d="M0 306q80-34 160-12t140-16v102H0z" fill="#7fa67c"/><path d="M0 340q100-30 300-4v44H0z" fill="#6a936a"/>
<g stroke="{INK}" stroke-width="2"><path d="M62 318h30v24H62z" fill="#f3e3d0"/><path d="M57 319l20-18 20 18z" fill="#c4704f"/><path d="M104 326h22v18h-22z" fill="#f3e3d0"/><path d="M100 327l15-14 15 14z" fill="#5b7fa3"/></g><path d="M200 380q-6-40 40-58" stroke="#e8dcb8" stroke-width="7" fill="none"/>''',

'gone': f'''<rect width="300" height="380" fill="#e3c9a0"/><path d="M106 40h88v104h-88z" fill="#fbe9bd" stroke="#8a6440" stroke-width="5"/><path d="M150 40v104M106 92h88" stroke="#8a6440" stroke-width="4"/><path d="M106 146L40 380h210l-56-234z" fill="#fff3cf" opacity=".4"/>
<path d="M249 66v18M222 100q27-30 54 0" stroke="{INK}" stroke-width="4" fill="none"/><path d="M222 100q27-22 54 0l12 78-20 4v36h-38v-36l-20-4z" fill="#5f7d8c" stroke="{INK}" stroke-width="2.5"/><path d="M249 90v126" stroke="{INK}" stroke-width="2"/><g fill="#ffd98a"><circle cx="255" cy="120" r="3"/><circle cx="255" cy="146" r="3"/><circle cx="255" cy="172" r="3"/></g>
<path d="M44 278q-4-88 52-88t52 88z" fill="#8a9a74"/><circle cx="96" cy="162" r="30" fill="#eec6a4"/><path d="M65 160q-2-34 31-34t31 34q-12-16-31-16t-31 16z" fill="#e9e6df"/><path d="M82 165q5-5 9 0M103 165q5-5 9 0M88 177q8 7 17 0" stroke="{INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M20 268h260v18H20z" fill="#a8703f"/><path d="M42 286v94M258 286v94" stroke="#8a5a32" stroke-width="12"/>
<g stroke="{INK}" stroke-width="2.5"><path d="M148 244h30l-3 24h-24z" fill="#fffdf6"/><path d="M192 244h30l-3 24h-24z" fill="#fffdf6"/></g><path d="M158 234q-6-8 0-16M168 234q6-8 0-16M202 234q-6-8 0-16M212 234q6-8 0-16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>''',

'quake': f'''<rect width="300" height="380" fill="#c7b3b0"/><path d="M0 286h300v94H0z" fill="#8f7470"/>
<path d="M150 0l-16 62" stroke="{INK}" stroke-width="4"/><g transform="translate(132 70) rotate(14)"><path d="M-46 38q6-44 46-44t46 44z" fill="#e2a34f" stroke="{INK}" stroke-width="3"/><circle cy="42" r="12" fill="#fff3cf"/></g><path d="M66 70q-14 20-6 44M50 62q-18 28-6 62M206 74q12 20 4 44" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
<g transform="translate(240 144) rotate(22)"><path d="M-30-36h60v72h-60z" fill="#fffdf6" stroke="#8a6440" stroke-width="6"/><path d="M-22 22l16-24 12 14 8-10 12 20z" fill="#7fa67c"/><circle cx="8" cy="-16" r="6" fill="#ffd98a"/></g>
<path d="M28 226h206v18H28z" fill="#a8703f"/><path d="M44 244v124M218 244v124" stroke="#8a5a32" stroke-width="13"/><path d="M160 226l4-26h28l4 26z" fill="#5b7fa3"/>
<path d="M162 346q30 0 22-28" stroke="#c4704f" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M92 350q-6-54 34-54t36 54z" fill="#e8dcc6"/><path d="M96 296l-4-28 20 12h20l20-12-4 28q0 26-26 26t-26-26z" fill="#e8dcc6"/><path d="M92 268l20 12-17 8z" fill="#c4704f"/><circle cx="112" cy="298" r="5.5" fill="{INK}"/><circle cx="133" cy="298" r="5.5" fill="{INK}"/><path d="M119 307h7l-3.5 4z" fill="#c23f2c"/>
<path d="M8 330q10-10 20 0t20 0M240 330q10-10 20 0t20 0" stroke="#f3e3d0" stroke-width="3" fill="none"/>''',
}


def flower(x, y, r):
    petals = ''.join(f'<ellipse cx="{x}" cy="{y - r * .55:.1f}" rx="{r * .3:.1f}" ry="{r * .45:.1f}" transform="rotate({a} {x} {y})"/>' for a in range(0, 360, 60))
    return petals + f'<circle cx="{x}" cy="{y}" r="{r * .14:.1f}"/>'


BARS = '<path d="M75 0v380M150 0v380M225 0v380M0 300h300"/>'
GRILLES = {
    'snake': BARS + flower(150, 150, 72),
    'teeth': '<path d="M0 95h300M0 190h300M0 285h300M100 0v380M200 0v380"/><path d="M100 95l50-45 50 45-50 45zM100 285l50-45 50 45-50 45zM0 190l50-45 50 45-50 45zM200 190l50-45 50 45-50 45z"/>',
    'fall': '<path d="M60 0v380M120 0v380M180 0v380M240 0v380"/><path d="M0 230l80-90 50 56 60-80 110 114"/><circle cx="235" cy="80" r="28"/>',
    'chase': '<path d="M0 0l300 380M300 0L0 380M0 190h300M150 0v380"/><circle cx="150" cy="190" r="62"/>',
    'exam': '<path d="M50 0v380M250 0v380M0 60h300M0 320h300"/><path d="M50 60h200v260H50zM90 110h120v160H90zM130 160h40v60h-40z"/>',
    'fly': BARS + '<path d="M40 190q55-70 110 0q55-70 110 0M40 230q55-70 110 0q55-70 110 0M40 150q55-70 110 0q55-70 110 0"/>',
    'gone': '<path d="M0 340h300M150 0v380"/>' + flower(80, 110, 56) + flower(220, 110, 56) + flower(150, 235, 56),
    'quake': '<path d="M0 76q37-34 75 0t75 0 75 0 75 0M0 152q37-34 75 0t75 0 75 0 75 0M0 228q37-34 75 0t75 0 75 0 75 0M0 304q37-34 75 0t75 0 75 0 75 0M75 0v380M225 0v380"/>',
}


def scene(k):
    return f'<svg viewBox="0 0 300 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{SCENES[k]}</svg>'


def grille(k):
    return f'<svg class="gr" viewBox="0 0 300 380" preserveAspectRatio="none" aria-hidden="true">{GRILLES[k]}</svg>'
