/* Website drawings of the family and the animals, as SVG strings.
   Website illustrations; the game draws its own in ArtSource/, in the same flat, warm manner.
   Every figure stands with its feet at (0, 0) and faces the viewer. */
(function () {
  'use strict';

  const INK = '#4a3426';
  const SKIN = '#f3cba5';
  const BLUSH = '#ef9f8c';

  const LOOKS = {
    grandma: { top: '#8a6a9e', topDark: '#6f5383', bottom: '#45404f', hair: '#dcdae0', scale: 0.96 },
    mom: { top: '#d8674a', topDark: '#b9533a', bottom: '#5a4436', hair: '#2f2420', apron: '#f6ead6', scale: 1 },
    dad: { top: '#4f7cac', topDark: '#3e6592', bottom: '#6d5a43', hair: '#2b2320', scale: 1.07 },
    // The game's colours for her (ArtSource/palette.mjs), a little shorter than mom.
    sister: { top: '#5aa39a', topDark: '#468a82', bottom: '#4a4560', hair: '#2a201c', scale: 0.9 },
  };

  function eyes(y, mood) {
    switch (mood) {
      case 'squint':
        return `<path d="M-8 ${y} h5 M3 ${y} h5" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
      case 'happy':
      case 'sleep':
        return `<path d="M-8.5 ${y + 1} q2.7 -3.6 5.4 0 M3.1 ${y + 1} q2.7 -3.6 5.4 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
      default:
        return `<circle cx="-5.2" cy="${y}" r="2.2" fill="${INK}"/><circle cx="5.2" cy="${y}" r="2.2" fill="${INK}"/>`;
    }
  }

  function hair(kind, cy) {
    const c = LOOKS[kind].hair;
    switch (kind) {
      case 'grandma':
        return {
          back: `<circle cx="0" cy="${cy - 17}" r="7" fill="${c}"/>`,
          front: `<path d="M-14.6 ${cy - 1} C-15.5 ${cy - 15} -7 ${cy - 17.5} 0 ${cy - 17.5} C7 ${cy - 17.5} 15.5 ${cy - 15} 14.6 ${cy - 1} C11 ${cy - 9} 5 ${cy - 10.5} 0 ${cy - 10} C-5 ${cy - 10.5} -11 ${cy - 9} -14.6 ${cy - 1} Z" fill="${c}"/>`,
        };
      case 'sister':
        // A bob to the chin with a straight fringe.
        return {
          back: `<path d="M-17 ${cy + 9} C-19 ${cy - 20} 19 ${cy - 20} 17 ${cy + 9} Q12 ${cy + 12} 8 ${cy + 8} L-8 ${cy + 8} Q-12 ${cy + 12} -17 ${cy + 9} Z" fill="${c}"/>`,
          front: `<path d="M-14.8 ${cy - 3} C-15.5 ${cy - 17} 15.5 ${cy - 17} 14.8 ${cy - 3} L14 ${cy - 6} Q0 ${cy - 9} -14 ${cy - 6} Z" fill="${c}"/>`,
        };
      case 'mom':
        return {
          back: `<circle cx="12" cy="${cy - 8}" r="6.8" fill="${c}"/>`,
          front: `<path d="M-14.8 ${cy + 2} C-16 ${cy - 15} -6 ${cy - 17.5} 1 ${cy - 17.5} C9 ${cy - 17.5} 16 ${cy - 13} 14.8 ${cy + 1} C12 ${cy - 7} 6 ${cy - 10} -2 ${cy - 8.5} C-8 ${cy - 7.5} -12 ${cy - 4} -14.8 ${cy + 2} Z" fill="${c}"/>`,
        };
      default:
        return {
          back: '',
          front: `<path d="M-14.4 ${cy - 2} C-15 ${cy - 16} -5 ${cy - 18} 1 ${cy - 17.5} C9 ${cy - 17.5} 15.5 ${cy - 13} 14.4 ${cy - 2} L11 ${cy - 8} L5 ${cy - 6.5} L-1 ${cy - 9} L-7 ${cy - 7} L-11 ${cy - 8} Z" fill="${c}"/>`,
        };
    }
  }

  function head(kind, cy, o) {
    const h = hair(kind, cy);
    const glasses = o.glasses
      ? `<g fill="none" stroke="${INK}" stroke-width="1.6"><circle cx="-5.4" cy="${cy + 1}" r="4.4"/><circle cx="5.4" cy="${cy + 1}" r="4.4"/><path d="M-1 ${cy + 1} h2"/></g>`
      : '';
    const mouth = o.mood === 'sleep'
      ? `<circle cx="0" cy="${cy + 8}" r="1.6" fill="${INK}"/>`
      : `<path d="M-3.6 ${cy + 7} q3.6 3.2 7.2 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`;
    return `${h.back}<circle cx="0" cy="${cy}" r="14.5" fill="${SKIN}"/>${h.front}${eyes(cy + 1, o.mood)}
      <circle cx="-9" cy="${cy + 6}" r="2.7" fill="${BLUSH}" opacity=".75"/><circle cx="9" cy="${cy + 6}" r="2.7" fill="${BLUSH}" opacity=".75"/>
      ${mouth}${glasses}`;
  }

  function arms(o, l, top) {
    const sy = top + 4;
    const arm = (d) => `<path d="${d}" fill="none" stroke="${l.top}" stroke-width="7" stroke-linecap="round"/>`;
    const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="3.8" fill="${SKIN}"/>`;
    switch (o.pose) {
      case 'read':
        return `${arm(`M-15 ${sy} L-12 ${sy + 16}`)}${arm(`M15 ${sy} L12 ${sy + 16}`)}
          <rect x="-15" y="${sy + 3}" width="30" height="21" rx="2" fill="#f4efe2" stroke="#d8cfbb"/>
          <path d="M-11 ${sy + 9} h22 M-11 ${sy + 14} h22 M-11 ${sy + 19} h14" stroke="#b9ae98" stroke-width="1.6"/>
          ${hand(-14, sy + 16)}${hand(14, sy + 16)}`;
      case 'reach':
        return `${arm(`M-15 ${sy} L-20 ${sy - 22}`)}${arm(`M15 ${sy} L20 ${sy - 22}`)}${hand(-20, sy - 24)}${hand(20, sy - 24)}`;
      case 'tool':
        return `${arm(`M-15 ${sy} L-18 ${sy + 24}`)}${arm(`M15 ${sy} L22 ${sy - 18}`)}${hand(-18, sy + 26)}
          <path d="M23 ${sy - 20} l4 -14" stroke="#7d8790" stroke-width="2.6" stroke-linecap="round"/>
          <rect x="18.5" y="${sy - 24}" width="6" height="9" rx="2" fill="#e0b34a" transform="rotate(16 21.5 ${sy - 19.5})"/>
          ${hand(22, sy - 19)}`;
      case 'cook':
        return `${arm(`M-15 ${sy} L-18 ${sy + 24}`)}${arm(`M15 ${sy} L25 ${sy + 10}`)}${hand(-18, sy + 26)}
          <path d="M26 ${sy + 9} l12 -16" stroke="#a8744f" stroke-width="2.6" stroke-linecap="round"/>
          <ellipse cx="38.5" cy="${sy - 8}" rx="4.5" ry="3" fill="#a8744f"/>${hand(25, sy + 10)}`;
      case 'wave':
        return `${arm(`M-15 ${sy} L-18 ${sy + 24}`)}${arm(`M15 ${sy} L24 ${sy - 14}`)}${hand(-18, sy + 26)}${hand(25, sy - 16)}`;
      default:
        return `${arm(`M-15 ${sy} L-18 ${sy + 24}`)}${arm(`M15 ${sy} L18 ${sy + 24}`)}${hand(-18, sy + 26)}${hand(18, sy + 26)}`;
    }
  }

  const hipY = (o) => (o.seated ? -22 : -34);

  // Height of the head's centre above the feet, after scaling; portraits use it to frame the face.
  function headY(kind, o = {}) {
    return (hipY(o) - 49) * (o.scale || 1) * LOOKS[kind].scale;
  }

  // kind: grandma | mom | dad | sister. o: { seated, mood, glasses, pose, scale }
  function person(kind, o = {}) {
    const l = LOOKS[kind];
    const hip = hipY(o);
    const top = hip - 34;
    const legs = o.seated
      ? `<rect x="-12" y="${hip}" width="24" height="7" rx="3" fill="${l.bottom}"/>
         <rect x="-11" y="${hip + 4}" width="9" height="${-hip - 4}" rx="3" fill="${l.bottom}"/><rect x="2" y="${hip + 4}" width="9" height="${-hip - 4}" rx="3" fill="${l.bottom}"/>`
      : `<rect x="-11" y="${hip}" width="9" height="${-hip}" rx="3" fill="${l.bottom}"/><rect x="2" y="${hip}" width="9" height="${-hip}" rx="3" fill="${l.bottom}"/>`;
    const feet = `<ellipse cx="-6.5" cy="-1.5" rx="6" ry="2.6" fill="${INK}"/><ellipse cx="6.5" cy="-1.5" rx="6" ry="2.6" fill="${INK}"/>`;
    const torso = `<path d="M-16.5 ${hip + 2} L-15 ${top + 6} Q-14 ${top} -6 ${top} L6 ${top} Q14 ${top} 15 ${top + 6} L16.5 ${hip + 2} Z" fill="${l.top}"/>
      <path d="M-5 ${top} L0 ${top + 7} L5 ${top}" fill="none" stroke="${l.topDark}" stroke-width="2"/>`;
    const apron = l.apron ? `<path d="M-11 ${top + 12} h22 l2 ${hip - top - 10} h-26 Z" fill="${l.apron}"/>` : '';
    const s = (o.scale || 1) * l.scale;
    return `<g transform="scale(${s})">${legs}${feet}${torso}${apron}${arms(o, l, top)}${head(kind, top - 15, o)}</g>`;
  }

  // pose: sit | play | sleep
  function cat(pose = 'sit', scale = 1) {
    const f = '#e8a157';
    const d = '#c97f38';
    let g;
    if (pose === 'sleep') {
      g = `<ellipse cx="2" cy="-10" rx="25" ry="10.5" fill="${f}"/>
        <path d="M25 -7 q12 4 6 -10" fill="none" stroke="${f}" stroke-width="6" stroke-linecap="round"/>
        <path d="M-4 -19 q3 6 0 13 M6 -20 q3 6 0 13" fill="none" stroke="${d}" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="-17" cy="-12" r="9.5" fill="${f}"/>
        <path d="M-25 -17 l1 -10 l7 6 Z M-15 -21 l4 -8 l4 8 Z" fill="${f}"/>
        <path d="M-22 -12 q2.4 2 4.8 0 M-15 -12 q2.4 2 4.8 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
        <text x="-2" y="-30" font-size="11" font-weight="700" fill="${INK}" opacity=".55">z</text><text x="6" y="-40" font-size="14" font-weight="700" fill="${INK}" opacity=".45">z</text>`;
    } else {
      const paw = pose === 'play'
        ? `<path d="M-12 -18 q-10 -6 -14 -14" fill="none" stroke="${f}" stroke-width="6.5" stroke-linecap="round"/>`
        : `<ellipse cx="-8" cy="-2.5" rx="5" ry="3" fill="${f}"/>`;
      g = `<path d="M16 -6 q20 -2 14 -26" fill="none" stroke="${f}" stroke-width="6" stroke-linecap="round"/>
        <path d="M-15 0 Q-18 -26 0 -30 Q18 -26 15 0 Z" fill="${f}"/>
        <path d="M-6 -24 q2 8 0 16 M6 -24 q-2 8 0 16" fill="none" stroke="${d}" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="8" cy="-2.5" rx="5" ry="3" fill="${f}"/>${paw}
        <circle cx="0" cy="-38" r="12.5" fill="${f}"/>
        <path d="M-11 -42 l1 -14 l9 8 Z M11 -42 l-1 -14 l-9 8 Z" fill="${f}"/>
        <path d="M-8.5 -51 l1 -4 l3 3 Z M8.5 -51 l-1 -4 l-3 3 Z" fill="#f6c9a8"/>
        <circle cx="-4.8" cy="-38.5" r="2" fill="${INK}"/><circle cx="4.8" cy="-38.5" r="2" fill="${INK}"/>
        <path d="M-1.6 -34 l1.6 1.4 l1.6 -1.4 M0 -32.6 q-2.6 2.8 -5 1 M0 -32.6 q2.6 2.8 5 1" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M-9 -34 h-8 M-9 -31.5 l-7 2 M9 -34 h8 M9 -31.5 l7 2" stroke="${INK}" stroke-width=".9" opacity=".6"/>`;
    }
    return `<g transform="scale(${scale})">${g}</g>`;
  }

  function hen(scale = 1) {
    return `<g transform="scale(${scale})">
      <path d="M-3 -2 v2 M4 -2 v2" stroke="#e0a43a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M12 -14 q12 -6 10 -18 q-6 6 -12 8 Z" fill="#c98a52"/>
      <ellipse cx="0" cy="-12" rx="14" ry="11" fill="#fbf6ec" stroke="#e5dccb"/>
      <circle cx="-9" cy="-24" r="7" fill="#fbf6ec" stroke="#e5dccb"/>
      <path d="M-12 -30 q1 -5 3 -2 q2 -5 3 0 q3 -3 2 2 Z" fill="#d9533f"/>
      <path d="M-16 -24 l-5 2 l5 2 Z" fill="#e0a43a"/>
      <circle cx="-11" cy="-25" r="1.4" fill="${INK}"/>
      <path d="M-2 -13 q6 6 12 0" fill="none" stroke="#e5dccb" stroke-width="2"/>
    </g>`;
  }

  // The lost glasses, with an optional glint.
  function glasses(glint = true, scale = 1) {
    const g = glint
      ? `<path class="glint" d="M18 -20 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 Z" fill="#fff3b0"/>`
      : '';
    return `<g transform="scale(${scale})"><g fill="#cfe7ef" fill-opacity=".7" stroke="${INK}" stroke-width="2">
      <circle cx="-7" cy="-6" r="6"/><circle cx="7" cy="-6" r="6"/></g>
      <path d="M-1 -6 h2 M-13 -7 l-5 -3 M13 -7 l5 -3" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>${g}</g>`;
  }

  // The player is a child whose name, age and look are not chosen yet (GDD D1), so the site draws a blank.
  function unknown(scale = 1) {
    return `<g transform="scale(${scale})" fill="none" stroke="#a08a76" stroke-width="2.4" stroke-dasharray="5 5">
      <circle cx="0" cy="-58" r="14"/><path d="M-15 0 L-14 -34 Q-13 -40 -6 -40 L6 -40 Q13 -40 14 -34 L15 0"/>
      <text x="0" y="-52" text-anchor="middle" font-size="17" font-weight="700" fill="#a08a76" stroke="none">?</text></g>`;
  }

  window.TghFamily = { person, headY, cat, hen, glasses, unknown, INK, SKIN };
})();
