const isNumberToken = (value) => /^-?\d+$/.test(String(value));
const isAlphabetToken = (value) => typeof value === "string" && /^[A-Za-z]$/.test(value);

const isPrime = (value) => {
    const num = Number(value);
    if (!Number.isInteger(num) || num < 2) return false;
    for (let i = 2; i <= Math.sqrt(num); i++) {
        if (num % i === 0) return false;
    }
    return true;
};

const processBase64File = (file_b64) => {
    if (!file_b64 || typeof file_b64 !== "string") {
        return { file_valid: false };
    }

    const match = file_b64.trim().match(/^data:([^;]+);base64,(.+)$/);
    const mimeType = match ? match[1] : "application/octet-stream";
    const base64Data = match ? match[2] : file_b64.trim();

    try {
        const buffer = Buffer.from(base64Data, "base64");
        const cleanInput = base64Data.replace(/=+$/, "");
        const cleanOutput = buffer.toString("base64").replace(/=+$/, "");

        if (buffer.length === 0 || cleanInput !== cleanOutput) {
            return { file_valid: false };
        }

        return {
            file_valid: true,
            file_mime_type: mimeType,
            file_size_kb: (buffer.length / 1024).toFixed(2)
        };
    } catch {
        return { file_valid: false };
    }
};

const getBfhl = (req, res) => {
    return res.status(200).json({ operation_code: 1 });
};

const postBfhl = (req, res) => {
    const { data, file_b64 } = req.body;

    if (!req.body || (typeof req.body === 'object' && Object.keys(req.body).length === 0)) {
        return res.status(400).json({ is_success: false, error: "Request body is empty." });
    }

    if (!data || !Array.isArray(data)) {
        return res.status(400).json({ is_success: false, error: "Data field should be a valid Array" });
    }

    const numbers = data.filter(isNumberToken).map(String);
    const alphabets = data.filter(isAlphabetToken).map(String);
    
    const lowercaseAlphabets = alphabets.filter(char => /^[a-z]$/.test(char));
    const highestLowercaseAlphabet = lowercaseAlphabets.length ? [lowercaseAlphabets.sort().pop()] : [];

    return res.status(200).json({
        is_success: true,
        user_id: process.env.USER_ID,
        email: process.env.EMAIL,
        roll_number: process.env.ROLL_NUMBER,
        numbers,
        alphabets,
        highest_lowercase_alphabet: highestLowercaseAlphabet,
        is_prime_found: numbers.some(isPrime),
        ...processBase64File(file_b64)
    });
};

module.exports = { getBfhl, postBfhl };
