/* Page behaviour: draws the illustrations, then runs the house explorer.
   Who stands where comes from the game's schedules (Content/*.json); the rooms are told in the player's own voice. */
(function () {
  'use strict';

  const H = window.TghHouse;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const PHASE_NAMES = { morning: 'Buổi sáng', noon: 'Buổi trưa', afternoon: 'Buổi chiều', evening: 'Buổi tối' };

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

  // Who is where, from the schedules in Content/npcs.json.
  const WHO = {
    morning: {
      bedroom: [
        ['Chị', 'đã về từ hôm trước, sáng nay lại ôm sách ngồi đọc bên kệ.'],
      ],
      living: [
        ['Bà', 'đang đọc báo, nhưng hình như lại quên mất chiếc kính của mình ở đâu rồi.'],
        ['Bố', 'ngồi xem TV, có vẻ buổi sáng hôm nay bố chưa định làm gì cả.'],
      ],
      kitchen: [
        ['Mẹ', 'đã bắt đầu chuẩn bị đồ ăn từ sớm.'],
      ],
      yard: [
        ['Mèo', 'đang chăm chú vờn một thứ gì đó lấp lánh. Không biết nó tìm thấy ở đâu nhỉ?'],
        ['Gà mái', 'vẫn miệt mài bới đất ở cuối sân, chẳng mấy bận tâm đến mọi người.'],
      ],
    },
    noon: {
      grandma: [
        ['Bà', 'tranh thủ nghỉ trưa trên chiếc ghế quen thuộc.'],
      ],
      living: [
        ['Bố', 'vẫn chưa bỏ cuộc với cái kệ. Hình như bố đã sửa nó từ sáng đến giờ.'],
      ],
      kitchen: [
        ['Mẹ', 'đang loay hoay bên bếp, chuẩn bị bữa cơm cho cả nhà.'],
      ],
      yard: [
        ['Chị', 'ra sân nhặt rau giúp mẹ. Hiếm khi thấy chị chịu khó thế này!'],
        ['Mèo', 'đã tìm được chỗ ngủ ưa thích trên chiếc ghế băng.'],
        ['Gà mái', 'vẫn đang bới đất ở cuối sân.'],
      ],
    },
    afternoon: {
      living: [
        ['Bố', 'vẫn đang sửa cái kệ. Tôi bắt đầu tò mò không biết đến bao giờ nó mới xong.'],
      ],
      bedroom: [
        ['Chị', 'lại ngồi đọc sách. Chẳng biết quyển sách ấy có gì hay mà chị chăm chú thế.'],
      ],
      yard: [
        ['Bà', 'ngồi ngoài sân hóng mát, tận hưởng chút gió chiều.'],
        ['Mẹ', 'tranh thủ mang quần áo ra phơi khi trời còn nắng.'],
        ['Mèo', 'vẫn nằm dài trên ghế băng, có vẻ chẳng có gì khiến nó muốn thức dậy cả.'],
        ['Gà mái', 'lại đang bới đất ở cuối sân. Nó có vẻ rất thích công việc này.'],
      ],
    },
    evening: {
      kitchen: [
        ['Bà', 'đã ngồi vào bàn ăn, chờ mọi người cùng dùng bữa.'],
        ['Mẹ', 'đang dọn cơm. Chắc mọi người cũng đã đói cả rồi.'],
        ['Bố', 'cuối cùng cũng chịu rời khỏi cái kệ để ngồi vào bàn ăn.'],
        ['Chị', 'cũng đã có mặt. Vậy là cả nhà lại đông đủ bên mâm cơm.'],
      ],
      yard: [
        ['Mèo', 'cuộn tròn trên ghế băng, kết thúc một ngày rong chơi.'],
        ['Gà mái', 'đã về chuồng. Ngoài sân cũng dần yên tĩnh.'],
      ],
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
