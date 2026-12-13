/* Page behaviour: draws the illustrations, then runs the house explorer, the dinner and the glasses story.
   Lines spoken in the page are the prototype's own lines (Content/story.json), so the site says what the game says. */
(function () {
  'use strict';

  const H = window.TghHouse;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const PHASE_NAMES = { morning: 'Buổi sáng', noon: 'Buổi trưa', afternoon: 'Buổi chiều', evening: 'Buổi tối' };

  const ROOM_INFO = {
    bedroom: {
      text: 'Nơi bạn thức dậy mỗi sáng, có cái giường, kệ sách và chiếc quạt đứng. Ngả lưng trên giường là một cách để sang buổi sau.',
      sound: 'Tiếng quạt quay đều.',
    },
    grandma: {
      text: 'Chiếc ghế quen của bà và cái bàn nhỏ có ấm trà. Trưa nào bà cũng về đây nghỉ. Ngồi xuống ghế của bà cũng là một cách để sang buổi.',
      sound: 'Căn phòng yên tĩnh nhất nhà.',
    },
    living: {
      text: 'Bộ ghế gỗ, cái TV và cái kệ bố đang sửa dở. Từ đây đi được sang phòng ngủ, phòng bà và nhà bếp.',
      sound: 'Tiếng TV xa xa.',
    },
    kitchen: {
      text: 'Bếp, tủ lạnh và bàn ăn. Mẹ nấu nướng ở đây, đồ ăn cho mèo cũng cất trong này, trên quầy có đĩa bánh (đừng để mẹ thấy!), và buổi tối cả nhà ngồi vào bàn.',
      sound: 'Tiếng muỗng bát, tiếng nồi reo.',
    },
    yard: {
      text: 'Luống rau với bình tưới, dây phơi đồ, góc sân chờ một cây khế, chuồng gà, băng ghế, và con mèo hay nằm phơi nắng. Ngồi nghỉ trên băng ghế cũng là một cách để sang buổi.',
      sound: 'Tiếng chim ngoài sân.',
    },
  };

  // Who is where, from the schedules in Content/npcs.json.
  const WHO = {
    morning: {
      bedroom: [['Chị', 'đọc sách bên kệ (từ ngày thứ ba, khi chị về)']],
      living: [['Bà', 'cố đọc báo, mà cái kính thì chẳng biết đâu mất'], ['Bố', 'ngồi xem TV']],
      kitchen: [['Mẹ', 'chuẩn bị đồ ăn bên bếp']],
      yard: [['Mèo', 'đang vờn một thứ gì lấp lánh'], ['Gà mái', 'bới đất cuối sân']],
    },
    noon: {
      grandma: [['Bà', 'nghỉ trưa trên ghế']],
      living: [['Bố', 'sửa cái kệ']],
      kitchen: [['Mẹ', 'nấu nướng']],
      yard: [['Chị', 'nhặt rau giúp mẹ'], ['Mèo', 'nằm ngủ trên băng ghế'], ['Gà mái', 'bới đất cuối sân']],
    },
    afternoon: {
      living: [['Bố', 'vẫn đang sửa cái kệ']],
      bedroom: [['Chị', 'lại đọc sách']],
      yard: [['Bà', 'ngồi hóng mát'], ['Mẹ', 'phơi đồ'], ['Mèo', 'nằm ngủ trên băng ghế'], ['Gà mái', 'bới đất cuối sân']],
    },
    evening: {
      kitchen: [['Bà', 'ngồi vào bàn ăn'], ['Mẹ', 'dọn cơm'], ['Bố', 'ngồi vào bàn ăn'], ['Chị', 'ngồi vào bàn ăn']],
      yard: [['Mèo', 'cuộn tròn ngủ trên băng ghế'], ['Gà mái', 'đã vào chuồng']],
    },
  };

  function drawArt() {
    document.querySelectorAll('[data-house]').forEach((el) => {
      el.innerHTML = H.house({ id: 'house-' + el.dataset.house, phase: el.dataset.phase || 'morning', interactive: el.dataset.house === 'explore' });
    });
    document.querySelectorAll('[data-portrait]').forEach((el) => {
      el.innerHTML = H.portrait(el.dataset.portrait);
    });
  }

  function explorer() {
    const root = document.getElementById('explorer');
    if (!root) return;
    const svg = root.querySelector('.house-svg');
    const scroller = root.querySelector('.house-scroll');
    const hint = root.querySelector('.scroll-hint');
    const phaseButtons = root.querySelectorAll('[data-phase-button]');
    const roomButtons = root.querySelectorAll('[data-room-button]');
    const panel = {
      name: root.querySelector('[data-panel="name"]'),
      text: root.querySelector('[data-panel="text"]'),
      whoTitle: root.querySelector('[data-panel="who-title"]'),
      who: root.querySelector('[data-panel="who"]'),
      sound: root.querySelector('[data-panel="sound"]'),
    };
    const state = { phase: 'morning', room: 'living' };
    let dimTimer = 0;

    function renderPanel() {
      const room = H.ROOMS.find((r) => r.id === state.room);
      const people = WHO[state.phase][state.room] || [];
      panel.name.textContent = room.name;
      panel.text.textContent = ROOM_INFO[state.room].text;
      panel.whoTitle.textContent = people.length
        ? `${PHASE_NAMES[state.phase]}, ở đây có:`
        : `${PHASE_NAMES[state.phase]}, phòng này đang vắng.`;
      panel.who.replaceChildren(...people.map(([name, doing]) => {
        const li = document.createElement('li');
        const b = document.createElement('strong');
        b.textContent = name;
        li.append(b, ' ' + doing);
        return li;
      }));
      panel.sound.textContent = ROOM_INFO[state.room].sound;
    }

    function scrollToRoom(smooth) {
      if (scroller.scrollWidth <= scroller.clientWidth) return;
      const room = H.ROOMS.find((r) => r.id === state.room);
      const scale = svg.clientWidth / 1360;
      const left = (room.x + room.w / 2) * scale - scroller.clientWidth / 2;
      scroller.scrollTo({ left, behavior: smooth && !reduceMotion.matches ? 'smooth' : 'auto' });
    }

    function selectRoom(id, smooth) {
      state.room = id;
      svg.querySelectorAll('[data-room]').forEach((el) => el.classList.toggle('is-selected', el.dataset.room === id));
      roomButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.roomButton === id)));
      renderPanel();
      scrollToRoom(smooth);
    }

    // Like the game, the picture dims before anyone changes place, so nobody is seen to jump.
    function selectPhase(phase) {
      if (phase === state.phase) return;
      state.phase = phase;
      phaseButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.phaseButton === phase)));
      renderPanel();
      window.clearTimeout(dimTimer);
      if (reduceMotion.matches) {
        svg.dataset.phase = phase;
        return;
      }
      svg.classList.add('is-dim');
      dimTimer = window.setTimeout(() => {
        svg.dataset.phase = phase;
        svg.classList.remove('is-dim');
      }, 280);
    }

    phaseButtons.forEach((b) => b.addEventListener('click', () => selectPhase(b.dataset.phaseButton)));
    roomButtons.forEach((b) => b.addEventListener('click', () => selectRoom(b.dataset.roomButton, true)));
    svg.querySelectorAll('.room-hit').forEach((el) => el.addEventListener('click', () => selectRoom(el.dataset.room, true)));

    function updateHint() {
      hint.hidden = scroller.scrollWidth <= scroller.clientWidth + 1;
    }
    window.addEventListener('resize', updateHint);
    updateHint();
    selectRoom(state.room, false);
  }

  function dinner() {
    const form = document.getElementById('dinner-form');
    const list = document.getElementById('dinner-lines');
    const more = document.getElementById('dinner-more');
    const album = document.getElementById('dinner-album');
    if (!form || !list) return;
    // As in Content/story.json: at most three things recalled, in the order of its list, and the album pages of the day.
    const MAX_CALLBACKS = 3;
    const RAIN = {
      saved: 'Nhờ con mà đồ phơi không bị ướt.',
      wet: 'Đồ hơi ướt chút, mai phơi lại là được.',
    };
    const NAMES = { grandma: 'Bà', mom: 'Mẹ', dad: 'Bố' };
    const VEG = {
      picked: 'Rau hôm nay là con hái đó!',
      backup: 'Hôm nay ăn tạm rau trong tủ. Mai vườn lại có rau.',
      none: 'Hôm nay không có rau, cả nhà ăn món khác nhé.',
    };

    function render() {
      const recalled = [['mom', VEG[form.elements.veg.value]]];
      if (form.elements.photo.checked) recalled.push(['grandma', 'Hôm nay con tìm lại được tấm ảnh cũ của bà. Nhìn ảnh mà nhớ cây khế ngày xưa quá.']);
      if (form.elements.glasses.checked) recalled.push(['grandma', 'Nhờ con mà bà lại đọc được báo đấy.']);
      if (RAIN[form.elements.rain.value]) recalled.push(['mom', RAIN[form.elements.rain.value]]);
      if (form.elements.cookie.checked) recalled.push(['mom', 'Hôm nay có đứa ăn vụng bánh trước giờ cơm đấy nhé.']);
      const lines = [['grandma', 'Cả nhà ăn cơm nào.'], ...recalled.slice(0, MAX_CALLBACKS), ['dad', 'No quá. Tối nay cả nhà nghỉ sớm thôi.']];
      if (more) more.hidden = recalled.length <= MAX_CALLBACKS;
      const pages = [];
      if (form.elements.glasses.checked) pages.push('Cái kính đi chơi');
      if (form.elements.photo.checked) pages.push('Ngày ấy ở sân nhà');
      if (form.elements.veg.value === 'picked') pages.push('Bữa cơm vườn nhà');
      if (album) {
        album.hidden = pages.length === 0;
        album.textContent = `Album ký ức có thêm trang: ${pages.map((page) => `“${page}”`).join(', ')}.`;
      }
      list.replaceChildren(...lines.map(([who, text]) => {
        const li = document.createElement('li');
        li.className = 'bubble';
        const face = document.createElement('span');
        face.className = 'bubble-face';
        face.innerHTML = H.portrait(who);
        const name = document.createElement('strong');
        name.textContent = NAMES[who];
        const said = document.createElement('span');
        said.textContent = `“${text}”`;
        li.append(face, name, said);
        return li;
      }));
    }

    form.addEventListener('change', render);
    render();
  }

  const STORY = {
    start: {
      scene: 'ask', where: 'Buổi sáng · Phòng khách', who: 'Bà', line: 'Nãy giờ bà tìm cái kính mà nó cứ như biết đi ấy.',
      choices: [['Để con tìm cho bà!', 'promise'], ['Bà nhớ lần cuối để ở đâu không?', 'hint']],
    },
    promise: {
      scene: 'promise', where: 'Buổi sáng · Phòng khách', who: 'Bà', line: 'Ngoan quá. Bà ngồi đây đợi con nhé.',
      choices: [['Vào bếp hỏi mẹ', 'mom'], ['Tự đi tìm quanh nhà', 'search']],
    },
    hint: {
      scene: 'hint', where: 'Buổi sáng · Phòng khách', who: 'Bà', line: 'Hình như bà ngồi ngoài sân, mèo cũng ở đó...',
      choices: [['Ra sân xem sao', 'yard']],
    },
    mom: {
      scene: 'mom', where: 'Buổi sáng · Nhà bếp', who: 'Mẹ', line: 'Kính của bà à? Lần cuối mẹ thấy bà ngồi ngoài sân đấy.',
      choices: [['Ra sân xem sao', 'yard']],
    },
    search: {
      scene: 'bedroom', where: 'Buổi sáng · Phòng ngủ', who: '', line: 'Lục khắp phòng ngủ mà chẳng thấy kính đâu.',
      choices: [['Mở bảng Nhiệm vụ xem gợi ý', 'tasks']],
    },
    tasks: {
      scene: 'tasks', where: 'Bảng Nhiệm vụ', who: 'Gợi ý', written: true, line: 'Phòng ngủ không có kính. Hình như sáng nay bà có ra sân.',
      choices: [['Ra sân xem sao', 'yard']],
    },
    yard: {
      scene: 'yard', where: 'Buổi sáng · Sân vườn', who: 'Bạn', line: 'Mèo đang vờn cái gì lấp lánh thế kia?',
      note: 'Là kính của bà! Nhưng con mèo chưa chịu buông ra.',
      choices: [['Lấy đồ ăn mèo trong bếp ra dụ', 'lure'], ['Ngồi nghỉ, đợi sang buổi sau', 'wait']],
    },
    lure: {
      scene: 'lure', where: 'Buổi sáng · Sân vườn', who: 'Bạn', line: 'Mèo ơi, lại đây ăn nào! A, kính của bà kia rồi!',
      choices: [['Nhặt kính, đem về cho bà', 'end']],
    },
    wait: {
      scene: 'wait', where: 'Buổi trưa · Sân vườn', who: '',
      line: 'Sang buổi trưa, mèo chán trò chơi, bỏ đi nằm ngủ. Kính nằm lại ngay chỗ nó vừa chơi.',
      choices: [['Nhặt kính, đem về cho bà', 'end']],
    },
    end: { scene: 'end', who: 'Bà', line: 'À, đây rồi! Hóa ra cái kính đi chơi trước cả bà.' },
  };

  function story() {
    const root = document.getElementById('story');
    if (!root) return;
    const el = {
      scene: root.querySelector('.story-scene'),
      where: root.querySelector('.story-where'),
      who: root.querySelector('.story-who'),
      line: root.querySelector('.story-line'),
      note: root.querySelector('.story-note'),
      choices: root.querySelector('.story-choices'),
    };
    let path = [];

    function button(label, onClick, ghost) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = ghost ? 'btn btn-ghost' : 'btn';
      b.textContent = label;
      b.addEventListener('click', onClick);
      return b;
    }

    function show(id, moveFocus) {
      const step = STORY[id];
      const waited = path.includes('Ngồi nghỉ, đợi sang buổi sau');
      el.scene.innerHTML = H.scene(step.scene);
      el.where.textContent = id === 'end' ? (waited ? 'Buổi trưa · Phòng bà' : 'Buổi sáng · Phòng khách') : step.where;
      el.who.textContent = step.who;
      el.who.hidden = !step.who;
      el.line.textContent = step.who && !step.written ? `“${step.line}”` : step.line;
      el.line.classList.toggle('is-narration', !step.who);
      if (id === 'end') {
        el.note.textContent = `Đường bạn đã đi: ${path.join(' → ')}. Đi đường nào cũng tìm được kính, và không có cách nào làm hỏng chuyện. Tối đó bên mâm cơm, bà còn nhắc: “Nhờ con mà bà lại đọc được báo đấy.”`;
      } else {
        el.note.textContent = step.note || '';
      }
      el.note.hidden = !el.note.textContent;
      const buttons = id === 'end'
        ? [button('Kể lại, thử đường khác', () => { path = []; show('start', true); }, true)]
        : step.choices.map(([label, next]) => button(label, () => { path.push(label); show(next, true); }));
      el.choices.replaceChildren(...buttons);
      if (moveFocus) buttons[0].focus({ preventScroll: true });
    }

    show('start', false);
  }

  drawArt();
  explorer();
  dinner();
  story();
})();
