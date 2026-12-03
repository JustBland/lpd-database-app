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

async function loadCases() {
    try {
        const records = await request("/api/cases");
        const table = document.getElementById("casesTable");

        table.replaceChildren();

        records.forEach(record => {
            const row = table.insertRow();

            const values = [
                record.CID,
                record.status,
                record.opening_oid,
                record.working_oid,
                record.date_open,
                record.date_close
            ];

            values.forEach(value => {
                row.insertCell().textContent = value;
            });

            const actions = row.insertCell();

            const edit = document.createElement("button");
            edit.textContent = "Edit";
            edit.className = "edit-btn";
            edit.onclick = () => editCases(record);

            const del = document.createElement("button");
            del.textContent = "Delete";
            del.className = "delete-btn";
            del.onclick = () => deleteCases(record.CID);

            actions.append(edit, del);
        });
    } catch (err) {
        alert(err.message);
    }
}

loadCases();

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const cases = {
        status: document.getElementById("status").value,
        opening_oid: Number(document.getElementById("opening_oid").value),
        working_oid: Number(document.getElementById("working_oid").value),
        date_open: document.getElementById("date_open").value,
        date_close: document.getElementById("date_close").value
    };

    const url = editingId === null
        ? "/api/cases"
        : `/api/cases/${editingId}`;

    const method = editingId === null
        ? "POST"
        : "PUT";

    try {
        await request(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(cases)
        });

        resetForm();
        await loadCases();
    } catch (err) {
        alert(err.message);
    }
});

function editCases(record) {
    editingId = record.CID;

    document.getElementById("status").value = record.status;
    document.getElementById("opening_oid").value = record.opening_oid;
    document.getElementById("working_oid").value = record.working_oid;
    document.getElementById("date_open").value = record.date_open;
    document.getElementById("date_close").value = record.date_close;
}

function resetForm() {
    editingId = null;
    form.reset();
}

document.getElementById("cancel").onclick = resetForm;

async function deleteCases(id) {
    if (!confirm("Delete this case's record?")) {
        return;
    }

    try {
        await request(`/api/cases/${id}`, {
            method: "DELETE"
        });

        if (editingId === id) {
            resetForm();
        }

        await loadCases();
    } catch (err) {
        alert(err.message);
    }
}