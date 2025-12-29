import express from "express";
import mysql from "mysql2";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const app = express();
app.use(cors());
app.use(express.json());

// DB connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "reactnode"
});

db.connect((err) => {
  if (err) console.log(err);
  else console.log("DB connected successfully ✅");
});

// 🔐 SIGNUP
app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
    [name, email, hashedPassword],
    (err, result) => {
      if (err)
        return res.status(400).json({ msg: "User already exists" });

      const token = jwt.sign(
        { id: result.insertId, name },
        "secret_key",
        { expiresIn: "1d" }
      );

      res.json({
        msg: "Signup successful",
        token,
        name
      });
    }
  );
});

// 🔐 LOGIN
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, result) => {
      if (result.length === 0)
        return res.status(401).json({ msg: "User not found" });

      const user = result[0];
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch)
        return res.status(401).json({ msg: "Wrong password" });

      const token = jwt.sign(
        { id: user.id, name: user.name },
        "secret_key",
        { expiresIn: "1d" }
      );

      res.json({
        msg: "Login successful",
        token,
        name: user.name
      });
    }
  );
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
