const getProfile = () => ({
    user_id: process.env.USER_ID || process.env.VITE_USER_ID,
    email: process.env.EMAIL || process.env.VITE_EMAIL || "ankitmourya231065@acropolis.in",
    roll_number: process.env.ROLL_NUMBER || process.env.VITE_ROLL_NUMBER || "0827CS231039"
});

const isNumberToken = (value) => /^-?\d+$/.test(String(value));

const isAlphabetToken = (value) => (
    typeof value === "string" && /^[A-Za-z]$/.test(value)
);

const isPrime = (value) => {
    const number = Number(value);

    if (!Number.isInteger(number) || number < 2) {
        return false;
    }

    for (let divisor = 2; divisor <= Math.sqrt(number); divisor += 1) {
        if (number % divisor === 0) {
            return false;
        }
    }

    return true;
};

const splitBase64Payload = (file_b64) => {
    if (typeof file_b64 !== "string" || file_b64.trim() === "") {
        return null;
    }

    const trimmedFile = file_b64.trim();
    const dataUriMatch = trimmedFile.match(/^data:([^;]+);base64,(.+)$/);

    if (dataUriMatch) {
        return {
            mimeType: dataUriMatch[1],
            base64Data: dataUriMatch[2]
        };
    }

    return {
        mimeType: "application/octet-stream",
        base64Data: trimmedFile
    };
};

const decodeBase64File = (file_b64) => {
    const payload = splitBase64Payload(file_b64);

    if (!payload || !/^[A-Za-z0-9+/]+={0,2}$/.test(payload.base64Data)) {
        return {
            file_valid: false
        };
    }

    try {
        const buffer = Buffer.from(payload.base64Data, "base64");
        const normalizedInput = payload.base64Data.replace(/=+$/, "");
        const normalizedOutput = buffer.toString("base64").replace(/=+$/, "");

        if (buffer.length === 0 || normalizedInput !== normalizedOutput) {
            return {
                file_valid: false
            };
        }

        return {
            file_valid: true,
            file_mime_type: payload.mimeType,
            file_size_kb: (buffer.length / 1024).toFixed(2)
        };

    } 
    catch {
        return {
            file_valid: false
        };
    }
};

const processBfhlRequest = ({ data, file_b64 }) => {
    const numbers = [];
    const alphabets = [];

    data.forEach((item) => {
        if (isNumberToken(item)) {
            numbers.push(String(item));
        } else if (isAlphabetToken(item)) {
            alphabets.push(item);
        }
    });

    const lowercaseAlphabets = alphabets.filter((item) => /^[a-z]$/.test(item));
    const highestLowercaseAlphabet = lowercaseAlphabets.length
        ? [lowercaseAlphabets.sort().at(-1)]
        : [];

    const fileResponse = decodeBase64File(file_b64);

    return {
        is_success: true,
        ...getProfile(),
        numbers,
        alphabets,
        highest_lowercase_alphabet: highestLowercaseAlphabet,
        is_prime_found: numbers.some(isPrime),
        ...fileResponse
    };
};

const responseBody = (req, res) => {
    res.status(200).json(processBfhlRequest(req.body));
};

module.exports = {
    responseBody,
    processBfhlRequest,
    isPrime,
    decodeBase64File
};


