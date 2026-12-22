'use strict';
/* Sahaaya UI wiring. All decision logic lives in logic.js (tested in Node). */
(function () {
  const L = window.SahaayaLogic;
  const MEDS_KEY = 'sahaaya.medications.v1';
  const ALERTS_KEY = 'sahaaya.alerts.v1';

  const $ = (id) => document.getElementById(id);
  const chatLog = $('chat-log');
  const chatForm = $('chat-form');
  const chatInput = $('chat-input');
  const micBtn = $('mic-btn');
  const voiceStatus = $('voice-status');
  const speakReplies = $('speak-replies');
  const medList = $('med-list');
  const activity = []; // this session only: {time, text}

  /* ---------- storage helpers (fail soft if localStorage is unavailable) ---------- */
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode etc. */ }
  }

  let medications = load(MEDS_KEY, [
    { id: 'seed-1', name: 'Vitamin D', dose: '1 tablet', time: '09:00', taken: false },
    { id: 'seed-2', name: 'Blood pressure tablet', dose: '1 tablet', time: '21:00', taken: false },
  ]);
  let alerts = load(ALERTS_KEY, []);

  /* ---------- chat ---------- */
  function addMessage(who, text) {
    const div = document.createElement('div');
    div.className = `msg ${who === 'You' ? 'msg-user' : 'msg-assistant'}`;
    const label = document.createElement('span');
    label.className = 'who';
    label.textContent = who;
    const p = document.createElement('p');
    p.textContent = text;
    div.append(label, p);
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function speak(text) {
    if (!speakReplies.checked || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }

  function logActivity(text) {
    activity.unshift({ time: new Date(), text });
    renderActivity();
  }

  function handleUserMessage(text) {
    const message = String(text || '').trim();
    if (!message) return;
    addMessage('You', message);
    const { reply } = L.getIntentReply(message);
    addMessage('Sahaaya (local demo)', reply);
    speak(reply);
    logActivity(`Chat: “${message.slice(0, 60)}${message.length > 60 ? '…' : ''}”`);
  }

  chatForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handleUserMessage(chatInput.value);
    chatInput.value = '';
    chatInput.focus();
  });

  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => handleUserMessage(chip.dataset.say));
  });

  /* ---------- voice input (Web Speech API, with text fallback) ---------- */
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    micBtn.disabled = true;
    micBtn.title = 'Voice input is not supported in this browser — please type instead.';
    voiceStatus.textContent = 'Voice input is not supported in this browser, so please type your message. Replies can still be read aloud if text-to-speech is available.';
  } else {
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    let listening = false;

    recognition.addEventListener('result', (event) => {
      const transcript = event.results[0][0].transcript;
      chatInput.value = transcript;
      handleUserMessage(transcript);
      chatInput.value = '';
    });
    recognition.addEventListener('end', () => {
      listening = false;
      micBtn.setAttribute('aria-pressed', 'false');
      micBtn.textContent = '🎙️ Speak';
      voiceStatus.textContent = '';
    });
    recognition.addEventListener('error', (event) => {
      voiceStatus.textContent = `Voice input stopped (${event.error}). You can type your message instead.`;
    });

    micBtn.addEventListener('click', () => {
      if (listening) {
        recognition.stop();
        return;
      }
      try {
        recognition.start();
        listening = true;
        micBtn.setAttribute('aria-pressed', 'true');
        micBtn.textContent = '⏹️ Listening… tap to stop';
        voiceStatus.textContent = 'Listening… speak now.';
      } catch {
        voiceStatus.textContent = 'Could not start voice input. Please type your message.';
      }
    });
  }

  /* ---------- medications ---------- */
  function renderMedications() {
    const sorted = L.sortMedications(medications);
    medList.innerHTML = '';
    $('med-empty').style.display = sorted.length ? 'none' : '';

    for (const med of sorted) {
      const status = L.medicationStatus(med);
      const li = document.createElement('li');

      const info = document.createElement('div');
      info.className = 'med-info';
      const name = document.createElement('strong');
      name.textContent = med.name;
      const meta = document.createElement('span');
      meta.className = 'med-meta';
      meta.textContent = `${L.formatTime(med.time)}${med.dose ? ` · ${med.dose}` : ''}`;
      info.append(name, meta);

      const pill = document.createElement('span');
      pill.className = `pill pill-${status}`;
      pill.textContent = status;

      const actions = document.createElement('div');
      actions.className = 'med-actions';
      const takenBtn = document.createElement('button');
      takenBtn.type = 'button';
      takenBtn.className = 'btn';
      takenBtn.textContent = med.taken ? '↩️ Undo' : '✅ Taken';
      takenBtn.setAttribute('aria-label', `${med.taken ? 'Mark not taken' : 'Mark taken'}: ${med.name}`);
      takenBtn.addEventListener('click', () => {
        med.taken = !med.taken;
        save(MEDS_KEY, medications);
        logActivity(`${med.name} marked ${med.taken ? 'taken' : 'not taken'}.`);
        renderMedications();
        renderDashboard();
      });
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn';
      deleteBtn.textContent = '🗑️';
      deleteBtn.setAttribute('aria-label', `Delete reminder: ${med.name}`);
      deleteBtn.addEventListener('click', () => {
        medications = medications.filter((m) => m.id !== med.id);
        save(MEDS_KEY, medications);
        renderMedications();
        renderDashboard();
      });
      actions.append(takenBtn, deleteBtn);
      li.append(info, pill, actions);
      medList.appendChild(li);
    }
  }

  $('med-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const med = {
      id: `med-${Date.now()}`,
      name: $('med-name').value.trim(),
      dose: $('med-dose').value.trim(),
      time: $('med-time').value,
      taken: false,
    };
    const { valid, errors } = L.validateMedication(med);
    $('med-error').textContent = valid ? '' : errors.join(' ');
    if (!valid) return;
    medications.push(med);
    save(MEDS_KEY, medications);
    event.target.reset();
    logActivity(`Reminder added: ${med.name} at ${L.formatTime(med.time)}.`);
    renderMedications();
    renderDashboard();
  });

  /* ---------- SOS (simulated) ---------- */
  function renderAlerts() {
    const list = $('alert-log');
    list.innerHTML = '';
    $('alert-empty').style.display = alerts.length ? 'none' : '';
    for (const alert of alerts) {
      const li = document.createElement('li');
      li.textContent = `${new Date(alert.at).toLocaleString()} — ${alert.message}`;
      list.appendChild(li);
    }
  }

  $('sos-btn').addEventListener('click', () => {
    const entry = {
      at: new Date().toISOString(),
      message: 'Simulated SOS pressed (demo only — nobody was contacted).',
    };
    alerts.unshift(entry);
    save(ALERTS_KEY, alerts);
    renderAlerts();
    logActivity('Simulated SOS alert logged.');
    renderDashboard();
    addMessage('Sahaaya (local demo)',
      'I have logged a simulated SOS alert on this page. This demo cannot contact anyone — ' +
      'in a real emergency, please call your local emergency number or a family member.');
  });

  /* ---------- caregiver dashboard ---------- */
  function renderActivity() {
    const list = $('activity-log');
    list.innerHTML = '';
    $('activity-empty').style.display = activity.length ? 'none' : '';
    for (const item of activity.slice(0, 8)) {
      const li = document.createElement('li');
      li.textContent = `${item.time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} — ${item.text}`;
      list.appendChild(li);
    }
  }

  function renderDashboard() {
    const adherence = L.calculateAdherence(medications);
    $('stat-adherence').textContent = `${adherence.percent}%`;
    $('stat-taken').textContent = `${adherence.taken}/${adherence.total}`;
    const next = L.nextMedication(medications);
    $('stat-next').textContent = next ? `${next.name} · ${L.formatTime(next.time)}` : 'None left today';
    $('stat-alerts').textContent = String(alerts.length);
    $('adherence-bar').style.width = `${adherence.percent}%`;
  }

  /* ---------- init ---------- */
  addMessage('Sahaaya (local demo)',
    "Hello! I'm Sahaaya. Ask me about your medicines, the time, or tell me how you're feeling. " +
    'You can type, or tap Speak if your browser supports voice input.');
  renderMedications();
  renderAlerts();
  renderActivity();
  renderDashboard();
})();
