# Bajaj Finserv Health Dev Challenge (Qualifier 1)

This project contains both the **Backend REST API** and **Frontend Application** built for the Bajaj Finserv Health Qualifier 1 challenge. 

The application validates, parses, and filters arrays of characters and numbers, checks for prime numbers, processes base64-encoded files, and renders a filtered visual output using a custom multi-select UI.

---

## Project Structure

```text
BAJAJ_API_ROUND/
│
├── backend/                  # Node.js + Express REST API
│   ├── controllers/          # Business logic & request validation (bfhlController.js)
│   ├── routes/               # Express routing (bfhlRoutes.js)
│   ├── test/                 # Unit tests (bfhl.test.js)
│   ├── index.js              # Server entry point
│   └── .env                  # Backend environment configurations
│
└── frontend/                 # React + Vite Single Page Application (SPA)
    ├── src/                  # React components & styled index.css
    ├── index.html            # Dynamic page title
    └── .env                  # Frontend environment configurations
```

---

## Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm (Node Package Manager)

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd BAJAJ_API_ROUND
```

### Step 2: Set Up the Backend
1. Navigate to the `backend/` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file inside the `backend/` folder:
   ```env
   PORT=8080
   USER_ID=your_name_ddmmyyyy
   EMAIL=your_email@college.edu
   ROLL_NUMBER=your_roll_number
   ```
4. Start the backend server in development mode:
   ```bash
   npm run dev
   ```
   The backend server will run on `http://localhost:8080`.

5. (Optional) Run backend unit tests:
   ```bash
   npm test
   ```

### Step 3: Set Up the Frontend
1. Navigate to the `frontend/` folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file inside the `frontend/` folder:
   ```env
   VITE_BACKEND_URL=http://localhost:8080
   VITE_ROLL_NUMBER=your_roll_number
   VITE_EMAIL=your_email@college.edu
   VITE_USER_NAME=your_name_ddmmyyyy
   ```
4. Start the frontend application:
   ```bash
   npm run dev
   ```
   The frontend application will boot on `http://localhost:5173`.

---

## API Documentation

### 1. GET `/bfhl`
Returns a hardcoded operation code.
- **Request**: None
- **Response** (HTTP 200):
  ```json
  {
    "operation_code": 1
  }
  ```

### 2. POST `/bfhl`
Processes the incoming JSON body containing list data and base64 file payloads.
- **Request Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "data": ["M", "1", "334", "4", "B", "Z", "a", "7"],
    "file_b64": "data:image/png;base64,aGVsbG8="
  }
  ```
- **Response Body** (HTTP 200):
  ```json
  {
    "is_success": true,
    "user_id": "your_name_ddmmyyyy",
    "email": "your_email@college.edu",
    "roll_number": "your_roll_number",
    "numbers": ["1", "334", "4", "7"],
    "alphabets": ["M", "B", "Z", "a"],
    "highest_lowercase_alphabet": ["a"],
    "is_prime_found": true,
    "file_valid": true,
    "file_mime_type": "image/png",
    "file_size_kb": "0.01"
  }
  ```

---

## Frontend Features

- **Smart JSON Sanitizer**: Real-time parser sanitizes double curly quotes (`“` / `”`) and single curly quotes (`‘` / `’`) pasted from PDF documents to prevent standard JSON parsing failures.
- **Custom Multi-Select Component**: Designed a bespoke select widget supporting selection checkboxes, tag pills with remove triggers, and click-outside-to-close behavior.
- **Filtered Rendering**: Selectively shows data columns (Alphabets, Numbers, Highest Lowercase Alphabet) strictly matching your select filters.
- **Responsive Theme**: Features a modern, dark-themed obsidian dashboard with glassmorphism panels.
