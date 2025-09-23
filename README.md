
# Data Extraction Validator

A web-based **Regex-powered Data Extraction and Validation Tool**.
This project allows users to validate and extract multiple types of structured data from text, such as:

* Email Addresses
* URLs
* Phone Numbers
* Credit Card Numbers
* Time Formats (12-hour & 24-hour)
* HTML Tags
* Hashtags
* Currency Amounts

It also supports **bulk text extraction** with summarized statistics.

---

## 🚀 Features

* **Interactive Validation Cards** – Type in values and get instant validation feedback.
* **Regex-Based Validation** – Accurate regular expression patterns for different data types.
* **Bulk Data Extraction** – Paste a large text block and extract all matching data.
* **Statistics Dashboard** – See counts of emails, URLs, phone numbers, etc. found in the text.
* **Beautiful UI** – Styled with responsive design and modern aesthetics.


---

## 📂 Project Structure

```plaintext
├── index.html   # Main HTML structure
├── styles.css   # Styling and responsive design
├── script.js    # Core JavaScript logic (validation, API integration, extraction)
```

---

## 🛠️ Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/benjaminketteytagoe-alu/alu_regex-data-extraction-benjaminketteytagoe-alu.git
cd alu_regex-data-extraction-benjaminketteytagoe-alu.git
```

### 2. Run Locally

Since this is a **static project (HTML, CSS, JS)**, you can open it directly in your browser:

```bash
open index.html   # macOS
xdg-open index.html   # Linux
start index.html  # Windows
```

Or use a simple development server:

```bash
# Using Python
python3 -m http.server 8080

# Or using Node.js (with live-server)
npx live-server
```

Visit:
👉 `http://localhost:8080`

---

## 🌐 Hosting on GitHub Pages

1. Push the repository to GitHub.
2. Go to **Repository Settings → Pages**.
3. Select the branch (`main` or `master`) and `/ (root)` folder.
4. Save, then access the app at:
   `https://<your-username>.github.io/<repo-name>/`

---


👉 If you don’t have a backend, the project will still work in **client-only mode** for validation and extraction.

---

## 📸 Screenshots
<img src="images/Screenshot 2025-09-23 223238.png" alt="App Screenshot" width="600"/>
<img src="images/Screenshot 2025-09-23 223300.png" alt="App Screenshot" width="600"/>
<img src="images/Screenshot 2025-09-23 223326.png" alt="App Screenshot" width="600"/>





### Homepage

✨ A user-friendly dashboard with individual validators.

### Bulk Extraction

⚡ Paste any text and extract structured data instantly.

---

## 📜 License

This project is open-source and available under the **MIT License**.

