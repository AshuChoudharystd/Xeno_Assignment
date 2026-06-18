# Xeno SDE Internship Assignment

## 📌 Project Overview

This project is a **CSV Data Processing and Validation System** developed as part of the Xeno SDE Internship Assignment.

The system allows users to upload transaction datasets in CSV format, validates the uploaded data, automatically splits large datasets into smaller CSV files, and provides downloadable processed files.

The backend follows a clean layered architecture using **Node.js**, **Express.js**, and **MongoDB**, making the code modular, maintainable, and scalable.

---

# Features

## 📤 CSV Upload

- Upload CSV datasets
- Store uploaded file metadata
- Save uploaded files locally
- Maintain upload history

---

## ✅ Data Validation

The uploaded CSV is validated for:

- Missing values
- Phone number validation
    - Indian (10 digits)
    - Singapore (8 digits)
- Invalid dates
- Duplicate records

Validation generates:

- Validation Report
- Validation Errors
- Statistics for dashboard

---

## 📊 CSV Processing

After validation:

- Large CSV files are automatically split into smaller chunks.
- Chunk size is configurable.
- Processed CSV files are generated and stored.

---

## 📥 Download

Users can download processed CSV files through the download API.

---

# Tech Stack

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose

## File Handling

- Multer
- csv-parser
- csv-writer

## Testing

- Postman

---

# Project Structure

```
backend/

│
├── config/
│      db.js
│
├── controllers/
│      upload.controller.js
│      validation.controller.js
│      processing.controller.js
│      download.controller.js
│
├── middleware/
│      upload.middleware.js
│
├── models/
│      Upload.js
│      ValidationReport.js
│      ValidationError.js
│      ProcessedFile.js
│
├── routes/
│      upload.routes.js
│      validation.routes.js
│      processing.routes.js
│      download.routes.js
│
├── services/
│      upload.service.js
│      csvReader.service.js
│      phoneValidator.service.js
│      dateValidator.service.js
│      duplicateValidator.service.js
│      validation.service.js
│      processing.service.js
│      download.service.js
│
├── utils/
│      constants.js
│      messages.js
│
├── uploads/
├── processed/
│
├── app.js
├── server.js
└── package.json
```

---

# System Architecture

```
                React Frontend

                        │

                        ▼

                  Express Routes

                        │

                        ▼

                  Controllers

                        │

                        ▼

                   Services

        ┌────────────┬────────────┬────────────┐
        │            │            │            │
 CSV Reader   Phone Validator  Date Validator  Duplicate Validator

                        │

                        ▼

                   MongoDB Models

                        │

                        ▼

                     MongoDB
```

---

# Database Collections

## Upload

Stores uploaded file information.

Fields:

- originalFileName
- storedFileName
- filePath
- fileSize
- processingStatus
- validationReport
- processedFiles

---

## ValidationReport

Stores overall validation statistics.

Fields:

- totalRecords
- validRecords
- invalidPhoneNumbers
- invalidDates
- duplicateRecords
- missingValues
- validIndianPhones
- validSingaporePhones

---

## ValidationError

Stores row-wise validation errors.

Fields:

- uploadId
- rowNumber
- errors[]

Each error contains:

- field
- value
- reason

---

## ProcessedFile

Stores generated CSV chunk information.

Fields:

- uploadId
- fileName
- filePath
- rows
- fileSize

---

# API Endpoints

## Upload CSV

```
POST /api/upload
```

Body:

```
form-data

file : CSV File
```

---

## Validate CSV

```
POST /api/validate/:uploadId
```

Validates uploaded CSV and generates report.

---

## Process CSV

```
POST /api/process/:uploadId
```

Splits CSV into smaller files.

---

## Download Processed File

```
GET /api/download/:fileId
```

Downloads processed CSV.

---

# Validation Rules

### Phone Number

India

- Exactly 10 digits

Singapore

- Exactly 8 digits

---

### Date

Accepted format:

```
YYYY-MM-DD
```

Invalid calendar dates are rejected.

Example:

```
2025-02-31
```

---

### Duplicate Detection

Duplicate rows are detected using a Set-based approach.

Each upload uses its own duplicate cache to avoid cross-upload conflicts.

---

### Missing Values

Empty fields are detected and reported individually.

---

# Upload Workflow

```
Upload CSV

      │

      ▼

Save File

      │

      ▼

Store Upload Metadata

      │

      ▼

Return Upload ID
```

---

# Validation Workflow

```
Receive Upload ID

        │

        ▼

Read CSV

        │

        ▼

Validate Every Row

        │

        ├── Missing Values

        ├── Phone Validation

        ├── Date Validation

        ├── Duplicate Detection

        ▼

Generate Validation Report

        ▼

Store Report

        ▼

Store Validation Errors
```

---

# Processing Workflow

```
Receive Upload ID

        │

        ▼

Read CSV

        │

        ▼

Check Dataset Size

        │

   Small File?

      │

 ┌────┴────┐

 │         │

Yes        No

 │         │

 ▼         ▼

Create     Split into Chunks

One CSV

        │

        ▼

Store Processed Files

        ▼

Return Download IDs
```

---

# Design Principles Used

- Layered Architecture
- Separation of Concerns
- Modular Services
- Single Responsibility Principle
- Reusable Validation Services
- Configurable Constants
- Clean Folder Structure

---

# Installation

Clone the repository

```bash
git clone <repository-url>
```

Install dependencies

```bash
npm install
```

Create .env

```
PORT=5000

MONGODB_URI=<your_mongodb_connection_string>
```

Run server

```bash
npm run dev
```

---

# Future Improvements

- JWT Authentication
- Role-Based Access Control
- Cloud Storage (AWS S3)
- Background Job Processing
- Redis Queue
- Swagger API Documentation
- Docker Deployment
- Unit & Integration Testing
- CSV Column Mapping
- Email Notification after Processing

---

# Author

**Ashu Choudhary**

B.Tech (3rd Year)

SRM Institute of Science and Technology, Ramapuram

CGPA: 9.15

---

# Thank You

Thank you for reviewing this project.
Feedback and suggestions are always welcome.