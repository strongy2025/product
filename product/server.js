const express = require('express');
const mysql = require('mysql2');
const helmet = require('helmet');
const morgan = require('morgan');
const cors = require('cors');
const app = express();
const bcrypt = require('bcrypt');
const port = 3000;
app.use(express.json());
app.use(helmet());
app.use(morgan('dev'));
app.use(cors());
const jwt = require('jsonwebtoken');

const SECRET_KEY = "mysecretkey123";

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'inventory_db'
});

db.connect(err => {
  if (err) {
    console.log(" Database error:", err);
    return;
  }
  console.log(" MySQL Connected!");
});

app.get('/',(req,res)=>{
  res.send('Inventory API is running')
})


app.get('/pr', (req, res) => {
  db.query('SELECT * FROM categories', (err, results) => {
    if (err) return res.json(err);
    res.json(results);
  });
});



app.post('/pr', (req, res) => {
  db.query('INSERT INTO categories (id,name) values(21,"tigo")', req.body, (err, result) => {
    if (err) return res.json(err);
    res.json({ message: 'Category added', id: result.insertId });
  });
});
 app.put('/pr', (req, res) => {
  db.query('UPDATE categories SET name = "didier" WHERE id = 20', (err, results) => {
    if (err) return res.json(err);
   res.json({ message: 'user updated' });
  });
});


app.delete('/pr', (req, res) => {
  db.query('DELETE FROM categories WHERE id=9', [req.params.id], (err, result) => {
    if (err) return res.json(err);
    if (result.affectedRows === 0)
      return res.json({ message: 'Category not found' });

    res.json({ message: 'Category deleted' });
  });
});



app.get('/de', (req, res) => {
  const sql = `
    SELECT 
      products.*, 
      categories.name AS category,
      suppliers.name AS supplier
    FROM products
    LEFT JOIN categories ON products.category_id = categories.id
    LEFT JOIN suppliers ON products.supplier_id = suppliers.id
  `;

  db.query(sql, (err, results) => {
    if (err) return res.json(err);
    res.json(results);
  });
});





app.post('/de', (req, res) => {
  const sql = 'INSERT INTO products(name, price, category_id, supplier_id, user_id) VALUES ("tel", 100034, 9, (SELECT id FROM suppliers WHERE name = "xi"), 5)';

  db.query(sql, (err, results) => {
    if (err) return res.json(err);
    res.json({ message: 'Product added', id: results.insertId });
  });
});

app.put('/de', (req, res) => {
  db.query(
    'UPDATE products SET name="sumsung" WHERE category_id=1',
    [req.body, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      if (result.affectedRows === 0)
        return res.json({ message: 'Product not found' });

      res.json({ message: 'Product updated' });
    }
  );
});


app.delete('/de', (req, res) => {
  db.query(
    'DELETE FROM products WHERE id=4',
    [req.params.id],
    (err, result) => {
      if (err) return res.json(err);
      if (result.affectedRows === 0)
        return res.json({ message: 'Product not found' });

      res.json({ message: 'Product deleted' });
    }
  );
});

app.get('/suppliers', (req, res) => {
  db.query('SELECT * FROM suppliers', (err, results) => {
    if (err) return res.json(err);
    res.json(results);
  });
});
app.post('/suppliers', (req, res) => {
  db.query('INSERT INTO suppliers (name, phone, email) VALUES ("xet", "0788989880", "bat@gmail.co")', (err, results) => {
    if (err) return res.json(err);
   res.json({ message: 'supplier is inserted' });
  });
});
app.put('/suppliers', (req, res) => {
  db.query('UPDATE suppliers SET name = "xi" WHERE id = 5', (err, results) => {
    if (err) return res.json(err);
   res.json({ message: 'supplier is updated is successfully' });
  });
});
app.delete('/suppliers', (req, res) => {
  db.query('DELETE FROM suppliers WHERE id = 4', (err, results) => {
    if (err) return res.json(err);
   res.json({ message: 'delete succeefully' });
  });
});


app.put('/users', (req, res) => {
  db.query('UPDATE users SET username = "didier" WHERE id = 15', (err, results) => {
    if (err) return res.json(err);
   res.json({ message: 'user updated' });
  });
});
app.delete('/users', (req, res) => {
  db.query('DELETE FROM users WHERE id = 5', (err, results) => {
    if (err) return res.json(err);
   res.json({ message: 'delete succeefully' });
  });
});

// Restored endpoints (previously deleted)
app.get('/users', (req, res) => {
  db.query('SELECT * FROM users', (err, results) => {
    if (err) return res.json(err);
    res.json(results);
  });
});

app.post('/users', async (req, res, next) => {
  try {
    const { username, email, password } = req.body || {};

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields required' });
    }

    // Check if email already exists
    db.query('SELECT id FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length > 0) return res.status(400).json({ error: 'Email already exists' });

      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        'INSERT INTO users (username, email, password) VALUES (?,?,?)',
        [username, email, hashedPassword],
        (err, result) => {
          if (err) return res.status(500).json({ error: err.message });
          res.status(201).json({ message: 'User inserted', id: result.insertId });
        }
      );
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});






app.post('/register', async (req, res, next) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields required' });
  }

  
  try {
    // Check for existing email
    db.query('SELECT id FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length > 0) return res.status(400).json({ error: 'Email already exists' });

      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        'INSERT INTO users (username, email, password) VALUES (?,?,?)',
        [username, email, hashedPassword],
        err => {
          if (err) return res.status(500).json({ error: err.message });
          res.status(201).json({ message: 'User registered successfully' });
        }
      );
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const dbp = db.promise();
    const [rows] = await dbp.query('SELECT id, username, email, password FROM users WHERE email = ?', [email]);

    if (rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '1h' });
    return res.json({ message: 'Login successful', token, user: { id: user.id, email: user.email, username: user.username } });
  } catch (err) {
    return next(err);
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

