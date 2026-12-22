require('dotenv').config(); 

const REQUIRED_ENV = ['DB_URL', 'JWT_SECRET'];
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  process.exit(1);
}


const PORT = process.env.PORT || 5000;
const connectDB = require('./config/db');

app.use(cors());          // פתרון בעיית ה-CORS לקליינט
app.use(morgan('dev'));   // הדפסת נתוני הבקשות בטרמינל במצב פיתוח
app.use(express.json());

const dbboks=require('./arrays/books')
// ייבוא וחיבור קובץ הניתוב של המשתמשים
const usersRouter = require('./routes/usersRoute');
app.use('/users', usersRouter);
 const booksRouter = require('./routes/booksRoute');
 app.use ('/books',booksRouter)
 const middleware = require('./middlewars/middleware1');

 app.use(middleware.blockDay(7));
app.use(express.json());          
app.use(express.static('public'));

app.use((err, req, res, next) => {
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.code === 11000) return res.status(409).json({ message: 'Duplicate value', fields: err.keyValue });
  if (err.name === 'ValidationError') {
    return res.status(400).json({ errors: Object.values(err.errors).map((e) => e.message) });
  }
  if (err.name === 'MulterError' || err.message?.startsWith('Only image')) {
    return res.status(400).json({ message: err.message });
  }
  res.status(err.status || 500).json({ error: err.message || 'Server error', type: 'server error' });
});




connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
const express = require('express');
const app = express();
app.use(express.json());
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

app.use(middleware.pageNotFound);