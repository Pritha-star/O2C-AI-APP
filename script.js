// ==========================================
// O2C AI APPLICATION
// FRONTEND JAVASCRIPT
// ==========================================


let invoices = [];
let suppliers = [];


// ==========================================
// LOAD APPLICATION
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    console.log("JavaScript connected");

    loadInvoices();

    loadSuppliers();

    showSection("dashboard");

});


// ==========================================
// SHOW SECTION
// ==========================================

function showSection(sectionName) {

    const sections =
        document.querySelectorAll(".section");


    sections.forEach(function (section) {

        section.style.display = "none";

    });


    const selected =
        document.getElementById(sectionName);


    if (selected) {

        selected.style.display = "block";

    }

}


// ==========================================
// LOAD INVOICES
// ==========================================

async function loadInvoices() {

    try {

        const response =
            await fetch("http://localhost:3000/api/invoices");


        if (!response.ok) {

            throw new Error("Invoice API failed");

        }


        invoices = await response.json();


        console.log("Invoices loaded:", invoices);


        displayInvoices();

        updateDashboard();

    }

    catch (error) {

        console.error(
            "Invoice loading error:",
            error
        );

    }

}


// ==========================================
// LOAD SUPPLIERS
// ==========================================

async function loadSuppliers() {

    try {

        const response =
            await fetch("http://localhost:3000/api/suppliers");


        if (!response.ok) {

            throw new Error("Supplier API failed");

        }


        suppliers = await response.json();


        console.log(
            "Suppliers loaded:",
            suppliers
        );


        displaySuppliers();

    }

    catch (error) {

        console.error(
            "Supplier loading error:",
            error
        );

    }

}


// ==========================================
// DISPLAY INVOICES
// ==========================================

function displayInvoices() {

    const table =
        document.getElementById("invoiceTable");


    const dashboardTable =
        document.getElementById("dashboardTable");


    table.innerHTML = "";

    dashboardTable.innerHTML = "";


    invoices.forEach(function (invoice) {

        // Main invoice table

        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>${invoice.id}</td>

            <td>${invoice.supplier}</td>

            <td>₹${invoice.amount.toLocaleString()}</td>

            <td>₹${invoice.poAmount.toLocaleString()}</td>

            <td>₹${invoice.grAmount.toLocaleString()}</td>

            <td>${invoice.status}</td>

        `;


        table.appendChild(row);


        // Dashboard table

        const dashboardRow =
            document.createElement("tr");


        dashboardRow.innerHTML = `

            <td>${invoice.id}</td>

            <td>${invoice.supplier}</td>

            <td>₹${invoice.amount.toLocaleString()}</td>

            <td>${invoice.status}</td>

        `;


        dashboardTable.appendChild(
            dashboardRow
        );

    });

}


// ==========================================
// DISPLAY SUPPLIERS
// ==========================================

function displaySuppliers() {

    const table =
        document.getElementById("supplierTable");


    table.innerHTML = "";


    suppliers.forEach(function (supplier) {

        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>${supplier.id}</td>

            <td>${supplier.name}</td>

            <td>⭐ ${supplier.rating}</td>

            <td>${supplier.status}</td>

            <td>${supplier.invoices}</td>

        `;


        table.appendChild(row);

    });

}


// ==========================================
// UPDATE DASHBOARD
// ==========================================

function updateDashboard() {

    const total =
        invoices.length;


    const approved =
        invoices.filter(
            invoice =>
                invoice.status === "Approved"
        ).length;


    const review =
        invoices.filter(
            invoice =>
                invoice.status === "Need Review"
        ).length;


    const rejected =
        invoices.filter(
            invoice =>
                invoice.status === "Rejected"
        ).length;


    document.getElementById(
        "totalInvoices"
    ).innerText = total;


    document.getElementById(
        "approvedInvoices"
    ).innerText = approved;


    document.getElementById(
        "reviewInvoices"
    ).innerText = review;


    document.getElementById(
        "rejectedInvoices"
    ).innerText = rejected;

}


// ==========================================
// SEARCH INVOICES
// ==========================================

function searchInvoices() {

    const search =
        document
        .getElementById("searchInvoice")
        .value
        .toLowerCase();


    const rows =
        document
        .getElementById("invoiceTable")
        .querySelectorAll("tr");


    rows.forEach(function (row) {

        const text =
            row.innerText.toLowerCase();


        if (text.includes(search)) {

            row.style.display = "";

        }

        else {

            row.style.display = "none";

        }

    });

}


// ==========================================
// GEMINI AI ANALYSIS
// ==========================================

async function generateAIAnalysis() {

    const button =
        document.getElementById("aiButton");


    const result =
        document.getElementById("aiResult");


    // Loading state

    button.disabled = true;

    button.innerText =
        "🤖 Analysing...";


    result.innerHTML = `
        <div class="loading">
            🤖 Gemini AI is analysing the invoices...
        </div>
    `;


    try {

        console.log(
            "Sending invoice data to Gemini..."
        );


        const response =
            await fetch(
                "http://localhost:3000/api/analyze",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        invoices: invoices

                    })

                }
            );


        const data =
            await response.json();


        console.log(
            "AI response:",
            data
        );


        if (!response.ok) {

            throw new Error(
                data.error ||
                "AI analysis failed"
            );

        }


        // Update AI statistics

        document.getElementById(
            "analysedCount"
        ).innerText = invoices.length;


        document.getElementById(
            "highRisk"
        ).innerText =
            invoices.filter(
                invoice =>
                    invoice.status === "Rejected" ||
                    invoice.status === "Need Review"
            ).length;


        document.getElementById(
            "duplicates"
        ).innerText = data.duplicates || 0;


        // Display result

        result.innerHTML = `

            <div class="ai-success">

                <h3>
                    🤖 AI Business Recommendation
                </h3>

                <div>
                    ${formatAIText(data.analysis)}
                </div>

            </div>

        `;

    }

    catch (error) {

        console.error(
            "AI error:",
            error
        );


        result.innerHTML = `

            <div class="ai-error">

                ❌ AI analysis failed.

                <br><br>

                Error:
                ${error.message}

            </div>

        `;

    }

    finally {

        button.disabled = false;

        button.innerText =
            "🤖 Generate AI Analysis";

    }

}


// ==========================================
// FORMAT GEMINI RESPONSE
// ==========================================

function formatAIText(text) {

    if (!text) {

        return "No AI response received.";

    }


    return text

        .replace(
            /\*\*(.*?)\*\*/g,
            "<strong>$1</strong>"
        )

        .replace(
            /\n/g,
            "<br>"
        );

}