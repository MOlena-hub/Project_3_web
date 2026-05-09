const form = document.getElementById('accidentForm');
const listContainer = document.getElementById('accidentList');
const photoInput = document.getElementById('photo');
const fileNameDisplay = document.getElementById('fileName');

// Масив ID полів, які треба зберігати
const fieldsToSave = ['date', 'time', 'type', 'address', 'description', 'victims'];

window.onload = () => {
    // Встановлюємо ліміт дати
    document.getElementById('date').max = new Date().toISOString().split("T")[0];

    // Відновлюємо дані з localStorage
    fieldsToSave.forEach(id => {
        const savedValue = localStorage.getItem(id);
        if (savedValue) document.getElementById(id).value = savedValue;
    });

    fetchAccidents();
};

// Зберігаємо дані при кожному введенні (щоб не злітали при оновленні)
form.addEventListener('input', (e) => {
    if (fieldsToSave.includes(e.target.id)) {
        localStorage.setItem(e.target.id, e.target.value);
    }
});

photoInput.addEventListener('change', () => {
    fileNameDisplay.textContent = photoInput.files[0] ? photoInput.files[0].name : "Файл не обрано";
});

async function fetchAccidents() {
    const response = await fetch('/api/accidents');
    const data = await response.json();
    renderList(data);
}

function renderList(accidents) {
    if (accidents.length === 0) {
        listContainer.innerHTML = '<p style="text-align:center; color:#94a3b8; padding:20px;">Реєстр порожній</p>';
        return;
    }

    listContainer.innerHTML = accidents.map(acc => {
        const isDangerous = parseInt(acc.victims) > 0;
        return `
        <div class="accident-item ${isDangerous ? 'has-victims' : ''}">
            <div class="accident-info">
                <div style="font-size: 0.7rem; color: #94a3b8;">📅 ${acc.date} | 🕒 ${acc.time}</div>
                <div style="font-weight: 700; margin: 3px 0; font-size: 0.95rem;">
                    ${isDangerous ? '⚠️ ' : ''}📍 ${acc.address}
                </div>
                <div style="margin-bottom: 5px;"><span class="type-badge" style="background:#e0e7ff; color:#4f46e5; padding:1px 6px; border-radius:4px; font-size:0.7rem;">${acc.type}</span></div>
                <p style="margin: 0; font-size: 0.85rem; color: #475569;">${acc.description}</p>
                <div style="font-size: 0.8rem; margin-top: 5px; font-weight: 700; color: ${isDangerous ? '#ef4444' : '#64748b'}">
                    Постраждалі: ${acc.victims}
                </div>
            </div>
            ${acc.photo ? `<div class="accident-photo"><img src="${acc.photo}"></div>` : ''}
        </div>
    `}).join('');
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    let photoBase64 = '';
    if (photoInput.files[0]) {
        photoBase64 = await new Promise(resolve => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(photoInput.files[0]);
        });
    }

    const data = {
        date: document.getElementById('date').value,
        time: document.getElementById('time').value,
        type: document.getElementById('type').value,
        address: document.getElementById('address').value,
        description: document.getElementById('description').value,
        victims: document.getElementById('victims').value,
        photo: photoBase64
    };

    await fetch('/api/accidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    // Очищуємо форму та localStorage після успіху
    form.reset();
    fieldsToSave.forEach(id => localStorage.removeItem(id));
    fileNameDisplay.textContent = "Файл не обрано";
    fetchAccidents();
});

document.getElementById('clearRegistry').addEventListener('click', async () => {
    if (confirm('Очистити реєстр?')) {
        await fetch('/api/accidents', { method: 'DELETE' });
        fetchAccidents();
    }
});