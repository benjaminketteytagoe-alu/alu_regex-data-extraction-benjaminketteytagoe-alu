# ALU REGEX DATA EXTRACTION - FORMATIVE ASSESSMENT

## Project Overview
This is a full-stack web application built with Node.js (Express) for the backend and vanilla HTML/CSS/JavaScript for the frontend. It extracts specific data types from text using Regular Expressions (Regex) and supports user authentication, session management with CRUD operations (Create, Read, Update, Delete) on extraction sessions stored in a SQLite database. The app features individual form field validations, bulk data extraction, visualized results, and a dashboard for session history.

### Unique Features
- **Statistics Dashboard**: User and global stats on extractions.
- **Responsive Design**: Modern UI with gradients and animations.
- **Rate Limiting & Security**: Uses Helmet, CORS, and rate limiting.

### Technologies
- **Backend**: Node.js, Express, SQLite, bcryptjs, jsonwebtoken
- **Frontend**: HTML, CSS, JavaScript (vanilla with Fetch API)
- **Regex**: JavaScript RegExp
- **Other**: dotenv for environment variables

## Prerequisites
- **Node.js 14+**: Download from [nodejs.org](https://nodejs.org/). Verify with `node -v`.
- **Git**: Install from [git-scm.com](https://git-scm.com/). Verify with `git --version`.
- A web browser (e.g., Chrome).

No external database server is needed; SQLite is file-based.

## Setup Instructions
1. **Clone the Repository**: `git clone https://github.com/{YourUsername}/alu_regex-data-extraction-benjaminketteytagoe-alu.git`
`cd alu_regex-data-extraction-benjaminketteytagoe-alu`