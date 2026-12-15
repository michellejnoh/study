/* 토끼 한 마리를 SVG로 그립니다. 사이트와 아이콘이 같은 그림을 씁니다. */
(function (root) {
  function bunnySVG(opts) {
    opts = opts || {};
    var p = opts.id || 'b';
    var vb = opts.viewBox || '0 0 400 470';
    var sleepy = !!opts.sleepy;
    var fur = opts.furScale || 1;
    var bg = opts.background || '';
    var extra = opts.extra || '';
    var cls = opts.className ? ' class="' + opts.className + '"' : '';

    var eyes = sleepy
      ? '<path d="M147 154 Q157 162 167 154" fill="none" stroke="#3a2f2c" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M233 154 Q243 162 253 154" fill="none" stroke="#3a2f2c" stroke-width="3.2" stroke-linecap="round"/>'
      : '<g class="eye" style="transform-origin:157px 151px"><ellipse cx="157" cy="151" rx="5.2" ry="6.4" fill="#2b2523"/><circle cx="155.4" cy="148.6" r="1.4" fill="#8d7f7b"/></g>' +
        '<g class="eye" style="transform-origin:243px 151px"><ellipse cx="243" cy="151" rx="5.2" ry="6.4" fill="#2b2523"/><circle cx="241.4" cy="148.6" r="1.4" fill="#8d7f7b"/></g>';

    return '' +
'<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' + cls + ' role="img" aria-label="분홍 토끼 인형">' +
'<defs>' +
  '<filter id="' + p + '-fur" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">' +
    '<feTurbulence type="fractalNoise" baseFrequency="' + (0.7 / fur) + '" numOctaves="2" seed="4" result="n1"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n1" scale="' + (7 * fur) + '" xChannelSelector="R" yChannelSelector="B" result="d1"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency="' + (0.05 / fur) + ' ' + (0.09 / fur) + '" numOctaves="2" seed="9" result="n2"/>' +
    '<feDisplacementMap in="d1" in2="n2" scale="' + (6 * fur) + '" xChannelSelector="G" yChannelSelector="R" result="d2"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency="' + (0.14 / fur) + ' ' + (0.38 / fur) + '" numOctaves="3" seed="2" result="n3"/>' +
    '<feColorMatrix in="n3" type="matrix" values="0.7 0.7 0.7 0 -0.55  0.7 0.7 0.7 0 -0.55  0.7 0.7 0.7 0 -0.55  0 0 0 0 1" result="g"/>' +
    '<feBlend in="g" in2="d2" mode="soft-light" result="t"/>' +
    '<feComposite in="t" in2="d2" operator="in"/>' +
  '</filter>' +
  '<filter id="' + p + '-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="' + (9 * fur) + '"/></filter>' +
  '<filter id="' + p + '-softer" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="' + (4 * fur) + '"/></filter>' +
  '<filter id="' + p + '-stitch" x="-20%" y="-20%" width="140%" height="140%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="6" result="s"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="s" scale="' + (1.8 * fur) + '" xChannelSelector="R" yChannelSelector="G"/>' +
  '</filter>' +
  '<clipPath id="' + p + '-hc"><path d="M200 46 C270 46 320 92 320 152 C320 214 272 254 200 254 C128 254 80 214 80 152 C80 92 130 46 200 46Z"/></clipPath>' +
  '<radialGradient id="' + p + '-head" cx="46%" cy="34%" r="70%"><stop offset="0" stop-color="#f4ebe6"/><stop offset=".55" stop-color="#e8d6cf"/><stop offset="1" stop-color="#cdafa6"/></radialGradient>' +
  '<radialGradient id="' + p + '-body" cx="50%" cy="38%" r="68%"><stop offset="0" stop-color="#ead8d1"/><stop offset=".7" stop-color="#dcc3bb"/><stop offset="1" stop-color="#c8a89f"/></radialGradient>' +
  '<linearGradient id="' + p + '-earL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2cdc6"/><stop offset=".45" stop-color="#ecdcd6"/><stop offset="1" stop-color="#c9aaa1"/></linearGradient>' +
  '<linearGradient id="' + p + '-earR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#e2cdc6"/><stop offset=".45" stop-color="#ecdcd6"/><stop offset="1" stop-color="#c9aaa1"/></linearGradient>' +
  '<linearGradient id="' + p + '-arm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d5b9b1"/><stop offset="1" stop-color="#e4d0c9"/></linearGradient>' +
  '<radialGradient id="' + p + '-foot" cx="48%" cy="42%" r="62%"><stop offset="0" stop-color="#f1e5e0"/><stop offset=".7" stop-color="#e1cbc4"/><stop offset="1" stop-color="#c9aba2"/></radialGradient>' +
'</defs>' +
bg +
'<ellipse cx="200" cy="452" rx="150" ry="16" fill="#9c7d75" opacity=".22" filter="url(#' + p + '-soft)"/>' +
'<g filter="url(#' + p + '-fur)">' +
  /* 몸통 */
  '<path d="M200 212 C262 212 291 268 297 330 C303 396 268 442 200 442 C132 442 97 396 103 330 C109 268 138 212 200 212Z" fill="url(#' + p + '-body)"/>' +
  /* 가슴 가운데 진한 결 */
  '<ellipse cx="200" cy="318" rx="20" ry="86" fill="#c39890" opacity=".42" filter="url(#' + p + '-softer)"/>' +
  '<ellipse cx="200" cy="300" rx="62" ry="70" fill="#f0e2dc" opacity=".35" filter="url(#' + p + '-soft)"/>' +
  /* 팔 */
  '<path d="M130 238 C100 258 90 320 94 370 C96 398 128 404 137 380 C144 342 147 292 152 254Z" fill="#94716a" opacity=".4" transform="translate(8 2)" filter="url(#' + p + '-softer)"/>' +
  '<path d="M270 238 C300 258 310 320 306 370 C304 398 272 404 263 380 C256 342 253 292 248 254Z" fill="#94716a" opacity=".4" transform="translate(-8 2)" filter="url(#' + p + '-softer)"/>' +
  '<path d="M130 238 C100 258 90 320 94 370 C96 398 128 404 137 380 C144 342 147 292 152 254Z" fill="url(#' + p + '-arm)"/>' +
  '<path d="M270 238 C300 258 310 320 306 370 C304 398 272 404 263 380 C256 342 253 292 248 254Z" fill="url(#' + p + '-arm)"/>' +
  /* 머리 아래 그림자 */
  '<ellipse cx="200" cy="250" rx="100" ry="22" fill="#a07f77" opacity=".45" filter="url(#' + p + '-softer)"/>' +
  /* 귀 */
  '<g class="ear ear-l" style="transform-origin:132px 86px">' +
    '<path d="M140 74 C92 78 60 132 50 202 C40 272 36 342 48 388 C58 422 106 422 114 388 C124 342 120 272 126 212 C130 160 154 108 140 74Z" fill="#8a6760" opacity=".42" transform="translate(9 3)" filter="url(#' + p + '-softer)"/>' +
    '<path d="M140 74 C92 78 60 132 50 202 C40 272 36 342 48 388 C58 422 106 422 114 388 C124 342 120 272 126 212 C130 160 154 108 140 74Z" fill="url(#' + p + '-earL)"/>' +
    '<path d="M118 120 C104 170 98 250 100 330 C101 370 106 392 110 398" fill="none" stroke="#bf9c93" stroke-width="10" opacity=".45" filter="url(#' + p + '-softer)"/>' +
  '</g>' +
  '<g class="ear ear-r" style="transform-origin:268px 86px">' +
    '<path d="M260 74 C308 78 340 132 350 202 C360 272 364 342 352 388 C342 422 294 422 286 388 C276 342 280 272 274 212 C270 160 246 108 260 74Z" fill="#8a6760" opacity=".42" transform="translate(-9 3)" filter="url(#' + p + '-softer)"/>' +
    '<path d="M260 74 C308 78 340 132 350 202 C360 272 364 342 352 388 C342 422 294 422 286 388 C276 342 280 272 274 212 C270 160 246 108 260 74Z" fill="url(#' + p + '-earR)"/>' +
    '<path d="M282 120 C296 170 302 250 300 330 C299 370 294 392 290 398" fill="none" stroke="#bf9c93" stroke-width="10" opacity=".45" filter="url(#' + p + '-softer)"/>' +
  '</g>' +
  /* 발 사이 그림자 */
  '<ellipse cx="200" cy="424" rx="34" ry="26" fill="#9e7c74" opacity=".5" filter="url(#' + p + '-softer)"/>' +
  /* 발 */
  '<ellipse cx="142" cy="402" rx="54" ry="40" fill="#8f6d65" opacity=".45" filter="url(#' + p + '-softer)"/>' +
  '<ellipse cx="258" cy="402" rx="54" ry="40" fill="#8f6d65" opacity=".45" filter="url(#' + p + '-softer)"/>' +
  '<ellipse cx="140" cy="416" rx="56" ry="46" fill="url(#' + p + '-foot)"/>' +
  '<ellipse cx="260" cy="416" rx="56" ry="46" fill="url(#' + p + '-foot)"/>' +
  '<ellipse cx="136" cy="424" rx="30" ry="26" fill="#f3e9e4" opacity=".5" filter="url(#' + p + '-softer)"/>' +
  '<ellipse cx="264" cy="424" rx="30" ry="26" fill="#f3e9e4" opacity=".5" filter="url(#' + p + '-softer)"/>' +
  /* 머리 */
  '<path d="M200 46 C270 46 320 92 320 152 C320 214 272 254 200 254 C128 254 80 214 80 152 C80 92 130 46 200 46Z" fill="url(#' + p + '-head)"/>' +
  '<path d="M200 46 C270 46 320 92 320 152 C320 214 272 254 200 254 C128 254 80 214 80 152 C80 92 130 46 200 46Z" fill="none" stroke="#b8958c" stroke-width="22" opacity=".4" filter="url(#' + p + '-softer)" clip-path="url(#' + p + '-hc)"/>' +
  /* 귀 뿌리 */
  '<ellipse cx="128" cy="84" rx="26" ry="18" fill="#e9d8d2" transform="rotate(-28 128 84)"/>' +
  '<ellipse cx="272" cy="84" rx="26" ry="18" fill="#e9d8d2" transform="rotate(28 272 84)"/>' +
  /* 볼, 주둥이 */
  '<ellipse cx="200" cy="200" rx="58" ry="40" fill="#f5ece8" opacity=".55" filter="url(#' + p + '-soft)"/>' +
  '<ellipse cx="200" cy="182" rx="14" ry="16" fill="#d6b4ac" opacity=".35" filter="url(#' + p + '-softer)"/>' +
'</g>' +
/* 얼굴: 눈, 코, 입 */
'<g filter="url(#' + p + '-stitch)">' +
  '<ellipse cx="157" cy="153" rx="11" ry="11" fill="#b89088" opacity=".35" filter="url(#' + p + '-softer)"/>' +
  '<ellipse cx="243" cy="153" rx="11" ry="11" fill="#b89088" opacity=".35" filter="url(#' + p + '-softer)"/>' +
  eyes +
  '<path d="M187 185 Q200 180 213 185 Q211 196 200 202 Q189 196 187 185Z" fill="#d7aaa2"/>' +
  '<path d="M190 186 Q200 183 208 186" fill="none" stroke="#e8c6c0" stroke-width="2" stroke-linecap="round"/>' +
  '<path d="M200 201 L200 212 M200 212 Q193 219 186 216 M200 212 Q207 219 214 216" fill="none" stroke="#b98d86" stroke-width="2.2" stroke-linecap="round"/>' +
'</g>' +
extra +
'</svg>';
  }
  root.bunnySVG = bunnySVG;
  if (typeof module !== 'undefined') module.exports = bunnySVG;
})(typeof window !== 'undefined' ? window : globalThis);
