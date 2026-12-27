/* Page behaviour: draws the illustrations, then runs the house explorer.
   Who stands where comes from the game's schedules (Content/*.json); the rooms are told in the player's own voice. */
(function () {
  'use strict';

  const H = window.TghHouse;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const PHASE_NAMES = { morning: 'Buổi sáng', noon: 'Buổi trưa', afternoon: 'Buổi chiều', evening: 'Buổi tối' };

  const ROOM_INFO = {
    bedroom: {
      text: 'Căn phòng nhỏ của tôi suốt tuần ở ngoại. Sáng nào nắng cũng lọt qua khung cửa, kèm tiếng mẹ gọi dậy.',
      sound: 'Tiếng quạt quay đều.',
    },
    grandma: {
      text: 'Phòng của bà, thoang thoảng mùi trà. Ngăn bàn nào của bà cũng giấu một câu chuyện cũ.',
      sound: 'Căn phòng yên tĩnh nhất nhà.',
    },
    living: {
      text: 'Nơi cả nhà hay quây quần. Trên nóc kệ cao, hình như có một tấm ảnh cũ đang chờ ai đó với tới.',
      sound: 'Tiếng TV xa xa.',
    },
    kitchen: {
      text: 'Góc ấm nhất nhà, nơi mẹ nấu cơm và tối nào cả nhà cũng ngồi lại bên nhau. Đĩa bánh trên quầy cứ như đang gọi tên tôi.',
      sound: 'Tiếng muỗng bát, tiếng nồi reo.',
    },
    yard: {
      text: 'Khoảng sân đầy nắng và gió, có luống rau, con mèo ngủ trên băng ghế, và cây khế nhỏ ở góc sân mà bà hay đứng nhìn rất lâu.',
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

  drawArt();
  explorer();
})();
