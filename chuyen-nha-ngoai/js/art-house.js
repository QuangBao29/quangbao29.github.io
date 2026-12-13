/* Website drawings of the house, the story scenes and the portraits, as SVG strings.
   The five rooms follow the prototype content (Assets/_TalesOfGrandmasHouse/Content), not the real house (GDD OQ-01).
   Parts drawn for some day phases only carry the classes "at at-<phase>"; style.css hides the rest. */
(function () {
  'use strict';

  const F = window.TghFamily;
  const INK = F.INK;
  const W = 1360;
  const H = 600;
  const FLOOR = 520;
  const PHASES = ['morning', 'noon', 'afternoon', 'evening'];

  const C = {
    wall: '#f3dfa4', wainscot: '#e6c98a', kitchenWall: '#efe6d2', beam: '#8a5a3b', post: '#a8744f',
    roof: '#b9553c', roofDark: '#963f2c', roofLine: '#a24832', floor: '#c97a52', stone: '#a79a8a',
    wood: '#a8744f', woodDark: '#86583a', woodLight: '#c79a6e', shutter: '#5f8f7a',
    leaf: '#5e8c4a', leafDark: '#467238', leafLight: '#8db35e', soil: '#7a5136', brick: '#c4694a',
  };

  // Room boxes in drawing units; the yard box is the open air right of the kitchen.
  const ROOMS = [
    { id: 'bedroom', name: 'Phòng ngủ', x: 36, y: 312, w: 190, h: 208 },
    { id: 'grandma', name: 'Phòng bà', x: 238, y: 312, w: 190, h: 208 },
    { id: 'living', name: 'Phòng khách', x: 440, y: 312, w: 244, h: 208 },
    { id: 'kitchen', name: 'Nhà bếp', x: 696, y: 340, w: 244, h: 180 },
    { id: 'yard', name: 'Sân vườn', x: 952, y: 250, w: 408, h: 290 },
  ];

  const at = (phases, body) => `<g class="at ${phases.split(' ').map((p) => 'at-' + p).join(' ')}">${body}</g>`;
  const put = (x, y, body) => `<g transform="translate(${x} ${y})">${body}</g>`;

  function sun(x, y, c) {
    return put(x, y, `<circle r="46" fill="${c}" opacity=".25"/><circle r="29" fill="${c}"/>`);
  }

  function sky(id) {
    const stops = {
      morning: ['#bfe3f2', '#fdf0d6'], noon: ['#8fcdea', '#e2f4f8'],
      afternoon: ['#f2b179', '#fde2b3'], evening: ['#1d2346', '#4a5384'],
    };
    let defs = '';
    let body = '';
    for (const p of PHASES) {
      defs += `<linearGradient id="${id}-sky-${p}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${stops[p][0]}"/><stop offset="1" stop-color="${stops[p][1]}"/></linearGradient>`;
      body += at(p, `<rect width="${W}" height="${H}" fill="url(#${id}-sky-${p})"/>`);
    }
    const stars = [[90, 60], [260, 110], [420, 50], [610, 95], [830, 40], [990, 120], [1080, 60], [1290, 150], [700, 130], [180, 170]]
      .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 2 : 3}" fill="#fff6d8"/>`).join('');
    body += at('morning', sun(150, 112, '#ffd36b'));
    body += at('noon', sun(770, 72, '#fff0a6'));
    body += at('afternoon', sun(1232, 132, '#ff9f5a'));
    body += at('evening', `${stars}${put(1210, 92, '<circle r="25" fill="#f6efd2"/><circle cx="11" cy="-7" r="21" fill="#202750"/>')}`);
    const cloud = (x, y, s, n) => `<g class="cloud cloud-${n}"><g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".85">
      <ellipse cx="0" cy="0" rx="46" ry="18"/><ellipse cx="-26" cy="4" rx="28" ry="14"/><ellipse cx="22" cy="-10" rx="30" ry="18"/></g></g>`;
    body += at('morning noon afternoon', cloud(420, 90, 1, 1) + cloud(1000, 70, 0.8, 2) + cloud(760, 190, 0.6, 3));
    return { defs, body };
  }

  function landscape() {
    return `<path class="hills" d="M0 440 Q170 360 380 420 T800 400 T1180 392 T1360 410 V600 H0 Z"/>
      <path class="hills-near" d="M0 480 Q240 440 520 470 T1060 460 T1360 470 V600 H0 Z"/>
      <rect class="ground" x="0" y="${FLOOR}" width="${W}" height="${H - FLOOR}"/>`;
  }

  function windowAt(x, y, w, h, shutters = true) {
    const sw = w * 0.32;
    const slats = (sx) => [0.25, 0.5, 0.75].map((f) => `<path d="M${sx + 3} ${y + h * f} h${sw - 6}" stroke="#4b7563" stroke-width="2"/>`).join('');
    const shutter = (sx) => `<rect x="${sx}" y="${y}" width="${sw}" height="${h}" rx="2" fill="${C.shutter}"/>${slats(sx)}`;
    return `${shutters ? shutter(x - sw) + shutter(x + w) : ''}
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${C.beam}"/>
      <rect class="pane" x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="2"/>
      <path d="M${x + w / 2} ${y + 5} v${h - 10} M${x + 5} ${y + h / 2} h${w - 10}" stroke="${C.beam}" stroke-width="4"/>`;
  }

  function structure(id) {
    const r = (o) => `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="${o.id === 'kitchen' ? C.kitchenWall : C.wall}"/>`;
    const inside = ROOMS.filter((o) => o.id !== 'yard');
    const walls = inside.map(r).join('');
    const wainscot = inside.filter((o) => o.id !== 'kitchen').map((o) => `<rect x="${o.x}" y="${FLOOR - 42}" width="${o.w}" height="42" fill="${C.wainscot}"/>`).join('');
    const kitchenTiles = `<rect x="696" y="436" width="244" height="84" fill="#e3dccb"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${716 + i * 20} 436 v84" stroke="#d3cab5" stroke-width="1.5"/>`).join('')}
      ${[456, 476, 496].map((y) => `<path d="M696 ${y} h244" stroke="#d3cab5" stroke-width="1.5"/>`).join('')}`;
    const tints = inside.map((o) => `<rect class="tint" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"/>`).join('');
    const tiles = (x0, x1, y, h, fill, step) => `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" fill="${fill}"/>` +
      Array.from({ length: Math.floor((x1 - x0) / step) }, (_, i) => `<path d="M${x0 + (i + 1) * step} ${y} v${h}" stroke="rgba(0,0,0,.12)" stroke-width="2"/>`).join('');
    const posts = [[24, 12, '#7a4d33'], [226, 12, C.post], [428, 12, C.post], [684, 12, '#7a4d33']]
      .map(([x, w, c]) => `<rect x="${x}" y="300" width="${w}" height="${FLOOR - 300}" fill="${c}"/>`).join('');
    const roofTiles = `url(#${id}-tiles)`;
    const kitchenRoof = `<path d="M684 276 L952 326 L952 340 L684 340 Z" fill="#dcbf8c"/>
      <path d="M684 262 L976 316 L976 330 L684 276 Z" fill="${C.roof}"/><path d="M684 262 L976 316 L976 330 L684 276 Z" fill="${roofTiles}"/>
      <rect x="684" y="328" width="268" height="12" fill="${C.beam}"/><rect x="940" y="328" width="12" height="${FLOOR - 328}" fill="#7a4d33"/>`;
    const mainRoof = `<path d="M-8 302 L150 150 L560 150 L718 302 Z" fill="${C.roof}"/><path d="M-8 302 L150 150 L560 150 L718 302 Z" fill="${roofTiles}"/>
      <rect x="-12" y="296" width="734" height="16" rx="3" fill="${C.roofDark}"/>
      <path d="M146 150 H564" stroke="${C.roofDark}" stroke-width="13" stroke-linecap="round"/>
      <path d="M148 150 q-20 -2 -24 -22 M562 150 q20 -2 24 -22" fill="none" stroke="${C.roofDark}" stroke-width="9" stroke-linecap="round"/>`;
    return {
      defs: `<pattern id="${id}-tiles" width="22" height="16" patternUnits="userSpaceOnUse"><path d="M0 16 Q5.5 5 11 16 Q16.5 5 22 16" fill="none" stroke="${C.roofLine}" stroke-width="2.2"/></pattern>`,
      back: walls + wainscot + kitchenTiles,
      tints,
      front: posts + kitchenRoof + mainRoof +
        tiles(18, 952, FLOOR, 12, C.floor, 24) + `<rect x="18" y="${FLOOR + 12}" width="934" height="14" fill="${C.stone}"/>` +
        tiles(952, W, FLOOR, 12, C.brick, 30),
    };
  }

  function bedroom() {
    const books = [['#d8674a', 6], ['#4f7cac', 5], ['#e0b34a', 7], ['#5e8c4a', 5]];
    const shelfRow = (y) => books.reduce((acc, [c, w], i) => {
      acc.s += `<rect x="${acc.x}" y="${y - 20 + (i % 2) * 3}" width="${w}" height="${20 - (i % 2) * 3}" fill="${c}"/>`;
      acc.x += w + 1.5;
      return acc;
    }, { x: 193, s: '' }).s;
    return windowAt(80, 364, 60, 56) +
      `<rect x="44" y="448" width="11" height="72" rx="3" fill="${C.wood}"/><rect x="150" y="470" width="9" height="50" rx="3" fill="${C.wood}"/>
      <rect x="52" y="494" width="102" height="9" fill="${C.woodDark}"/><rect x="50" y="478" width="104" height="17" rx="5" fill="#f1ece0"/>
      <rect x="58" y="467" width="32" height="13" rx="6" fill="#cfe2ea"/><path d="M104 476 h50 v19 h-50 Z" fill="#e7a55a"/>
      <path d="M114 476 v19 M126 476 v19 M138 476 v19" stroke="#d48c43" stroke-width="3"/>
      <rect x="56" y="503" width="6" height="17" fill="${C.woodDark}"/><rect x="144" y="503" width="6" height="17" fill="${C.woodDark}"/>
      <path d="M176 466 V516" stroke="#7d8790" stroke-width="4"/><ellipse cx="176" cy="517" rx="13" ry="4" fill="#7d8790"/>
      <circle cx="176" cy="452" r="16" fill="#d9ecf2" stroke="#7fa3b0" stroke-width="2.5"/><circle cx="176" cy="452" r="4" fill="#7fa3b0"/>
      <path d="M176 452 l-9 -9 M176 452 l12 -3 M176 452 l-3 12" stroke="#a7c4ce" stroke-width="5" stroke-linecap="round"/>
      <rect x="189" y="404" width="34" height="116" rx="2" fill="${C.wood}"/><rect x="192" y="408" width="28" height="110" fill="${C.woodDark}"/>
      ${[434, 462, 490].map((y) => shelfRow(y) + `<rect x="192" y="${y}" width="28" height="4" fill="${C.wood}"/>`).join('')}${shelfRow(516)}`;
  }

  function grandmaRoom() {
    return windowAt(356, 362, 52, 54) +
      `<rect x="252" y="362" width="34" height="44" rx="2" fill="#fbf7ee" stroke="#d8cfbb"/><rect x="252" y="362" width="34" height="11" rx="2" fill="#d9533f"/>
      <text x="269" y="398" text-anchor="middle" font-size="20" font-weight="700" fill="#d9533f">8</text>
      <rect x="266" y="432" width="48" height="62" rx="7" fill="${C.wood}"/><rect x="272" y="438" width="36" height="52" rx="4" fill="#e3c48f"/>
      <path d="M278 440 v48 M290 440 v48 M302 440 v48" stroke="#d3b077" stroke-width="2"/>
      <rect x="261" y="494" width="58" height="10" rx="3" fill="${C.woodDark}"/><rect x="258" y="470" width="8" height="30" rx="3" fill="${C.wood}"/><rect x="314" y="470" width="8" height="30" rx="3" fill="${C.wood}"/>
      <rect x="264" y="504" width="6" height="16" fill="${C.woodDark}"/><rect x="310" y="504" width="6" height="16" fill="${C.woodDark}"/>
      <rect x="336" y="470" width="58" height="7" rx="2" fill="${C.wood}"/><rect x="342" y="477" width="5" height="43" fill="${C.woodDark}"/><rect x="383" y="477" width="5" height="43" fill="${C.woodDark}"/>
      <ellipse cx="356" cy="459" rx="12" ry="10" fill="#e8eef0" stroke="#b8c6cc" stroke-width="2"/><path d="M344 456 q-8 -2 -10 -8" fill="none" stroke="#b8c6cc" stroke-width="3" stroke-linecap="round"/>
      <rect x="351" y="446" width="10" height="4" rx="2" fill="#b8c6cc"/><path d="M366 452 q8 4 2 12" fill="none" stroke="#b8c6cc" stroke-width="2.5"/>
      <rect x="374" y="461" width="8" height="9" rx="2" fill="#e8eef0" stroke="#b8c6cc"/><rect x="384" y="461" width="8" height="9" rx="2" fill="#e8eef0" stroke="#b8c6cc"/>`;
  }

  function living() {
    return `<rect x="486" y="364" width="46" height="34" rx="2" fill="${C.beam}"/><rect x="490" y="368" width="38" height="26" fill="#cfe7ef"/>
      <path d="M490 394 L502 380 L510 388 L520 376 L528 386 V394 Z" fill="${C.leaf}"/>
      <circle cx="612" cy="380" r="14" fill="#fbf7ee" stroke="${C.beam}" stroke-width="3"/><path d="M612 380 v-8 M612 380 l6 3" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <path d="M560 312 v16" stroke="#7d8790" stroke-width="3"/><ellipse cx="560" cy="330" rx="10" ry="5" fill="#7d8790"/>
      <ellipse cx="530" cy="332" rx="30" ry="3.5" fill="#a7b2b8"/><ellipse cx="590" cy="332" rx="30" ry="3.5" fill="#a7b2b8"/>
      <rect x="456" y="446" width="100" height="44" rx="9" fill="${C.wood}"/><rect x="462" y="452" width="42" height="34" rx="7" fill="#d9a066"/><rect x="508" y="452" width="42" height="34" rx="7" fill="#d9a066"/>
      <rect x="450" y="488" width="112" height="12" rx="4" fill="${C.woodDark}"/><rect x="446" y="470" width="12" height="32" rx="4" fill="${C.wood}"/><rect x="554" y="470" width="12" height="32" rx="4" fill="${C.wood}"/>
      <rect x="456" y="500" width="6" height="20" fill="${C.woodDark}"/><rect x="550" y="500" width="6" height="20" fill="${C.woodDark}"/>
      <rect x="566" y="482" width="62" height="38" rx="3" fill="${C.woodDark}"/><rect x="572" y="490" width="22" height="22" rx="2" fill="${C.wood}"/><rect x="600" y="490" width="22" height="22" rx="2" fill="${C.wood}"/>
      <path d="M588 440 l-10 -18 M606 440 l10 -18" stroke="#5a5a66" stroke-width="2"/>
      <rect x="572" y="438" width="50" height="44" rx="7" fill="#5a5a66"/><rect class="tv-screen" x="578" y="444" width="38" height="30" rx="5"/>
      <g transform="rotate(-4 656 403)"><rect x="632" y="400" width="48" height="6" fill="${C.wood}"/>
        <rect x="636" y="384" width="5" height="16" fill="#4f7cac"/><rect x="642" y="386" width="5" height="14" fill="#e0b34a"/>
        <rect x="652" y="386" width="14" height="14" rx="1" fill="${C.beam}"/><rect x="654.5" y="388.5" width="9" height="9" fill="#e9dcc0"/>
        <path d="M672 400 q-3 -8 0 -14 q3 6 0 14" fill="${C.leaf}"/></g>
      <path d="M638 406 v8 M674 404 v8" stroke="${C.woodDark}" stroke-width="3"/>`;
  }

  function kitchen() {
    const steam = `<g class="steam"><path d="M732 438 q-6 -10 0 -20 q6 -10 0 -20" /><path d="M744 440 q-6 -10 0 -20 q6 -10 0 -20"/></g>`;
    return windowAt(898, 392, 34, 40, false) +
      `<rect x="704" y="386" width="68" height="44" rx="3" fill="${C.wood}"/><rect x="708" y="390" width="28" height="36" rx="2" fill="${C.woodLight}"/><rect x="740" y="390" width="28" height="36" rx="2" fill="${C.woodLight}"/>
      <circle cx="732" cy="408" r="2" fill="${C.woodDark}"/><circle cx="744" cy="408" r="2" fill="${C.woodDark}"/>
      <rect x="702" y="470" width="72" height="50" fill="#d7cbb6"/><rect x="700" y="466" width="76" height="7" fill="${C.beam}"/>
      <path d="M702 486 h72 M702 502 h72 M726 470 v50 M750 470 v50" stroke="#c4b79f" stroke-width="1.5"/>
      <rect x="714" y="459" width="48" height="7" rx="2" fill="#55575e"/>
      <path d="M722 459 v-14 q16 -6 32 0 v14 Z" fill="#9aa4ab"/><rect x="719" y="443" width="38" height="5" rx="2" fill="#7d8790"/>
      ${at('morning noon evening', steam)}
      <rect x="780" y="404" width="36" height="116" rx="7" fill="#cfe3dc"/><path d="M780 446 h36" stroke="#a9c8bd" stroke-width="2.5"/>
      <rect x="806" y="418" width="4" height="18" rx="2" fill="#8fb3a6"/><rect x="806" y="456" width="4" height="24" rx="2" fill="#8fb3a6"/>
      <path d="M884 340 v30" stroke="#5a5a66" stroke-width="2"/><path d="M872 382 q12 -18 24 0 Z" fill="#e0b34a"/>
      ${at('evening', '<circle cx="884" cy="390" r="46" fill="#ffd77a" opacity=".22"/><circle cx="884" cy="386" r="6" fill="#fff3c4"/>')}
      ${at('morning noon afternoon', '<circle cx="884" cy="386" r="5" fill="#f4ecd6"/>')}`;
  }

  function diningTable() {
    const dinner = `<ellipse cx="832" cy="462" rx="12" ry="8" fill="#e8eef0" stroke="#b8c6cc" stroke-width="2"/><rect x="824" y="452" width="16" height="4" rx="2" fill="#b8c6cc"/>
      ${[856, 882, 906].map((x) => `<path d="M${x - 8} 462 q8 10 16 0 Z" fill="#fbf7ee" stroke="#d8cfbb"/><ellipse cx="${x}" cy="462" rx="7" ry="2.5" fill="#fff"/>`).join('')}
      <ellipse cx="924" cy="465" rx="11" ry="4" fill="#fbf7ee" stroke="#d8cfbb"/><path d="M916 462 q8 -10 16 0" fill="${C.leafLight}"/>`;
    const daytime = `<ellipse cx="848" cy="465" rx="14" ry="4" fill="#fbf7ee" stroke="#d8cfbb"/>
      <circle cx="842" cy="460" r="5" fill="#d9a066"/><circle cx="852" cy="459" r="5" fill="#e0b34a"/><circle cx="847" cy="455" r="4.5" fill="#d9a066"/>
      <path d="M892 468 q14 -24 28 0 Z" fill="#c79a6e"/><circle cx="900" cy="458" r="5" fill="#e8694a"/><circle cx="910" cy="456" r="5" fill="#f2b84b"/>`;
    return at('evening', dinner) + at('morning noon afternoon', daytime) +
      `<rect x="820" y="468" width="116" height="8" rx="2" fill="${C.wood}"/><rect x="826" y="476" width="6" height="44" fill="${C.woodDark}"/><rect x="924" y="476" width="6" height="44" fill="${C.woodDark}"/>`;
  }

  // Yard things that people sit on or stand in front of: drawn before the family.
  function yardBack() {
    const leaf = (x, y, rot, len) => `<path d="M0 0 q${len / 2} -20 ${len} 0 q-${len / 2} 14 -${len} 0 Z" fill="${C.leaf}" transform="translate(${x} ${y}) rotate(${rot})"/>`;
    const clothes = `<path d="M1082 410 h22 l6 10 l-6 3 v26 h-22 v-26 l-6 -3 Z" fill="#6fa8c7"/>
      <rect x="1110" y="412" width="18" height="34" rx="2" fill="#f2b84b"/><path d="M1110 438 h18" stroke="#e09c2c" stroke-width="2"/>
      <path d="M1134 410 h20 v14 l-3 30 h-6 l-1 -26 l-1 26 h-6 l-3 -30 Z" fill="#a0785a"/>`;
    return `<rect class="trunk" x="1322" y="410" width="16" height="110" fill="#7a5136"/>
      <g class="tree"><circle cx="1296" cy="388" r="46"/><circle cx="1342" cy="362" r="56"/><circle cx="1316" cy="322" r="44"/></g>
      <rect x="962" y="420" width="10" height="100" rx="4" fill="#8c9a55"/>
      ${leaf(967, 424, -150, 70)}${leaf(967, 420, -30, 74)}${leaf(967, 430, -175, 52)}${leaf(967, 418, -85, 60)}${leaf(967, 432, 8, 50)}
      <path d="M1074 400 V520 M1160 400 V520" stroke="${C.wood}" stroke-width="6"/>
      <path d="M1074 406 Q1117 418 1160 406" fill="none" stroke="#7d8790" stroke-width="2"/>
      ${at('afternoon', clothes)}
      <rect x="1206" y="452" width="32" height="46" rx="5" fill="#c9a25e"/><path d="M1214 456 v40 M1222 456 v40 M1230 456 v40" stroke="#b0884a" stroke-width="2"/>
      <rect x="1201" y="496" width="42" height="9" rx="3" fill="#b0884a"/><path d="M1205 505 v15 M1239 505 v15" stroke="#9c7640" stroke-width="5"/>
      <rect x="1256" y="492" width="52" height="8" rx="2" fill="${C.wood}"/><path d="M1262 500 v20 M1302 500 v20" stroke="${C.woodDark}" stroke-width="6"/>
      <rect x="1316" y="470" width="40" height="50" fill="${C.wood}"/><path d="M1310 472 L1336 450 L1362 472 Z" fill="${C.roofDark}"/>
      <rect x="1327" y="490" width="18" height="30" rx="2" fill="#5a3b28"/><path d="M1320 480 h32" stroke="${C.woodDark}" stroke-width="2"/>`;
  }

  // Small yard things in front of everyone.
  function yardFront() {
    const plant = (x) => `<path d="M${x} 504 q-10 -14 -4 -26 q6 10 4 26 Z M${x} 504 q10 -12 6 -24 q-8 8 -6 24 Z" fill="${C.leafLight}"/><path d="M${x} 504 q0 -14 2 -22" stroke="${C.leafDark}" stroke-width="2" fill="none"/>`;
    return `<path d="M974 504 h20 v16 h-20 Z" fill="#6fa8c7"/><path d="M994 508 l12 -8" stroke="#6fa8c7" stroke-width="4" stroke-linecap="round"/>
      <path d="M978 504 q6 -12 12 0" fill="none" stroke="#5a8fae" stroke-width="3"/>
      <rect x="996" y="502" width="72" height="18" rx="2" fill="${C.soil}"/><rect x="994" y="500" width="76" height="5" rx="2" fill="${C.wood}"/>
      ${[1008, 1026, 1044, 1060].map(plant).join('')}
      <path d="M1090 506 h28 l-3 14 h-22 Z" fill="${C.woodLight}"/><path d="M1093 511 h22 M1094 516 h20" stroke="${C.wood}" stroke-width="1.5"/>`;
  }

  // Where each family member is in each phase, from the schedules in Content/npcs.json.
  function family() {
    const p = F.person;
    return [
      at('morning', put(484, FLOOR, p('grandma', { seated: true, pose: 'read', mood: 'squint' }))),
      at('noon', put(290, FLOOR, p('grandma', { seated: true, mood: 'sleep', glasses: true }))),
      at('afternoon', put(1222, FLOOR, p('grandma', { seated: true, mood: 'happy', glasses: true }))),
      at('morning', put(530, FLOOR, p('dad', { seated: true }))),
      at('noon afternoon', put(656, FLOOR, p('dad', { pose: 'tool' }))),
      at('morning noon', put(746, FLOOR, p('mom', { pose: 'cook' }))),
      at('afternoon', put(1104, FLOOR, p('mom', { pose: 'reach' }))),
      at('evening', put(820, FLOOR, p('mom', { mood: 'happy' })) + put(850, FLOOR, p('grandma', { mood: 'happy', glasses: true })) + put(882, FLOOR, p('dad', { mood: 'happy' })) + put(912, FLOOR, p('sister', { mood: 'happy' }))),
      // The sister, from day 3: reading in the bedroom, picking greens at noon, at the table in the evening.
      at('morning afternoon', put(186, FLOOR, p('sister', { pose: 'read' }))),
      at('noon', put(1050, FLOOR, p('sister', { mood: 'happy' }))),
      at('morning', put(1160, FLOOR, F.glasses(true, 0.9)) + put(1186, FLOOR, F.cat('play'))),
      at('noon afternoon evening', put(1284, 492, F.cat('sleep', 0.9))),
      put(1336, 518, F.hen(0.8)),
    ].join('');
  }

  function labels() {
    return ROOMS.map((o) => {
      const w = o.name.length * 11 + 28;
      const cx = o.x + o.w / 2;
      const y = o.id === 'yard' ? 280 : o.y + 10;
      return `<g class="room-label" data-room="${o.id}"><rect x="${cx - w / 2}" y="${y}" width="${w}" height="30" rx="15"/>
        <text x="${cx}" y="${y + 20.5}" text-anchor="middle">${o.name}</text></g>`;
    }).join('');
  }

  // opts: { id, phase, interactive }
  function house(opts) {
    const id = opts.id || 'house';
    const s = sky(id);
    const st = structure(id);
    const hits = opts.interactive
      ? ROOMS.map((o) => `<rect class="room-hit" data-room="${o.id}" x="${o.x + 3}" y="${o.y + 3}" width="${o.w - 6}" height="${o.h - 6}" rx="8"/>`).join('')
      : '';
    return `<svg class="house-svg" viewBox="0 0 ${W} ${H}" data-phase="${opts.phase || 'morning'}" aria-hidden="true" focusable="false">
      <defs>${s.defs}${st.defs}</defs>${s.body}${landscape()}${yardBack()}
      ${st.back}${bedroom()}${grandmaRoom()}${living()}${kitchen()}${family()}${diningTable()}${st.tints}${st.front}${yardFront()}
      ${opts.interactive ? labels() + hits : ''}<rect class="dim" width="${W}" height="${H}"/></svg>`;
  }

  // Small scenes for the glasses story, 360 x 220, floor at y 176.
  function scene(name) {
    const FL = 176;
    const room = (wall) => `<rect width="360" height="${FL}" fill="${wall}"/><rect y="${FL - 30}" width="360" height="30" fill="${C.wainscot}"/>
      <rect y="${FL}" width="360" height="44" fill="${C.floor}"/>${[60, 120, 180, 240, 300].map((x) => `<path d="M${x} ${FL} v44" stroke="rgba(0,0,0,.12)" stroke-width="2"/>`).join('')}`;
    const yard = (top, bottom) => `<defs><linearGradient id="sc-${name}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
      <rect width="360" height="${FL}" fill="url(#sc-${name})"/><path d="M0 140 Q90 110 190 134 T360 128 V${FL} H0 Z" fill="#a9cf8a"/>
      <rect y="${FL}" width="360" height="44" fill="${C.brick}"/>${[40, 90, 140, 190, 240, 290, 340].map((x) => `<path d="M${x} ${FL} v44" stroke="rgba(0,0,0,.12)" stroke-width="2"/>`).join('')}`;
    const sofa = (x) => `<rect x="${x}" y="${FL - 62}" width="120" height="48" rx="10" fill="${C.wood}"/><rect x="${x + 6}" y="${FL - 56}" width="52" height="36" rx="8" fill="#d9a066"/><rect x="${x + 62}" y="${FL - 56}" width="52" height="36" rx="8" fill="#d9a066"/>
      <rect x="${x - 6}" y="${FL - 18}" width="132" height="12" rx="4" fill="${C.woodDark}"/><rect x="${x}" y="${FL - 6}" width="7" height="6" fill="${C.woodDark}"/><rect x="${x + 113}" y="${FL - 6}" width="7" height="6" fill="${C.woodDark}"/>`;
    const q = (x, y, s = 1) => `<text x="${x}" y="${y}" font-size="${26 * s}" font-weight="800" fill="${C.roofDark}" opacity=".8">?</text>`;
    const heart = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6 C-10 -4 -4 -12 0 -6 C4 -12 10 -4 0 6 Z" fill="#e8694a"/>`;
    const spark = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10 l2.5 7.5 l7.5 2.5 l-7.5 2.5 l-2.5 7.5 l-2.5 -7.5 l-7.5 -2.5 l7.5 -2.5 Z" fill="#f2b84b"/>`;
    const p = F.person;
    let body;
    switch (name) {
      case 'ask':
        body = room(C.wall) + sofa(40) + put(220, FL, p('grandma', { mood: 'squint', scale: 1.5 })) + q(256, 58) + q(274, 82, 0.7);
        break;
      case 'promise':
        body = room(C.wall) + sofa(110) + put(170, FL, p('grandma', { seated: true, mood: 'happy', scale: 1.5 })) + heart(214, 56, 1.4);
        break;
      case 'hint':
        body = room(C.wall) + sofa(30) + put(210, FL, p('grandma', { mood: 'smile', scale: 1.5 })) +
          `<circle cx="252" cy="70" r="5" fill="#fff"/><circle cx="264" cy="56" r="7" fill="#fff"/><ellipse cx="300" cy="38" rx="44" ry="30" fill="#fff"/>` +
          put(300, 68, F.cat('sit', 0.75));
        break;
      case 'mom':
        body = `<rect width="360" height="${FL}" fill="${C.kitchenWall}"/><rect y="${FL - 60}" width="360" height="60" fill="#e3dccb"/>` +
          `<rect y="${FL}" width="360" height="44" fill="${C.floor}"/><rect x="40" y="${FL - 52}" width="100" height="52" fill="#d7cbb6"/><rect x="36" y="${FL - 56}" width="108" height="7" fill="${C.beam}"/>` +
          `<path d="M66 ${FL - 56} v-16 q24 -8 48 0 v16 Z" fill="#9aa4ab"/><g class="steam"><path d="M80 ${FL - 78} q-6 -10 0 -20 q6 -10 0 -20"/><path d="M98 ${FL - 80} q-6 -10 0 -20 q6 -10 0 -20"/></g>` +
          put(200, FL, p('mom', { pose: 'wave', scale: 1.5 })) + `<rect x="270" y="${FL - 130}" width="50" height="130" rx="8" fill="#cfe3dc"/><path d="M270 ${FL - 82} h50" stroke="#a9c8bd" stroke-width="3"/>`;
        break;
      case 'bedroom':
        body = room(C.wall) + `<rect x="30" y="${FL - 76}" width="12" height="76" rx="3" fill="${C.wood}"/><rect x="38" y="${FL - 46}" width="160" height="20" rx="6" fill="#f1ece0"/>` +
          `<rect x="40" y="${FL - 26}" width="156" height="10" fill="${C.woodDark}"/><rect x="46" y="${FL - 58}" width="40" height="14" rx="7" fill="#cfe2ea"/><path d="M130 ${FL - 46} h68 v20 h-68 Z" fill="#e7a55a"/>` +
          `<g transform="translate(270 92)"><circle r="26" fill="#fff" fill-opacity=".6" stroke="${INK}" stroke-width="6"/><path d="M18 18 l22 22" stroke="${INK}" stroke-width="9" stroke-linecap="round"/></g>` + q(262, 102, 1);
        break;
      case 'tasks':
        body = `<rect width="360" height="220" fill="#f1e4c6"/><g transform="translate(180 112) rotate(-3)">
          <path d="M-130 -76 Q-66 -88 0 -72 Q66 -88 130 -76 V80 Q66 68 0 84 Q-66 68 -130 80 Z" fill="#fffaf0" stroke="#d8cfbb" stroke-width="2"/>
          <path d="M0 -72 V84" stroke="#d8cfbb" stroke-width="2"/>
          ${[-44, -22, 0, 22, 44].map((y) => `<path d="M-112 ${y} h96" stroke="#d9cdb3" stroke-width="3" stroke-linecap="round"/>`).join('')}
          <circle cx="62" cy="-30" r="18" fill="#ffd36b"/><path d="M28 34 h66 M28 50 h48" stroke="#d9cdb3" stroke-width="3" stroke-linecap="round"/>
          <path d="M34 4 h46 l-10 -9 M80 4 l-10 9" fill="none" stroke="${C.leaf}" stroke-width="4" stroke-linecap="round"/></g>`;
        break;
      case 'yard':
        body = yard('#bfe3f2', '#fdf0d6') + sun(60, 44, '#ffd36b') + `<path d="M260 80 V${FL} M350 80 V${FL}" stroke="${C.wood}" stroke-width="6"/><path d="M260 86 Q305 98 350 86" fill="none" stroke="#7d8790" stroke-width="2"/>` +
          put(150, FL, F.glasses(true, 1.3)) + put(200, FL, F.cat('play', 1.35));
        break;
      case 'lure':
        body = yard('#bfe3f2', '#fdf0d6') + sun(60, 44, '#ffd36b') + put(96, FL, F.glasses(true, 1.3)) +
          `<path d="M232 ${FL} q-2 -14 6 -14 h32 q8 0 6 14 Z" fill="#d8674a"/><ellipse cx="254" cy="${FL - 14}" rx="18" ry="4" fill="#b9533a"/>` +
          put(212, FL, F.cat('sit', 1.35)) + heart(244, 70, 1.2);
        break;
      case 'wait':
        body = yard('#8fcdea', '#e2f4f8') + sun(180, 34, '#fff0a6') + put(100, FL, F.glasses(true, 1.3)) +
          `<rect x="196" y="${FL - 34}" width="120" height="10" rx="3" fill="${C.wood}"/><path d="M208 ${FL - 24} v24 M304 ${FL - 24} v24" stroke="${C.woodDark}" stroke-width="7"/>` +
          put(258, FL - 34, F.cat('sleep', 1.25));
        break;
      default:
        body = room(C.wall) + sofa(30) + put(220, FL, p('grandma', { mood: 'happy', glasses: true, scale: 1.5 })) +
          spark(270, 50, 1.2) + spark(170, 70, 0.8) + heart(286, 86, 1.1);
        break;
    }
    return `<svg viewBox="0 0 360 220" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  let portraits = 0;

  function portrait(kind) {
    const clip = `pc-${kind}-${portraits++}`;
    let fig;
    switch (kind) {
      case 'cat':
        fig = put(60, 116, F.cat('sit', 1.7));
        break;
      case 'you':
        fig = put(60, 118, F.unknown(1.35));
        break;
      case 'hen':
        fig = put(64, 100, F.hen(2.6));
        break;
      default: {
        const o = { scale: 2.3, mood: kind === 'grandma' ? 'happy' : 'smile', glasses: kind === 'grandma' };
        fig = put(60, 54 - F.headY(kind, o), F.person(kind, o));
        break;
      }
    }
    return `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><defs><clipPath id="${clip}"><circle cx="60" cy="60" r="58"/></clipPath></defs>
      <circle class="portrait-bg" cx="60" cy="60" r="58"/><g clip-path="url(#${clip})">${fig}</g></svg>`;
  }

  window.TghHouse = { house, scene, portrait, ROOMS, PHASES };
})();
