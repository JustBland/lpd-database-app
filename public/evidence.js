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

async function loadEvidence() {
    try {
        const records = await request("/api/evidence");
        const table = document.getElementById("evidenceTable");

        table.replaceChildren();

        records.forEach(record => {
            const row = table.insertRow();

            const values = [
                record.EID,
                record.type,
                record.OID,
                record.CID,
                record.sub_date
            ];

            values.forEach(value => {
                row.insertCell().textContent = value;
            });

            const actions = row.insertCell();

            const edit = document.createElement("button");
            edit.textContent = "Edit";
            edit.className = "edit-btn";
            edit.onclick = () => editEvidence(record);

            const del = document.createElement("button");
            del.textContent = "Delete";
            del.className = "delete-btn";
            del.onclick = () => deleteEvidence(record.EID);

            actions.append(edit, del);
        });
    } catch (err) {
        alert(err.message);
    }
}

loadEvidence();


form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const evidence = {
        type: document.getElementById("type").value,
        OID: Number(document.getElementById("OID").value),
        CID: Number(document.getElementById("CID").value),
        sub_date: document.getElementById("sub_date").value
    };

    const url = editingId === null
        ? "/api/evidence"
        : `/api/evidence/${editingId}`;

    const method = editingId === null
        ? "POST"
        : "PUT";

    try {
        await request(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(evidence)
        });

        resetForm();
        await loadEvidence();
    } catch (err) {
        alert(err.message);
    }
});

function editEvidence(record) {
    editingId = record.EID;

    document.getElementById("type").value = record.type;
    document.getElementById("OID").value = record.OID;
    document.getElementById("CID").value = record.CID;
    document.getElementById("sub_date").value = record.sub_date;
}

function resetForm() {
    editingId = null;
    form.reset();
}

document.getElementById("cancel").onclick = resetForm;

async function deleteEvidence(id) {
    if (!confirm("Delete this evidence record?")) {
        return;
    }

    try {
        await request(`/api/evidence/${id}`, {
            method: "DELETE"
        });

        if (editingId === id) {
            resetForm();
        }

        await loadEvidence();
    } catch (err) {
        alert(err.message);
    }
}