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

async function loadOfficers() {
    try {
        const records = await request("/api/officers");
        const table = document.getElementById("officersTable");

        table.replaceChildren();

        records.forEach(record => {
            const row = table.insertRow();

            const values = [
                record.OID,
                record.name,
                record.title,
                record.date_hired
            ];

            values.forEach(value => {
                row.insertCell().textContent = value;
            });

            const actions = row.insertCell();

            const edit = document.createElement("button");
            edit.textContent = "Edit";
            edit.className = "edit-btn";
            edit.onclick = () => editOfficers(record);

            const del = document.createElement("button");
            del.textContent = "Delete";
            del.className = "delete-btn";
            del.onclick = () => deleteOfficers(record.OID);

            actions.append(edit, del);
        });
    } catch (err) {
        alert(err.message);
    }
}

loadOfficers();

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const officers = {
        name: document.getElementById("name").value,
        title: document.getElementById("title").value,
        date_hired: document.getElementById("date_hired").value
    };

    const url = editingId === null
        ? "/api/officers"
        : `/api/officers/${editingId}`;

    const method = editingId === null
        ? "POST"
        : "PUT";

    try {
        await request(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(officers)
        });

        resetForm();
        await loadOfficers();
    } catch (err) {
        alert(err.message);
    }
});

function editOfficers(record) {
    editingId = record.OID;

    document.getElementById("name").value = record.name;
    document.getElementById("title").value = record.title;
    document.getElementById("date_hired").value = record.date_hired;
}

function resetForm() {
    editingId = null;
    form.reset();
}

document.getElementById("cancel").onclick = resetForm;

async function deleteOfficers(id) {
    if (!confirm("Delete this officer's record?")) {
        return;
    }

    try {
        await request(`/api/officers/${id}`, {
            method: "DELETE"
        });

        if (editingId === id) {
            resetForm();
        }

        await loadOfficers();
    } catch (err) {
        alert(err.message);
    }
}