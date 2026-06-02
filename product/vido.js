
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
  db.query('INSERT INTO categories (id,name) values(10,"xigo")', req.body, (err, result) => {
    if (err) return res.json(err);
    res.json({ message: 'Category added', id: result.insertId });
  });
});
app.put('/pr', (req, res) => {
  db.query(
    'UPDATE categories SET name="ego" WHERE id=9',
    [req.body, req.params.id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      if (result.affectedRows === 0)
        return res.json({ message: 'Product not found' });

      res.json({ message: 'category updated' });
    }
  );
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
const sql = 'INSERT INTO products(name,price,category_id,suppliers_id,user_id) VALUES("phone","1036","4",(select id from suppliers where name="Smart Device Co"))';
db.query(
  sql,(err,results)=>{
    if(err) res.json(err);
    res.json({message:'Product added',id:results.insertId});
  }
)
} )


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
  db.query('INSERT INTO suppliers (name, phone, email)VALUES ("xet", "0788989880", "bat@gmail.co")', (err, results) => {
    if (err) return res.json(err);
   res.json({ message: 'Product updated' });
  });
});
app.put('/suppliers', (req, res) => {
  db.query('UPDATE suppliers SET name = "xi"wHERE id = 5', (err, results) => {
    if (err) return res.json(err);
   res.json({ message: 'update is successfully' });
  });
});
app.delete('/suppliers', (req, res) => {
  db.query('DELETE FROM suppliers WHERE id = 4', (err, results) => {
    if (err) return res.json(err);
   res.json({ message: 'delete succeefully' });
  });
});
app.get('/users', (req, res) => {
  db.query('SELECT * FROM users', (err, results) => {
    if (err) return res.json(err);
    res.json(results);
  });
});
app.post('/users', (req, res) => {
  db.query('INSERT INTO users (password,product_id,name)VALUES ("1111",(select id from products where name = "T-Shirt"),"buty")', (err, results) => {
    if (err) return res.json(err);
   res.json({ message: 'insert successfully' });
  });
});
app.put('/users', (req, res) => {
  db.query('UPDATE users SET name = "str"wHERE id = 6', (err, results) => {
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

app.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json(err);

    if (results.length > 0) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    db.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword],
      (err, result) => {
        if (err) return res.status(500).json(err);

        res.status(201).json({ message: "User registered successfully" });
      }
    );
  });
});





app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
