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

async function loadPositions() {
    try {
        const records = await request("/api/positions");
        const table = document.getElementById("positionsTable");

        table.replaceChildren();

        records.forEach(record => {
            const row = table.insertRow();

            const values = [
                record.title,
                record.checkout_priv,
                record.submit_priv,
                record.months_to_increase
            ];

            values.forEach(value => {
                row.insertCell().textContent = value;
            });

            const actions = row.insertCell();

            const edit = document.createElement("button");
            edit.textContent = "Edit";
            edit.className = "edit-btn";
            edit.onclick = () => editPositions(record);

            const del = document.createElement("button");
            del.textContent = "Delete";
            del.className = "delete-btn";
            del.onclick = () => deletePositions(record.title);

            actions.append(edit, del);
        });
    } catch (err) {
        alert(err.message);
    }
}

loadPositions();

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const positions = {
        title: document.getElementById("title").value,
        checkout_priv: Number(document.getElementById("checkout_priv").value),
        submit_priv: Number(document.getElementById("submit_priv").value),
        months_to_increase: Number(document.getElementById("months_to_increase").value)
    };

    const url = editingId === null
        ? "/api/positions"
        : `/api/positions/${editingId}`;

    const method = editingId === null
        ? "POST"
        : "PUT";

    try {
        await request(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(positions)
        });

        resetForm();
        await loadPositions();
    } catch (err) {
        alert(err.message);
    }
});

function editPositions(record) {
    editingId = record.title;

    document.getElementById("title").value = record.title;
    document.getElementById("checkout_priv").value = record.checkout_priv;
    document.getElementById("submit_priv").value = record.submit_priv;
    document.getElementById("months_to_increase").value = record.months_to_increase;
}

function resetForm() {
    editingId = null;
    form.reset();
}

document.getElementById("cancel").onclick = resetForm;

async function deletePositions(id) {
    if (!confirm("Delete this position's record?")) {
        return;
    }

    try {
        await request(`/api/positions/${id}`, {
            method: "DELETE"
        });

        if (editingId === id) {
            resetForm();
        }

        await loadPositions();
    } catch (err) {
        alert(err.message);
    }
}