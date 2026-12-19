const express = require('express');
const mysql = require('mysql2');
const cors = require("cors");

const app = express();
app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); // برای فرم‌های HTML
app.use(cors());

const con = mysql.createConnection({
  // host: 'localhost',
  host: 'localhost',
  user: 'reza',
  password: '123',
  database: 'mydb'
});

con.connect((err) => {
  if (err) {
    console.log('connection error', err);
    return;
  }
  console.log('connect successfully');
});

app.get("/persons", (req, res) => {

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    const offset = (page - 1) * limit;

    con.query(
        "SELECT COUNT(*) AS total FROM persons",
        (err, countResult) => {

            if (err) {
                return res.status(500).json({
                    error: "Database Error"
                });
            }

            const total = countResult[0].total;

            const sql = `
                SELECT *
                FROM persons
                ORDER BY id
                LIMIT ?
                OFFSET ?
            `;

            con.query(sql, [limit, offset], (err, rows) => {

                if (err) {
                    return res.status(500).json({
                        error: "Database Error"
                    });
                }

                res.json({
                    data: rows,
                    page: page,
                    limit: limit,
                    total: total,
                    totalPages: Math.ceil(total / limit)
                });

            });

        });

});

app.get('', (req, res) => {
  res.redirect('/persons');
});

app.post('/persons/add', (req, res) => { 
  const { name, family, jub, hire_date } = req.body;
  const sql = 'INSERT INTO persons (name, family, jub, hire_date) VALUES (?, ?, ?, ?)';
  con.query(sql, [name, family, jub, hire_date], (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'cannot add' });
    }
    res.status(201).json({ 
      message: 'Person added successfully', 
      id: result.insertId 
    });
  });
});

app.get("/persons/:id", (req, res) => {

  const id = req.params.id;

  const sql = "SELECT * FROM persons WHERE id = ?";

  con.query(sql, [id], (err, rows) => {

    if (err) {
      return res.status(500).json({ error: "Database Error" });
    }

    if (rows.length === 0) {
      return res.status(404).json({ error: "Person not found" });
    }

    res.json(rows[0]);

  });

});


app.put("/persons/:id", (req, res) => {

  const id = req.params.id;

  const { name, family, jub, hire_date } = req.body;

  const sql = `
    UPDATE persons
    SET
      name = ?,
      family = ?,
      jub = ?,
      hire_date = ?
    WHERE id = ?
  `;

  con.query(
    sql,
    [name, family, jub, hire_date, id],
    (err, result) => {

      if (err) {
        console.log(err);
        return res.status(500).json({
          error: "Database Error"
        });
      }
      res.json({ message: 'Person updated successfully' });

    }
  );

});


app.delete("/persons/:id", (req, res) => {

  const id = req.params.id;

  const sql = "DELETE FROM persons WHERE id=?";

  con.query(sql, [id], (err, result) => {

    if (err) {
      return res.status(500).json({ error: "Database Error" });
    }

    res.json({
      message: "Deleted Successfully"
    });

  });

});


app.listen(5000, () => {
  console.log('Server started on port 5000');
});