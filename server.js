const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'accidents.json');

// Ліміт 50мб для прийому фото
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(__dirname));

if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

app.get('/api/accidents', (req, res) => {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    res.json(JSON.parse(data));
});

app.post('/api/accidents', (req, res) => {
    const accidents = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    const newAccident = { ...req.body, id: Date.now() };
    accidents.unshift(newAccident);
    fs.writeFileSync(DATA_FILE, JSON.stringify(accidents, null, 2));
    res.json(newAccident);
});

app.delete('/api/accidents', (req, res) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
    res.json({ status: 'ok' });
});

app.listen(PORT, () => {
    console.log(`🚀 Сервер: http://localhost:${PORT}`);
});