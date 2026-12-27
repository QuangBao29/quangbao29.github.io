/* Page behaviour: draws the illustrations, then runs the house explorer.
   The rooms are told in the player's own voice. */
(function () {
  'use strict';

  const H = window.TghHouse;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const ROOM_INFO = {
    bedroom: {
      text: 'Đây là căn phòng tôi ở suốt tuần tại nhà ngoại. Sáng nào cũng vậy, nắng lại len qua khung cửa, còn tiếng mẹ gọi dậy thì chẳng bao giờ đến muộn. Giá mà buổi sáng nào cũng được nằm thêm một chút.',
      sound: 'Tiếng quạt quay đều, đôi khi nghe cả tiếng mẹ gọi vọng từ ngoài.',
    },
    grandma: {
      text: 'Phòng của bà lúc nào cũng thoang thoảng mùi trà. Trong những ngăn tủ cũ có biết bao món đồ, mà hình như món nào bà cũng có thể kể một câu chuyện về nó.',
      sound: 'Yên tĩnh đến mức đôi khi chỉ nghe thấy tiếng bà trở mình.',
    },
    living: {
      text: 'Đây là nơi cả nhà thường ngồi quây quần. Bố đang sửa cái kệ ở góc phòng, còn trên nóc kệ có một tấm ảnh cũ mà tôi cứ tò mò mãi. Không biết trong ảnh là ai nhỉ?',
      sound: 'Tiếng TV vang lên khe khẽ, xen lẫn những câu chuyện của mọi người.',
    },
    kitchen: {
      text: 'Tôi thích nhất căn bếp của nhà ngoại. Sáng có tiếng mẹ chuẩn bị đồ ăn, trưa thì thơm nức mùi cơm, còn tối đến lại là lúc cả nhà ngồi bên nhau. À, trên quầy vẫn còn đĩa bánh kia kìa!',
      sound: 'Tiếng bát đũa va vào nhau, tiếng nồi niêu lục đục và mùi thức ăn thơm khắp nhà.',
    },
    yard: {
      text: 'Sân nhà ngoại có một luống rau, một cây khế nhỏ và chiếc ghế băng mà con mèo thường nằm ngủ. Bà hay đứng nhìn cây khế rất lâu, còn tôi thì thích ra đây chơi hơn cả. Chỉ cần một buổi chiều nắng đẹp là đủ vui rồi.',
      sound: 'Tiếng chim ríu rít, tiếng gió lay những tán lá ngoài sân.',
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
      sound: root.querySelector('[data-panel="sound"]'),
    };
    const state = { phase: 'morning', room: 'living' };
    let dimTimer = 0;

    function renderPanel() {
      const room = H.ROOMS.find((r) => r.id === state.room);
      panel.name.textContent = room.name;
      panel.text.textContent = ROOM_INFO[state.room].text;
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
