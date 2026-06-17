const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(express.json());
app.use(cors());

// static frontend
app.use(express.static(path.join(__dirname, "public")));

// DB connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "prerita",
    database: "food_rescue"
});

db.connect(err => {
    if (err) console.log("DB Error:", err);
    else console.log("MySQL Connected");
});

// HOME
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ADD FOOD
app.post("/add-food", (req, res) => {

    const { food_name, quantity, location, expiry_time, donor_id } = req.body;

    db.query(
        "INSERT INTO food_donations(food_name,quantity,location,expiry_time,donor_id) VALUES (?,?,?,?,?)",
        [food_name, quantity, location, expiry_time, donor_id],
        (err) => {
            if (err) return res.json({ message: "Error" });
            res.json({ message: "Food Added Successfully" });
        }
    );
});

// GET FOOD
app.get("/food", (req, res) => {
    db.query("SELECT * FROM food_donations ORDER BY id DESC", (err, data) => {
        res.json(data);
    });
});

// SIGNUP
app.post("/signup", (req, res) => {
    const { name, email, password, role } = req.body;

    db.query(
        "INSERT INTO users(name,email,password,role) VALUES (?,?,?,?)",
        [name, email, password, role],
        () => res.json({ message: "Signup Successful" })
    );
});

// LOGIN
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE email=? AND password=?",
        [email, password],
        (err, result) => {
            if (result.length > 0)
                res.json({ message: "Login Successful", user: result[0] });
            else
                res.json({ message: "Invalid Credentials" });
        }
    );
});

// POINTS
app.post("/add-points", (req, res) => {
    const { user_id, points } = req.body;

    db.query(
        "INSERT INTO rewards(user_id,points) VALUES (?,?)",
        [user_id, points],
        () => res.json({ message: "Points Added" })
    );
});

app.get("/points/:id", (req, res) => {
    db.query(
        "SELECT SUM(points) as total FROM rewards WHERE user_id=?",
        [req.params.id],
        (err, result) => {
            res.json(result[0]);
        }
    );
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});