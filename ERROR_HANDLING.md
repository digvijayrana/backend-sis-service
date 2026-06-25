# Error Handling Guide - Vidhya SIS API

This document explains the error handling system and provides examples of common errors you may encounter when using the Vidhya SIS API.

---

## Error Response Format

All error responses follow a standard format:

```json
{
  "code": 400,
  "error_code": "VALIDATION_ERROR",
  "message": "User-friendly error message explaining what went wrong",
  "details": {
    "missingFields": ["firstName", "lastName"],
    "explanation": "Additional context to help resolve the issue"
  },
  "timestamp": "2026-04-23T15:00:49.644Z",
  "debug": {
    "originalError": "Original database error message (development only)",
    "stack": "Full stack trace (development only)"
  }
}
```

### Response Fields:
- **code**: HTTP status code (400, 401, 404, 500, etc.)
- **error_code**: Machine-readable error code for programmatic handling
- **message**: Human-readable error message
- **details**: Additional context and suggestions for fixing the issue
- **timestamp**: When the error occurred
- **debug**: (Development only) Technical error details for debugging

---

## Common Error Scenarios

### 1. Missing Required Fields

**Error Code:** `VALIDATION_ERROR`  
**HTTP Status:** 400

#### Example: Create Applicant - Missing Fields
```json
{
  "code": 400,
  "error_code": "VALIDATION_ERROR",
  "message": "Missing required fields: firstName, lastName",
  "details": {
    "missingFields": ["firstName", "lastName"],
    "example": {
      "student": {
        "firstName": "John",
        "lastName": "Doe"
      }
    }
  }
}
```

**What it means:** You forgot to provide required information.  
**How to fix:** Include all required fields in your request. See the example in the response.

---

### 2. Missing Tenant ID

**Error Code:** `MISSING_TENANT_ID`  
**HTTP Status:** 400

#### Example: List Applicants without Tenant ID
```json
{
  "code": 400,
  "error_code": "MISSING_TENANT_ID",
  "message": "Tenant ID is required",
  "details": {
    "required_parameter": "tenantId",
    "where": "query string",
    "example": "?tenantId=2dfdeb6b-fa9b-4cf3-9eee-823e8683ada9"
  }
}
```

**What it means:** The API doesn't know which organization/tenant you're working with.  
**How to fix:** Add the tenant ID to your request. Example:
```
GET /api/applicants?tenantId=2dfdeb6b-fa9b-4cf3-9eee-823e8683ada9
```

---

### 3. Invalid ID Format

**Error Code:** `INVALID_APPLICANT_ID` or `INVALID_GUARDIAN_ID`  
**HTTP Status:** 400

#### Example: Get Applicant with Invalid ID
```json
{
  "code": 400,
  "error_code": "INVALID_APPLICANT_ID",
  "message": "Invalid applicant ID format: 'invalid-id-123'. Expected a valid UUID (e.g., 762bd124-6a9b-4dfc-b835-9e42b94762d3)",
  "details": {
    "providedId": "invalid-id-123",
    "expectedFormat": "UUID v4",
    "example": "762bd124-6a9b-4dfc-b835-9e42b94762d3"
  }
}
```

**What it means:** The ID you provided is not in the correct format.  
**How to fix:** Use a valid UUID format. UUIDs look like: `762bd124-6a9b-4dfc-b835-9e42b94762d3`

---

### 4. Record Not Found

**Error Code:** `APPLICANT_NOT_FOUND` or `GUARDIAN_NOT_FOUND`  
**HTTP Status:** 404

#### Example: Get Non-existent Applicant
```json
{
  "code": 404,
  "error_code": "APPLICANT_NOT_FOUND",
  "message": "Applicant with ID '762bd124-6a9b-4dfc-b835-9e42b94762d3' not found",
  "details": {
    "applicantId": "762bd124-6a9b-4dfc-b835-9e42b94762d3",
    "hint": "Please verify the applicant ID and try again"
  }
}
```

**What it means:** The record you're looking for doesn't exist.  
**How to fix:** 
- Double-check the ID you're using
- Make sure the record was created successfully
- Use the list endpoint to find the correct ID

---

### 5. Duplicate Entry

**Error Code:** N/A (Database error)  
**HTTP Status:** 400/500

#### Example: Create Duplicate Guardian
```json
{
  "code": 400,
  "error_code": "ERROR",
  "message": "Duplicate entry: This record already exists",
  "details": {
    "reason": "Please use a unique value or update the existing record"
  }
}
```

**What it means:** You're trying to create a record that already exists.  
**How to fix:** 
- Use different values (like a different email)
- Or update the existing record using PUT request

---

### 6. Database Connection Error

**Error Code:** N/A (System error)  
**HTTP Status:** 500

#### Example: Database Service Down
```json
{
  "code": 500,
  "error_code": "ERROR",
  "message": "Database connection failed",
  "details": {
    "reason": "The database service is unavailable. Please try again later"
  }
}
```

**What it means:** The API cannot connect to the database.  
**How to fix:** 
- Check if the database service is running
- Check your network connection
- Try again in a few moments
- Contact the system administrator if the problem persists

---

### 7. Missing Required Fields in Database

**Error Code:** N/A (Database error)  
**HTTP Status:** 400/500

#### Example: Missing First Name
```json
{
  "code": 400,
  "error_code": "ERROR",
  "message": "Missing required field: first_name",
  "details": {
    "field": "first_name",
    "reason": "This field is required but was not provided"
  }
}
```

**What it means:** A required field is missing from your request.  
**How to fix:** Include the missing field in your request. Refer to the API documentation for required fields.

---

### 8. Invalid Credentials

**Error Code:** `INVALID_CREDENTIALS`  
**HTTP Status:** 401

#### Example: Login with Wrong Password
```json
{
  "code": 401,
  "error_code": "INVALID_CREDENTIALS",
  "message": "Invalid username or password",
  "details": {
    "hint": "Please check your credentials and try again"
  }
}
```

**What it means:** Your username or password is incorrect.  
**How to fix:** 
- Verify your username is spelled correctly
- Check that caps lock is not on
- Ensure you're using the correct password
- Contact the administrator if you forgot your password

---

### 9. Invalid Email Format

**Error Code:** `INVALID_EMAIL`  
**HTTP Status:** 400

#### Example: Create Guardian with Invalid Email
```json
{
  "code": 400,
  "error_code": "INVALID_EMAIL",
  "message": "Invalid email format: 'invalid-email'",
  "details": {
    "providedEmail": "invalid-email",
    "expectedFormat": "valid@example.com"
  }
}
```

**What it means:** The email address format is not valid.  
**How to fix:** Use a valid email format: `username@domain.com`

---

## HTTP Status Codes

| Code | Meaning | Common Cause |
|------|---------|--------------|
| 400 | Bad Request | Missing/invalid fields or parameters |
| 401 | Unauthorized | Invalid credentials or missing authentication |
| 404 | Not Found | Record doesn't exist |
| 500 | Internal Server Error | Server-side error or database issue |

---

## Best Practices for Error Handling

### 1. Always Check the Error Response
```javascript
fetch('/api/applicants', {
  method: 'GET',
  headers: { 'Content-Type': 'application/json' }
})
.then(response => {
  if (!response.ok) {
    return response.json().then(error => {
      // Handle the error with meaningful message
      console.error(error.message);
      console.error(error.details);
      throw error;
    });
  }
  return response.json();
});
```

### 2. Validate Input Before Sending
```javascript
const createApplicant = (applicantData) => {
  // Validate required fields
  if (!applicantData.student?.firstName || !applicantData.student?.lastName) {
    console.error('First name and last name are required');
    return;
  }
  
  // Send request
  fetch('/api/applicants', {
    method: 'POST',
    body: JSON.stringify(applicantData)
  });
};
```

### 3. Display User-Friendly Messages
```javascript
// Don't show technical errors to users
// Instead, show the message from the API response
showUserNotification(error.message);

// For development, log the technical details
if (process.env.NODE_ENV === 'development') {
  console.log(error.details);
}
```

### 4. Handle Specific Error Codes
```javascript
.catch(error => {
  switch(error.error_code) {
    case 'MISSING_TENANT_ID':
      // Handle missing tenant
      selectTenant();
      break;
    case 'VALIDATION_ERROR':
      // Highlight invalid fields
      highlightMissingFields(error.details.missingFields);
      break;
    case 'APPLICANT_NOT_FOUND':
      // Show not found message
      showNotFound();
      break;
    default:
      // Handle generic error
      showErrorMessage(error.message);
  }
});
```

---

## Getting Help

If you encounter an error:

1. **Read the error message** - It explains what went wrong
2. **Check the details** - It provides hints on how to fix it
3. **Verify your data** - Ensure all required fields are included and properly formatted
4. **Check the API documentation** - Refer to the Swagger docs (`/swagger.json`)
5. **Review this guide** - Look for similar errors in this document
6. **Contact support** - If the error persists, contact your system administrator

---

## Development Mode Errors

When running in development mode, error responses include additional debugging information:

```json
{
  "code": 400,
  "error_code": "ERROR",
  "message": "User-friendly message",
  "details": {...},
  "debug": {
    "originalError": "Full database error message",
    "stack": "Full stack trace for debugging"
  }
}
```

This debugging information is **hidden in production** for security reasons.

---

## Testing Error Scenarios

### Test Missing Tenant ID
```bash
curl -X GET http://localhost:3000/api/applicants
```

### Test Invalid ID Format
```bash
curl -X GET http://localhost:3000/api/applicants/invalid-id
```

### Test Missing Required Fields
```bash
curl -X POST http://localhost:3000/api/applicants \
  -H "Content-Type: application/json" \
  -d '{}' 
```

### Test Not Found
```bash
curl -X GET http://localhost:3000/api/applicants/762bd124-0000-0000-0000-000000000000
```

---

Last Updated: April 23, 2026
