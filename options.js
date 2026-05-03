const DEFAULTS = { birthDate: '1995-01-01', expectedAge: 80 };

const birthInput = document.getElementById('birthDate');
const ageInput = document.getElementById('expectedAge');
const saveBtn = document.getElementById('saveBtn');
const status = document.getElementById('status');

function isoToDDMMYYYY(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function ddmmyyyyToIso(input) {
  const trimmed = (input || '').trim();
  let d, m, y;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    [d, m, y] = trimmed.split('/');
  } else if (/^\d{8}$/.test(trimmed)) {
    d = trimmed.slice(0, 2);
    m = trimmed.slice(2, 4);
    y = trimmed.slice(4, 8);
  } else {
    return null;
  }
  const day = +d, month = +m, year = +y;
  if (year < 1900 || year > 2100) return null;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 31) return null;
  const dt = new Date(year, month - 1, day);
  if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) return null;
  return `${y}-${m}-${d}`;
}

let statusTimer;
function showStatus(text, ok = true) {
  status.textContent = text;
  status.classList.toggle('error', !ok);
  status.classList.add('visible');
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => status.classList.remove('visible'), 2500);
}

birthInput.addEventListener('input', (e) => {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 8);
  let formatted = digits;
  if (digits.length > 4) {
    formatted = digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4);
  } else if (digits.length > 2) {
    formatted = digits.slice(0, 2) + '/' + digits.slice(2);
  }
  e.target.value = formatted;
});

function load() {
  if (chrome?.storage?.local) {
    chrome.storage.local.get(['birthDate', 'expectedAge'], (data) => {
      birthInput.value = isoToDDMMYYYY(data.birthDate || DEFAULTS.birthDate);
      ageInput.value = data.expectedAge || DEFAULTS.expectedAge;
    });
  } else {
    birthInput.value = isoToDDMMYYYY(DEFAULTS.birthDate);
    ageInput.value = DEFAULTS.expectedAge;
  }
}

function save() {
  const iso = ddmmyyyyToIso(birthInput.value);
  if (!iso) {
    showStatus('Invalid date — use dd/mm/yyyy', false);
    return;
  }
  const expectedAge = Math.max(1, Math.min(150, Number(ageInput.value) || DEFAULTS.expectedAge));
  ageInput.value = expectedAge;

  if (!chrome?.storage?.local) {
    showStatus('chrome.storage unavailable', false);
    return;
  }

  chrome.storage.local.set({ birthDate: iso, expectedAge }, () => {
    if (chrome.runtime.lastError) {
      showStatus('Error: ' + chrome.runtime.lastError.message, false);
      return;
    }
    if (chrome?.tabs?.getCurrent && chrome?.tabs?.remove) {
      chrome.tabs.getCurrent((tab) => {
        if (tab) chrome.tabs.remove(tab.id);
        else window.close();
      });
    } else {
      window.close();
    }
  });
}

saveBtn.addEventListener('click', save);
load();
