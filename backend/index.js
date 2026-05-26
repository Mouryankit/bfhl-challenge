const express = require('express');
const cors = require('cors');
const bfhlRoutes = require('./routes/bfhlRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
require("dotenv").config();

// Base route for sanity check
app.get('/', (req, res) => {
    res.send('Hello from the backend!');
});

//  /bfhl route
app.use('/bfhl', bfhlRoutes);

// Catch-all route handler for 404
app.use((req, res, next) => {
    res.status(404).send("Route Not Found");   
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({
        is_success: false,
        error: err.message
    });
});

if (require.main === module) {
    const PORT = process.env.PORT || 8080;
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

module.exports = app;
