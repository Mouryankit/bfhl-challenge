const express = require('express');
const app = express();
const cors = require('cors');
const { validateRequestBody, validateData } = require("./middleware/validateRequestBody");
const { responseBody } = require("./middleware/sendResponseBody");

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
require("dotenv").config();

// Define your routes here
app.get('/', (req, res) => {
    res.send('Hello from the backend!');
});

app.get("/bfhl", (req, res) => {
    res.status(200).json({"operation_code":1});
});

app.post(
    "/bfhl", 
    validateRequestBody,
    validateData,
    responseBody,
);

app.use("/", (req, res) => {
    res.status(404).send("Route Not Found");   
});
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({
        is_success: false,
        error: err.message
    });
});

if (require.main === module) {
    app.listen(process.env.PORT || 8080, () => {
        console.log(`Server is running on port ${process.env.PORT || 8080}`);
    });
}

module.exports = app;
