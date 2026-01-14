const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET_KEY = 'your_super_secret_key';

app.set('view engine', 'ejs')

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    const theme = req.cookies.theme || 'light';
    res.render('index', { theme})
})

app.post('/set-theme', (req, res) => {
    const selectedTheme = req.body.theme;
    res.cookie('theme', selectedTheme, { maxAge: 900000, httpOnly: true });
    res.redirect('/');
})

const authenticateToken = (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).send('Доступ заборонено. Увійдіть в систему');
    }
    try {
        const verified = jwt.verify(token, SECRET_KEY);
        req.user = verified;
        next();
    } catch(err) {
        res.status(403).send('Невірний токен');
    }
}

app.post('/login', (req, res) => {
    const user = { id: 1, name: 'admin' };
    const token = jwt.sign(user, SECRET_KEY, { expiresIn: '1h' });
    res.cookie('token', token, { httpOnly: true });

    res.redirect('/dashboard');
})

    app.get('/dashboard', authenticateToken, (req, res) => {
        const theme = req.cookies.theme || 'light';
        res.render('dashboard', { user: req.user, theme });
    });

    app.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.redirect('/');
});

app.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
})