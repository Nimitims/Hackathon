(() => {
  const tool = get('.comment-tool');
  const placementTools = {text: tool, image: get('.screenshot-tool'), video: get('.record-tool')};
  const hint = get('.pin-hint');
  const card = get('.comment-card');
  const list = get('.thread-messages');
  const input = get('#comment-input');
  const send = get('.send');
  const actionsRow = get('.composer-actions');
  const fileInput = get('.attachment-input');
  const imageButton = get('.attach-image');
  const recordButton = get('.record-comment');
  const setup = get('.recording-setup');
  const live = get('.recording-live');
  const start = get('.recording-start');
  const pause = get('.recording-pause');
  const clock = get('.recording-time');
  const status = get('.composer-status');
  const preview = get('.attachment-preview');
  const cancelEdit = get('.cancel-edit');
  const activityList = get('.activity-list');
  const activityInput = get('#activity-input');
  const activitySend = get('.activity-form .send');
  const activityForm = get('.activity-form');
  const filters = Array.from(document.querySelectorAll('.activity-filters button'));
  const activityThreadBody = get('.activity-thread-body');
  const cardParent = card.parentElement;
  const key = window.savedProjectId ? 'review-project-comments-'+window.savedProjectId : 'bloom-review-comments-v2';
  const pins = new Map();
  let threads = [];
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    const previous = !window.savedProjectId && JSON.parse(localStorage.getItem('bloom-review-comments-v1'));
    if (Array.isArray(saved)) threads = saved;
    else if (Array.isArray(previous)) threads = previous.map((thread) => thread.id === 1 ? {
      ...thread, x: 93, y: 86, messages: thread.messages.filter((message) => message.own || message.time === 'You')
    } : thread).filter((thread) => thread.messages.length);
  } catch { /* The prototype can still run without storage. */ }
  let nextId = Math.max(0, ...threads.map((thread) => thread.id)) + 1;
  let placing = null;
  let active = null;
  let anchor = null;
  let draftPin = null;
  let editing = null;
  let attachment = null;
  let capture = null;
  let requestingCamera = false;
  let saving = false;
  let generation = 0;
  let mediaDatabase;
  let previewUrl;
  const expandedThreads = new Set();
  const countdown = document.createElement('output');
  countdown.className = 'record-countdown';
  countdown.hidden = true;
  document.body.append(countdown, live);
  let activityFilter = 'all';

  function mediaStore() {
    return mediaDatabase ??= new Promise((resolve, reject) => {
      const request = indexedDB.open('bloom-review-media', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('attachments');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function mediaOperation(mode, operation) {
    const db = await mediaStore();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('attachments', mode);
      const request = operation(transaction.objectStore('attachments'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  }

  function saveThreads(addedThread = false) {
    try { localStorage.setItem(key, JSON.stringify(threads)); } catch { /* Keep the thread in memory. */ }
    const positions = addedThread ? new Map(Array.from(activityList.children, row => [row.dataset.id, row.getBoundingClientRect().top])) : null;
    renderActivity();
    if (addedThread) {
      activityList.scrollTop = activityList.scrollHeight;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        for (const row of activityList.children) {
          const previous = positions.get(row.dataset.id);
          const offset = previous === undefined ? 14 : previous - row.getBoundingClientRect().top;
          if (offset) row.animate([{transform: 'translateY(' + offset + 'px)', opacity: previous === undefined ? 0 : 1}, {transform: 'none', opacity: 1}], {duration: 200, easing: 'ease-out'});
        }
      }
    }
  }

  function renderActivity() {
    activityList.replaceChildren();
    filters.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === activityFilter)));
    for (const thread of threads) {
      if (activityFilter === 'unread' && !thread.unread) continue;
      if (activityFilter === 'unresolved' && thread.resolved) continue;
      const row = document.createElement('li');
      const messages = document.createElement('ol');
      row.className = 'activity-entry';
      row.dataset.id = thread.id;
      messages.className = 'thread-messages';
      messages.setAttribute('aria-label', thread.board ? 'Pinned thread ' + thread.id : 'Project comment');
      row.append(messages);
      activityList.append(row);
      const expanded = expandedThreads.has(thread.id);
      renderEntries(expanded ? thread : {...thread, messages: thread.messages.slice(0, 1)}, messages, false);
      const reply = document.createElement('button');
      reply.type = 'button';
      reply.className = 'reply-action';
      reply.title = 'Reply';
      reply.setAttribute('aria-label','Reply');
      reply.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 11a8 8 0 0 1-8 8H4v-8a8 8 0 1 1 16 0Z"/></svg>';
      reply.onclick = () => {
        expandedThreads.add(thread.id);
        renderActivity();
        activityList.querySelector('[data-id="' + thread.id + '"] .inline-reply input').focus();
      };
      const resolve = document.createElement('button');
      resolve.type = 'button';
      resolve.title = thread.resolved ? 'Reopen' : 'Resolve';
      resolve.setAttribute('aria-label', resolve.title);
      resolve.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (thread.resolved ? '<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>' : '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>') + '</svg>';
      resolve.onclick = () => { thread.resolved = !thread.resolved; saveThreads(); };
      const controls = document.createElement('div');
      controls.className = 'comment-controls';
      controls.append(reply, resolve);
      const parentMessage = messages.firstElementChild;
      const more = parentMessage.querySelector('.thread-actions');
      if (more) controls.append(more);
      parentMessage.append(controls);
      const count = thread.messages.length - 1;
      if (count) {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'reply-count';
        pill.textContent = expanded ? 'Hide replies' : count + (count === 1 ? ' reply' : ' replies');
        pill.setAttribute('aria-expanded', String(expanded));
        pill.onclick = () => {
          if (expanded) expandedThreads.delete(thread.id);
          else expandedThreads.add(thread.id);
          renderActivity();
          activityList.querySelector('[data-id="' + thread.id + '"] .reply-count')?.focus();
        };
        row.dataset.id = thread.id;
        messages.firstElementChild.after(pill);
      }
      if (expanded) {
        const form = document.createElement('form');
        form.className = 'inline-reply';
        form.innerHTML = '<input aria-label="Write a reply" placeholder="Write a reply..." required><button aria-label="Post reply">&uarr;</button><button type="button" aria-label="Record a video reply"></button>';
        form.lastElementChild.innerHTML = recordButton.innerHTML;
        const imageReply = imageButton.cloneNode(true);
        imageReply.hidden = false;
        imageReply.onclick = () => { const draft = form.elements[0].value; showThread(thread, reply, false, true); input.value = draft; imageButton.click(); };
        form.insertBefore(imageReply, form.lastElementChild);
        form.lastElementChild.onclick = () => { const draft = form.elements[0].value; showThread(thread, reply, false, true); input.value = draft; recordButton.click(); };
        form.onsubmit = event => {
          event.preventDefault();
          const text = form.elements[0].value.trim();
          if (!text) return;
          thread.messages.push({name: (window.reviewDisplayName || sessionStorage.getItem('reviewer-display-name') || 'Nimi'), time: 'You', own:true, text});
          saveThreads();
        };
        row.append(form);
      }
    }
  }

  function updateEdges() {
    activityList.classList.toggle('above', activityList.scrollTop > 1);
    activityList.classList.toggle('below', activityList.scrollTop + activityList.clientHeight < activityList.scrollHeight - 1);
  }
  activityList.addEventListener('scroll', updateEdges, {passive:true});
  new ResizeObserver(updateEdges).observe(activityList);
  new MutationObserver(updateEdges).observe(activityList, {childList:true, subtree:true});
  function messageStatus(text = '') {
    status.textContent = text;
    status.hidden = !text;
    syncComposer();
  }

  function syncComposer() {
    const hasText = input.value.length > 0;
    actionsRow.hidden = !(hasText || attachment || capture || requestingCamera || editing || !setup.hidden);
    send.disabled = !active || Boolean(capture) || requestingCamera || saving || !setup.hidden ||
      !(input.value.trim() || attachment || editing?.media);
    positionCard();
  }

  function showAttachment(value) {
    if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    attachment = value;
    preview.hidden = !value;
    preview.replaceChildren();
    imageButton.setAttribute('aria-pressed', String(value?.kind === 'image'));
    recordButton.setAttribute('aria-pressed', String(Boolean(capture) || value?.kind === 'video'));
    if (value) {
      if (value.kind === 'video') {
        const video = document.createElement('video');
        video.controls = true;
        video.playsInline = true;
        video.src = previewUrl = URL.createObjectURL(value.blob);
        preview.append(video);
      }
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.onclick = () => showAttachment(null);
      preview.append(value.label, ' ', remove);
    }
    syncComposer();
  }

  function stopCapture(discard = false) {
    const recording = capture;
    if (!recording) return;
    recording.discard = discard;
    clearInterval(recording.timer);
    if (discard) { capture = null; live.hidden = true; }
    if (recording.recorder.state !== 'inactive') recording.recorder.stop();
    recording.stream.getTracks().forEach((track) => track.stop());
  }

  function setPlacement(mode) {
    placing = mode;
    Object.entries(placementTools).forEach(([key, button]) => button.setAttribute('aria-pressed', String(key === mode)));
    stage.classList.toggle('placing', Boolean(mode));
    hint.hidden = !mode;
    hint.textContent = mode === 'image' ? 'Click a spot to attach an image · Esc to cancel' : mode === 'video' ? 'Click a spot to record a video · Esc to cancel' : 'Click a spot on the work to comment · Esc to cancel';
  }

  function positionCard() {
    if (card.hidden || !anchor) return;
    if (card.parentElement === activityThreadBody) {
      card.style.visibility = 'visible';
      return;
    }
    const pin = anchor.getBoundingClientRect();
    const bounds = stage.getBoundingClientRect();
    const outOfView = pin.right < bounds.left || pin.left > bounds.right || pin.bottom < bounds.top || pin.top > bounds.bottom;
    card.style.visibility = outOfView && !capture ? 'hidden' : 'visible';
    if (outOfView && capture) {
      card.style.left = Math.max(12, (bounds.right - card.offsetWidth) / 2) + 'px';
      card.style.top = Math.max(12, innerHeight - card.offsetHeight - 90) + 'px';
      return;
    }
    const left = pin.right + 10 + card.offsetWidth <= innerWidth - 12
      ? pin.right + 10 : pin.left - card.offsetWidth - 10;
    card.style.left = Math.max(12, left) + 'px';
    card.style.top = Math.max(12, Math.min(pin.top, innerHeight - card.offsetHeight - 12)) + 'px';
  }

  function closeCard(restoreFocus = false) {
    if (restoreFocus) (draftPin ? tool : anchor)?.focus();
    if (draftPin) pins.delete(active.id);
    draftPin?.remove();
    draftPin = null;
    card.hidden = true;
    if (card.parentElement === activityThreadBody) {
      cardParent.append(card);
      activityThreadBody.hidden = true;
      activityForm.hidden = false;
    }
    generation++;
    countdown.hidden = true;
    stopCapture(true);
    setup.hidden = live.hidden = true;
    start.disabled = false;
    recordButton.title = 'Record video';
    recordButton.setAttribute('aria-label', 'Record video');
    requestingCamera = false;
    editing = null;
    showAttachment(null);
    messageStatus();
    input.value = '';
    active = anchor = null;
  }

  function renderMessages() {
    card.classList.toggle('draft', !active.messages.length);
    list.hidden = !active.messages.length;
    input.placeholder = editing ? 'Edit comment…' : active.messages.length ? 'Write a reply…' : 'Write a comment…';
    const action = editing ? 'Save edit' : active.messages.length ? 'Post reply' : 'Post comment';
    send.setAttribute('aria-label', action);
    send.title = action;
    cancelEdit.hidden = !editing;
    imageButton.hidden = recordButton.hidden = Boolean(editing);
    syncComposer();
    renderEntries(active, list, true);
  }

  function renderEntries(thread, target, editable) {
    target.replaceChildren();
    thread.messages.forEach((entry) => {
      const {name, time, text} = entry;
      const row = document.createElement('li');
      const avatar = document.createElement('span');
      const body = document.createElement('div');
      const author = document.createElement('strong');
      const timestamp = document.createElement('time');
      const message = document.createElement('p');
      avatar.className = 'thread-avatar';
      if (name === 'Ezzine') avatar.classList.add('reviewer-photo');
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = name[0];
      author.textContent = name;
      timestamp.textContent = time;
      message.textContent = text;
      body.append(author, timestamp);

      if (entry.media) {
        const asset = document.createElement(entry.media.kind === 'video' ? 'video' : 'img');
        asset.className = 'thread-media';
        asset.alt = 'Attached image';
        if (entry.media.kind === 'video') { asset.controls = true; asset.playsInline = true; }
        body.append(asset);
        mediaOperation('readonly', (store) => store.get(entry.media.id)).then((blob) => {
          if (!blob || !asset.isConnected) return;
          const url = URL.createObjectURL(blob);
          asset.src = url;
          asset.addEventListener('load', positionCard, {once: true});
          if (asset.tagName === 'IMG') asset.addEventListener('load', () => URL.revokeObjectURL(url), {once: true});
          else {
            const observer = new MutationObserver(() => {
              if (!asset.isConnected) { URL.revokeObjectURL(url); observer.disconnect(); }
            });
            observer.observe(editable ? target : activityList, {childList: true, subtree: !editable});
          }
        }).catch(() => { asset.replaceWith('Attachment unavailable'); });
      }
      if (text) body.append(message);
      row.append(avatar, body);
      if ((entry.own || (name === 'Nimi' && time === 'You'))) row.append(commentMenu(entry, thread, editable));
      target.append(row);
    });
  }

  function commentMenu(entry, thread, editable) {
    const menu = document.createElement('details');
    const trigger = document.createElement('summary');
    const actions = document.createElement('div');
    const edit = document.createElement('button');
    const remove = document.createElement('button');
    menu.className = 'thread-actions';
    trigger.textContent = '...';
    trigger.setAttribute('aria-label', 'Comment options');
    edit.type = remove.type = 'button';
    edit.textContent = 'Edit';
    remove.textContent = 'Delete';
    edit.onclick = () => {
      if (!editable) showThread(thread, trigger, false, true);
      stopCapture(true);
      showAttachment(null);
      editing = entry;
      input.value = entry.text;
      renderMessages();
      input.focus();
    };
    remove.onclick = () => {
      if (!window.confirm('Delete this comment?')) return;
      if (!editable) showThread(thread, trigger, false, true);
      active.messages.splice(active.messages.indexOf(entry), 1);
      if (entry.media) mediaOperation('readwrite', (store) => store.delete(entry.media.id)).catch(() => {});
      editing = null;
      input.value = '';
      if (!active.messages.length) {
        threads = threads.filter((thread) => thread !== active);
        pins.get(active.id)?.remove();
        pins.delete(active.id);
        const inSidebar = card.parentElement === activityThreadBody;
        closeCard();
        (inSidebar ? activityInput : tool).focus();
      } else {
        renderMessages();
        positionCard();
        input.focus();
      }
      saveThreads();
    };
    actions.append(edit, remove);
    menu.append(trigger, actions);
    return menu;
  }

  function showThread(thread, pin, pending = false, inSidebar = false) {
    closeCard();
    active = thread;
    anchor = pin;
    if (pending) draftPin = pin;
    if (inSidebar) {
      activityThreadBody.append(card);
      activityForm.hidden = true;
      activityThreadBody.hidden = false;
    }
    renderMessages();
    card.hidden = false;
    positionCard();
    input.focus({preventScroll: true});
  }

  function addPin(thread) {
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'comment-pin';
    pin.textContent = thread.id;
    pin.setAttribute('aria-label', 'Open comment pin ' + thread.id);
    pin.style.left = thread.x + '%';
    pin.style.top = thread.y + '%';
    pin.onclick = () => {
      if (pin === draftPin) input.focus({preventScroll: true});
      else showThread(thread, pin);
    };
    document.getElementById(thread.board).append(pin);
    pins.set(thread.id, pin);
    return pin;
  }

  function beginComment(board, x, y) {
    const thread = {id: nextId++, board: board.id, x, y, messages: []};
    const mode = placing;
    setPlacement(null);
    showThread(thread, addPin(thread), true);
    if (mode === 'image') imageButton.click();
    if (mode === 'video') recordButton.click();
  }

  threads.filter((thread) => thread.board && document.getElementById(thread.board)).forEach(addPin);
  renderActivity();
  activityInput.addEventListener('input', () => { activitySend.disabled = !activityInput.value.trim(); });
  activityInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (!activitySend.disabled) activityInput.form.requestSubmit();
  });
  activityForm.onsubmit = (event) => {
    event.preventDefault();
    const text = activityInput.value.trim();
    if (!text) return;
    threads.push({id: nextId++, messages: [{name: (window.reviewDisplayName || sessionStorage.getItem('reviewer-display-name') || 'Nimi'), time: 'You', own: true, text}]});
    activityInput.value = '';
    activitySend.disabled = true;
    activityFilter = 'all';
    saveThreads(true);
  };
  filters.forEach((button) => { button.onclick = () => { activityFilter = button.dataset.filter; renderActivity(); }; });
  get('.activity-filter-icon').onclick = () => filters.find((button) => button.dataset.filter === activityFilter)?.focus();
  get('.activity-text').onclick = () => activityInput.focus();
  get('.activity-pin').onclick = () => placementTools.text.click();
  function startSidebarMedia(trigger, media) {
    showThread({id: nextId++, messages: []}, trigger, false, true);
    input.value = activityInput.value;
    syncComposer();
    if (media === 'image') fileInput.click();
    else recordButton.click();
  }
  get('.activity-image').onclick = (event) => startSidebarMedia(event.currentTarget, 'image');
  get('.activity-record').onclick = (event) => startSidebarMedia(event.currentTarget, 'video');
  new MutationObserver(() => {
    if (panel.hidden && card.parentElement === activityThreadBody) closeCard();
  }).observe(panel, {attributes: true, attributeFilter: ['hidden']});
  Object.entries(placementTools).forEach(([mode, button]) => {
    button.onclick = () => {
      closeCard();
      setPlacement(placing === mode ? null : mode);
      if (placing) stage.focus({preventScroll: true});
    };
  });
  stage.addEventListener('click', (event) => {
    const board = event.target.closest('.artboard');
    if (!placing || !board) return;
    event.preventDefault();
    event.stopPropagation();
    const rect = board.getBoundingClientRect();
    const percent = (offset, size) => Math.max(0, Math.min(100, offset / size * 100));
    beginComment(board, percent(event.clientX - rect.left, rect.width), percent(event.clientY - rect.top, rect.height));
  }, true);
  stage.addEventListener('keydown', (event) => {
    if (placing && event.target === stage && event.key === 'Enter') {
      event.preventDefault();
      beginComment(activeBoard, 50, 50);
    }
  });
  imageButton.onclick = () => { if (!capture) fileInput.click(); };
  fileInput.onchange = () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { messageStatus('Choose an image file.'); return; }
    messageStatus();
    showAttachment({kind: 'image', label: file.name, blob: file});
  };
  function setSetup(open) {
    setup.hidden = !open;
    recordButton.setAttribute('aria-pressed', String(open || Boolean(capture) || attachment?.kind === 'video'));
    syncComposer();
  }
  recordButton.onclick = () => {
    if (capture || requestingCamera) return;
    messageStatus();
    start.click();
  };
  get('.recording-cancel').onclick = () => {
    if (requestingCamera) { generation++; countdown.hidden = true; requestingCamera = false; start.disabled = false; }
    setSetup(false);
    messageStatus();
    input.focus({preventScroll: true});
  };
  get('.recording-stop').onclick = () => stopCapture();
  pause.onclick = () => {
    if (!capture || capture.recorder.state === 'inactive') return;
    const now = performance.now();
    const paused = capture.recorder.state === 'paused';
    if (paused) { capture.recorder.resume(); capture.started = now; }
    else { capture.elapsed += now - capture.started; capture.recorder.pause(); }
    live.dataset.paused = String(!paused);
    get('.recording-state').textContent = paused ? 'Recording' : 'Paused';
    pause.textContent = paused ? 'Pause' : 'Resume';
  };
  start.onclick = async () => {
    if (requestingCamera) return;
    const session = generation;
    requestingCamera = true;
    start.disabled = true;
    let stream;
    let ended = false;
    try {
      messageStatus('Allow camera and microphone access to record.');
      stream = await navigator.mediaDevices.getUserMedia({video: true, audio: true});
      const videoTrack = stream.getVideoTracks()[0];
      const onShareEnded = () => {
        ended = true;
        if (capture?.stream === stream) stopCapture();
      };
      videoTrack.addEventListener('ended', onShareEnded, {once: true});
      if (session !== generation || editing) { stream.getTracks().forEach((track) => track.stop()); return; }
      if (session !== generation || editing || ended || videoTrack.readyState === 'ended') {
        stream.getTracks().forEach((track) => track.stop());
        if (session === generation) messageStatus('Camera stopped before recording started.');
        return;
      }
      countdown.hidden = false;
      messageStatus();
      for (const number of [3, 2, 1]) {
        countdown.textContent = number;
        await new Promise(resolve => setTimeout(resolve, 1000));
        if (session !== generation || ended) {
          stream.getTracks().forEach(track => track.stop());
          if (session === generation) countdown.hidden = true;
          return;
        }
      }
      countdown.hidden = true;
      const recorder = new MediaRecorder(stream);
      const recording = {stream, recorder, discard: false, elapsed: 0, started: performance.now()};
      const chunks = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.onerror = () => {
        if (capture !== recording) return;
        stopCapture(true);
        setSetup(false);
        messageStatus('Recording stopped unexpectedly. Try again.');
      };
      recorder.onstop = () => {
        if (capture === recording) capture = null;
        if (session !== generation || recording.discard) return;
        live.hidden = true;
        recordButton.title = 'Record video';
        recordButton.setAttribute('aria-label', 'Record video');
        showAttachment(chunks.length ? {kind: 'video', label: 'Video recording', blob: new Blob(chunks, {type: recorder.mimeType})} : null);
        messageStatus(chunks.length ? '' : 'No video was recorded.');
      };
      capture = recording;
      recorder.start();
      setSetup(false);
      live.hidden = false;
      live.dataset.paused = 'false';
      pause.textContent = 'Pause';
      get('.recording-state').textContent = 'Recording';
      clock.textContent = '0:00';
      recording.timer = setInterval(() => {
        const seconds = Math.floor((recording.elapsed + (recorder.state === 'recording' ? performance.now() - recording.started : 0)) / 1000);
        clock.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
      }, 250);
      recordButton.setAttribute('aria-pressed', 'true');
      messageStatus();
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      if (session === generation) {
        capture = null;
        messageStatus('Camera or microphone unavailable. Check your browser permissions.');
      }
    } finally {
      if (session === generation) { requestingCamera = false; start.disabled = false; syncComposer(); }
    }
  };
  cancelEdit.onclick = () => { editing = null; input.value = ''; renderMessages(); input.focus(); };
  card.querySelector('form').onsubmit = async (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!active || send.disabled) return;
    const thread = active;
    let media;
    if (attachment && !editing) {
      media = {id: crypto.randomUUID(), kind: attachment.kind};
      saving = true;
      try { await mediaOperation('readwrite', (store) => store.put(attachment.blob, media.id)); }
      catch { if (active === thread) messageStatus('Couldn’t save the attachment. Try again.'); return; }
      finally { saving = false; syncComposer(); }
    }
    if (active !== thread) return;
    if (editing) { editing.text = text; editing = null; }
    else active.messages.push({name: (window.reviewDisplayName || sessionStorage.getItem('reviewer-display-name') || 'Nimi'), time: 'You', own: true, text, media});
    const newThread = !threads.includes(active);
    if (newThread) {
      threads.push(active);
      draftPin = null;
      activityFilter = 'all';
    }
    saveThreads(newThread);
    if (card.parentElement === activityThreadBody) {
      activityInput.value = '';
      activitySend.disabled = true;
      closeCard();
      activityInput.focus();
      return;
    }
    input.value = '';
    showAttachment(null);
    messageStatus();
    renderMessages();
    positionCard();
    input.focus({preventScroll: true});
  };
  input.addEventListener('input', syncComposer);
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (!send.disabled) input.form.requestSubmit();
  });
  document.addEventListener('click', (event) => {
    if (!card.hidden && !capture && !requestingCamera && !event.target.closest('.comment-card,.comment-pin,.toolbar,.activity') &&
        !card.contains(document.activeElement)) closeCard();
  });
  stage.addEventListener('scroll', positionCard, {passive: true});
  new ResizeObserver(positionCard).observe(stage);
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || (!placing && card.hidden)) return;
    event.stopImmediatePropagation();
    if (placing) { const button = placementTools[placing]; setPlacement(null); button.focus(); }
    else if (capture) stopCapture();
    else if (!setup.hidden) get('.recording-cancel').click();
    else closeCard(true);
  }, true);
})();
