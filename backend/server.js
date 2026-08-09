// ==========================================
// O2C AI BACKEND SERVER
// ==========================================


const express = require("express");

const cors = require("cors");

const dotenv = require("dotenv");

const fs = require("fs");

const path = require("path");


dotenv.config();


const app = express();


const PORT = 3000;


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());

app.use(express.json());


// ==========================================
// SERVE FRONTEND
// ==========================================

app.use(
    express.static(
        path.join(__dirname, "..")
    )
);


// ==========================================
// READ JSON FILE
// ==========================================

function readJSON(filename) {

    const filePath =
        path.join(
            __dirname,
            "..",
            filename
        );


    const data =
        fs.readFileSync(
            filePath,
            "utf8"
        );


    return JSON.parse(data);

}


// ==========================================
// INVOICES API
// ==========================================

app.get(
    "/api/invoices",
    function (req, res) {

        try {

            const invoices =
                readJSON("invoices.json");


            res.json(invoices);

        }

        catch (error) {

            console.error(error);

            res.status(500).json({

                error:
                    "Unable to load invoices"

            });

        }

    }
);


// ==========================================
// SUPPLIERS API
// ==========================================

app.get(
    "/api/suppliers",
    function (req, res) {

        try {

            const suppliers =
                readJSON("suppliers.json");


            res.json(suppliers);

        }

        catch (error) {

            console.error(error);

            res.status(500).json({

                error:
                    "Unable to load suppliers"

            });

        }

    }
);


// ==========================================
// GEMINI AI API
// ==========================================

app.post(
    "/api/analyze",
    async function (req, res) {

        try {

            console.log(
                "AI analysis request received"
            );


            const invoices =
                req.body.invoices || [];


            if (invoices.length === 0) {

                return res.status(400).json({

                    error:
                        "No invoice data received"

                });

            }


            // --------------------------------
            // Create invoice summary
            // --------------------------------

            const invoiceText =
                invoices
                    .map(function (invoice) {

                        return `
Invoice ID: ${invoice.id}
Supplier: ${invoice.supplier}
Amount: ₹${invoice.amount}
PO Amount: ₹${invoice.poAmount}
GR Amount: ₹${invoice.grAmount}
Status: ${invoice.status}
`;

                    })
                    .join("\n");


            // --------------------------------
            // Gemini prompt
            // --------------------------------

            const prompt = `

You are an AI business analyst for an
Order-to-Cash (O2C) system.

Analyse the following invoice data:

${invoiceText}

Provide a simple business analysis.

Include:

1. Overall invoice situation
2. High-risk invoices
3. Possible duplicate invoices
4. PO and GR mismatches
5. Business recommendation
6. Final action

Keep the response short and suitable
for a business dashboard.

`;


            // --------------------------------
            // Gemini API request
            // --------------------------------

            const geminiResponse =
                await fetch(
                    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
                    {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "x-goog-api-key":
                                process.env.GEMINI_API_KEY

                        },

                        body: JSON.stringify({

                            contents: [

                                {

                                    parts: [

                                        {
                                            text:
                                                prompt
                                        }

                                    ]

                                }

                            ]

                        })

                    }
                );


            const geminiData =
                await geminiResponse.json();


            console.log(
                "Gemini status:",
                geminiResponse.status
            );


            if (!geminiResponse.ok) {

                console.error(
                    geminiData
                );


                return res.status(500).json({

                    error:
                        geminiData.error?.message ||
                        "Gemini API request failed"

                });

            }


            // --------------------------------
            // Extract AI response
            // --------------------------------

            const analysis =
                geminiData
                    .candidates?.[0]
                    ?.content
                    ?.parts?.[0]
                    ?.text;


            if (!analysis) {

                return res.status(500).json({

                    error:
                        "Gemini returned an empty response"

                });

            }


            // --------------------------------
            // Simple duplicate detection
            // --------------------------------

            const amounts = {};


            let duplicates = 0;


            invoices.forEach(
                function (invoice) {

                    if (
                        amounts[invoice.amount]
                    ) {

                        duplicates++;

                    }

                    else {

                        amounts[invoice.amount] =
                            true;

                    }

                }
            );


            // --------------------------------
            // Send result to frontend
            // --------------------------------

            res.json({

                success: true,

                analysis: analysis,

                duplicates: duplicates

            });

        }

        catch (error) {

            console.error(
                "AI ERROR:",
                error
            );


            res.status(500).json({

                error:
                    error.message ||
                    "AI analysis failed"

            });

        }

    }
);


// ==========================================
// HOME PAGE
// ==========================================

app.get(
    "/",
    function (req, res) {

        res.sendFile(
            path.join(
                __dirname,
                "..",
                "index.html"
            )
        );

    }
);


// ==========================================
// START SERVER
// ==========================================

app.listen(
    PORT,
    function () {

        console.log(
            "================================="
        );

        console.log(
            "O2C AI APPLICATION"
        );

        console.log(
            "================================="
        );

        console.log(
            `Server running at http://localhost:${PORT}`
        );


        if (
            process.env.GEMINI_API_KEY
        ) {

            console.log(
                "Gemini API key: FOUND"
            );

        }

        else {

            console.log(
                "Gemini API key: NOT FOUND"
            );

        }

        console.log(
            "================================="
        );

    }
);