const form = document.getElementById("entryForm");
let editingId = null;

async function request(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Request failed");
    }

    return data;
}

async function loadCheckouts() {
    try {
        const records = await request("/api/checkouts");
        const table = document.getElementById("checkoutsTable");

        table.replaceChildren();

        records.forEach(record => {
            const row = table.insertRow();

            const values = [
                record.CO_NUM,
                record.EID,
                record.OID,
                record.date_out,
                record.date_in || null
            ];

            values.forEach(value => {
                row.insertCell().textContent = value;
            });

            const actions = row.insertCell();

            const edit = document.createElement("button");
            edit.textContent = "Edit";
            edit.className = "edit-btn";
            edit.onclick = () => editCheckouts(record);

            const del = document.createElement("button");
            del.textContent = "Delete";
            del.className = "delete-btn";
            del.onclick = () => deleteCheckouts(record.CO_NUM);

            actions.append(edit, del);
        });
    } catch (err) {
        alert(err.message);
    }
}

loadCheckouts();


form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const checkouts = {
        EID: Number(document.getElementById("EID").value),
        OID: Number(document.getElementById("OID").value),
        date_out: document.getElementById("date_out").value,
        date_in: document.getElementById("date_in").value
    };

    const url = editingId === null
        ? "/api/checkouts"
        : `/api/checkouts/${editingId}`;

    const method = editingId === null
        ? "POST"
        : "PUT";

    try {
        await request(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(checkouts)
        });

        resetForm();
        await loadCheckouts();
    } catch (err) {
        alert(err.message);
    }
});

function editCheckouts(record) {
    editingId = record.CO_NUM;

    document.getElementById("EID").value = record.EID;
    document.getElementById("OID").value = record.OID;
    document.getElementById("date_out").value = record.date_out;
    document.getElementById("date_in").value = record.date_in;
}

function resetForm() {
    editingId = null;
    form.reset();
}

document.getElementById("cancel").onclick = resetForm;

async function deleteCheckouts(id) {
    if (!confirm("Delete this checkout record?")) {
        return;
    }

    try {
        await request(`/api/checkouts/${id}`, {
            method: "DELETE"
        });

        if (editingId === id) {
            resetForm();
        }

        await loadCheckouts();
    } catch (err) {
        alert(err.message);
    }
}