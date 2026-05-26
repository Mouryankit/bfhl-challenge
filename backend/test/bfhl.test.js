const assert = require("node:assert/strict");
const { after, before, describe, it } = require("node:test");

process.env.USER_ID = "ankit_mourya_01012000";
process.env.EMAIL = "ankitmourya231065@acropolis.in";
process.env.ROLL_NUMBER = "0827CS231039";

const app = require("../index");

let server;
let baseUrl;

const request = async (path, options = {}) => {
    const response = await fetch(`${baseUrl}${path}`, {
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        },
        ...options
    });

    const body = await response.json();

    return {
        status: response.status,
        body
    };
};

describe("/bfhl", () => {
    before(async () => {
        server = app.listen(0);
        await new Promise((resolve) => server.once("listening", resolve));

        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
    });

    after(async () => {
        await new Promise((resolve, reject) => {
            server.close((error) => (error ? reject(error) : resolve()));
        });
    });

    it("returns the hardcoded operation code for GET", async () => {
        const response = await request("/bfhl");

        assert.equal(response.status, 200);
        assert.deepEqual(response.body, {
            operation_code: 1
        });
    });

    it("separates numbers and alphabets, finds prime numbers, lowercase maximum, and file details", async () => {
        const file = "data:image/png;base64,aGVsbG8=";
        const response = await request("/bfhl", {
            method: "POST",
            body: JSON.stringify({
                data: ["M", "1", "334", "4", "B", "Z", "a", "7"],
                file_b64: file
            })
        });

        assert.equal(response.status, 200);
        assert.deepEqual(response.body, {
            is_success: true,
            user_id: "ankit_mourya_01012000",
            email: "ankitmourya231065@acropolis.in",
            roll_number: "0827CS231039",
            numbers: ["1", "334", "4", "7"],
            alphabets: ["M", "B", "Z", "a"],
            highest_lowercase_alphabet: ["a"],
            is_prime_found: true,
            file_valid: true,
            file_mime_type: "image/png",
            file_size_kb: "0.00"
        });
    });

    it("handles numeric-only input without alphabets", async () => {
        const response = await request("/bfhl", {
            method: "POST",
            body: JSON.stringify({
                data: ["2", "4", "5", "92"],
                file_b64: "data:application/pdf;base64,aGVsbG8="
            })
        });

        assert.equal(response.status, 200);
        assert.equal(response.body.is_prime_found, true);
        assert.deepEqual(response.body.numbers, ["2", "4", "5", "92"]);
        assert.deepEqual(response.body.alphabets, []);
        assert.deepEqual(response.body.highest_lowercase_alphabet, []);
        assert.equal(response.body.file_valid, true);
        assert.equal(response.body.file_mime_type, "application/pdf");
    });

    it("handles alphabet-only input and marks missing file as invalid", async () => {
        const response = await request("/bfhl", {
            method: "POST",
            body: JSON.stringify({
                data: ["A", "C", "Z", "c", "i"]
            })
        });

        assert.equal(response.status, 200);
        assert.deepEqual(response.body.numbers, []);
        assert.deepEqual(response.body.alphabets, ["A", "C", "Z", "c", "i"]);
        assert.deepEqual(response.body.highest_lowercase_alphabet, ["i"]);
        assert.equal(response.body.is_prime_found, false);
        assert.equal(response.body.file_valid, false);
        assert.equal("file_mime_type" in response.body, false);
        assert.equal("file_size_kb" in response.body, false);
    });

    it("rejects requests without a data array", async () => {
        const response = await request("/bfhl", {
            method: "POST",
            body: JSON.stringify({
                data: "A"
            })
        });

        assert.equal(response.status, 400);
        assert.equal(response.body.is_success, false);
        assert.equal(response.body.error, "Data field should be a valid Array");
    });
});
