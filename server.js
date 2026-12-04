const express = require("express");
const path = require("path");
const db = require("./db");

const app = express();

app.use(express.json());

app.use((req, res, next) => {
    console.log(req.method, req.url);
    console.log(req.body);
    next();
});

app.use(express.static(
    path.join(__dirname, "public")
));

// ------------------------
// EVIDENCE ENDPOINTS
// ------------------------

//Create

app.post("/api/evidence", async (req, res) => {
    const { type, OID, CID, sub_date } = req.body;

    try {
        const result = await db.execute(
            `INSERT INTO evidence (type, OID, CID, sub_date)
             SELECT ?, o.OID, ?, ?
             FROM officers o
             JOIN positions p ON p.title = o.title
             WHERE o.OID = ?
               AND p.submit_priv = TRUE
               AND ? >= DATE_ADD(o.date_hired, INTERVAL p.months_to_increase MONTH)`,
            [type, CID, sub_date, OID, sub_date]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                error: "This officer does not have submission privileges on that date."
            });
        }

        res.status(201).json({
            message: "Evidence submitted",
            EID: result.insertId
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

/* Create before privelage restrictions
app.post("/api/evidence", async (req, res) => {
    const { type, OID, CID, sub_date } = req.body;

    try {
        const result = await db.execute(
            `INSERT INTO evidence
            (type, OID, CID, sub_date)
            VALUES (?, ?, ?, ?)`,
            [type, OID, CID, sub_date]
        );

        res.status(201).json({
            message: "Evidence submitted",
            EID: result.insertId
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});
*/

// Read

app.get("/api/evidence", async (req, res) => {
    try {
        const rows = await db.execute(
            "SELECT * FROM evidence"
        );

        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//Update

app.put("/api/evidence/:id", async (req, res) => {
    const id = req.params.id;
    const { type, OID, CID, sub_date } = req.body;

    try {
        const result = await db.execute(
            `UPDATE evidence e
             JOIN officers o ON o.OID = ?
             JOIN positions p ON p.title = o.title
             SET e.type = ?, e.OID = o.OID, e.CID = ?, e.sub_date = ?
             WHERE e.EID = ?
               AND p.submit_priv = TRUE
               AND ? >= DATE_ADD(o.date_hired, INTERVAL p.months_to_increase MONTH)`,
            [OID, type, CID, sub_date, id, sub_date]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                error: "Evidence not found, or this officer does not have submission privileges on that date."
            });
        }

        res.json({
            message: "Update processed",
            affectedRows: result.affectedRows
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

/*Update before privelage restriction
app.put("/api/evidence/:id", async (req, res) => {
    const id = req.params.id;
    const { type, OID, CID, sub_date } = req.body;

    try {
        const result = await db.execute(
            `UPDATE evidence
             SET type = ?, OID = ?,
                 CID = ?, sub_date = ?
             WHERE EID = ?`,
            [type, OID, CID, sub_date, id]
        );

        res.json({
            message: "Update processed",
            affectedRows: result.affectedRows
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});
*/

// Delete
app.delete("/api/evidence/:id", async (req, res) => {
    const id = req.params.id;

    try {
        const result = await db.execute(
            "DELETE FROM evidence WHERE EID = ?",
            [id]
        );

        res.json({
            message: "Delete processed",
            affectedRows: result.affectedRows
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ------------------------
// CHECKOUT ENDPOINTS
// ------------------------
// Create

app.post("/api/checkouts", async (req, res) => {
    const { EID, OID, date_out, date_in } = req.body;

    try {
        const result = await db.execute(
            `INSERT INTO checkouts (EID, OID, date_out, date_in)
             SELECT ?, o.OID, ?, ?
             FROM officers o
             JOIN positions p ON p.title = o.title
             WHERE o.OID = ?
               AND p.checkout_priv = TRUE
               AND ? >= DATE_ADD(o.date_hired, INTERVAL p.months_to_increase MONTH)`,
            [EID, date_out, date_in || null, OID, date_out]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                error: "This officer does not have checkout privileges on that date."
            });
        }

        res.status(201).json({
            message: "Checkout submitted",
            CO_NUM: result.insertId
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

/*Create before adding privelege restriction
app.post("/api/checkouts", async (req, res) => {
    const { EID, OID, date_out, date_in } = req.body;

    try {
        const result = await db.execute(
            `INSERT INTO checkouts
            (EID, OID, date_out, date_in)
            VALUES (?, ?, ?, ?)`,
            [EID, OID, date_out, date_in || null]
        );

        res.status(201).json({
            message: "Checkout submitted",
            CO_NUM: result.insertId
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});
*/

// Read
app.get("/api/checkouts", async (req, res) => {
    try {
        const rows = await db.execute(
            "SELECT * FROM checkouts"
        );

        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//Update 

app.put("/api/checkouts/:id", async (req, res) => {
    const id = req.params.id;
    const { EID, OID, date_out, date_in } = req.body;

    try {
        const result = await db.execute(
            `UPDATE checkouts c
             JOIN officers o ON o.OID = ?
             JOIN positions p ON p.title = o.title
             SET c.EID = ?, c.OID = o.OID, c.date_out = ?, c.date_in = ?
             WHERE c.CO_NUM = ?
               AND p.checkout_priv = TRUE
               AND ? >= DATE_ADD(o.date_hired, INTERVAL p.months_to_increase MONTH)`,
            [OID, EID, date_out, date_in || null, id, date_out]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                error: "Checkout not found, or this officer does not have checkout privileges on that date."
            });
        }

        res.json({ message: "Checkout updated" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

/*Update before having privelege restriction
app.put("/api/checkouts/:id", async (req, res) => {
    const id = req.params.id;
    const { EID, OID, date_out, date_in } = req.body;

    try {
        const result = await db.execute(
            `UPDATE checkouts
             SET EID = ?, OID = ?,
                 date_out = ?, date_in = ?
             WHERE CO_NUM = ?`,
            [EID, OID, date_out, date_in || null, id]
        );

        res.json({
            message: "Update processed",
            affectedRows: result.affectedRows
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});
*/


// Delete
app.delete("/api/checkouts/:id", async (req, res) => {
    const id = req.params.id;

    try {
        const result = await db.execute(
            "DELETE FROM checkouts WHERE CO_NUM = ?",
            [id]
        );

        res.json({
            message: "Delete processed",
            affectedRows: result.affectedRows
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});


// ------------------------
// OFFICERS ENDPOINTS
// ------------------------
// Create
app.post("/api/officers", async (req, res) => {
    const { name, title, date_hired } = req.body;

    try {
        const result = await db.execute(
            `INSERT INTO officers
            (name, title, date_hired)
            VALUES (?, ?, ?)`,
            [name, title, date_hired]
        );

        res.status(201).json({
            message: "Officer submitted",
            OID: result.insertId
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Read
app.get("/api/officers", async (req, res) => {
    try {
        const rows = await db.execute(
            "SELECT * FROM officers"
        );

        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update
app.put("/api/officers/:id", async (req, res) => {
    const id = req.params.id;
    const { name, title, date_hired } = req.body;

    try {
        const result = await db.execute(
            `UPDATE officers
             SET name = ?, title = ?,
                 date_hired = ?
             WHERE OID = ?`,
            [name, title, date_hired, id]
        );

        res.json({
            message: "Update processed",
            affectedRows: result.affectedRows
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Delete
app.delete("/api/officers/:id", async (req, res) => {
    const id = req.params.id;

    try {
        const result = await db.execute(
            "DELETE FROM officers WHERE OID = ?",
            [id]
        );

        res.json({
            message: "Delete processed",
            affectedRows: result.affectedRows
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ------------------------
// CASES ENDPOINTS
// ------------------------
// Create
app.post("/api/cases", async (req, res) => {
    const { status, opening_oid, working_oid, date_open, date_close } = req.body;

    try {
        const result = await db.execute(
            `INSERT INTO cases
            (status, opening_oid, working_oid, date_open, date_close)
            VALUES (?, ?, ?, ?, ?)`,
            [
                status, 
                opening_oid, 
                working_oid || null, 
                date_open, 
                date_close || null
            ]

        );

        res.status(201).json({
            message: "Case submitted",
            CID: result.insertId
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Read
app.get("/api/cases", async (req, res) => {
    try {
        const rows = await db.execute(
            "SELECT * FROM cases"
        );

        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update
app.put("/api/cases/:id", async (req, res) => {
    const id = req.params.id;
    const { status, opening_oid, working_oid, date_open, date_close } = req.body;

    try {
        const result = await db.execute(
            `UPDATE cases
             SET status = ?, opening_oid = ?,
                 working_oid = ?, date_open = ?, date_close = ?
             WHERE CID = ?`,
            [
                status, 
                opening_oid, 
                working_oid || null, 
                date_open, 
                date_close || null, 
                id
            ]
        );

        res.json({
            message: "Update processed",
            affectedRows: result.affectedRows
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Delete
app.delete("/api/cases/:id", async (req, res) => {
    const id = req.params.id;

    try {
        const result = await db.execute(
            "DELETE FROM cases WHERE CID = ?",
            [id]
        );

        res.json({
            message: "Delete processed",
            affectedRows: result.affectedRows
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ------------------------
// POSITIONS ENDPOINTS
// ------------------------
// Create
app.post("/api/positions", async (req, res) => {
    const { title, checkout_priv, submit_priv, months_to_increase } = req.body;

    try {
        const result = await db.execute(
            `INSERT INTO positions
            (title, checkout_priv, submit_priv, months_to_increase)
            VALUES (?, ?, ?, ?)`,
            [title, checkout_priv, submit_priv, months_to_increase]
        );

        res.status(201).json({
            message: "Position submitted",
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Read
app.get("/api/positions", async (req, res) => {
    try {
        const rows = await db.execute(
            "SELECT * FROM positions"
        );

        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update
app.put("/api/positions/:id", async (req, res) => {
    const id = req.params.id;
    const { title, checkout_priv, submit_priv, months_to_increase } = req.body;

    try {
        const result = await db.execute(
            `UPDATE positions
             SET title = ?, checkout_priv = ?,
                 submit_priv = ?, months_to_increase = ?
             WHERE title = ?`,
            [title, checkout_priv, submit_priv, months_to_increase, id]
        );

        res.json({
            message: "Update processed",
            affectedRows: result.affectedRows
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Delete
app.delete("/api/positions/:id", async (req, res) => {
    const id = req.params.id;

    try {
        const result = await db.execute(
            "DELETE FROM positions WHERE title = ?",
            [id]
        );

        res.json({
            message: "Delete processed",
            affectedRows: result.affectedRows
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});