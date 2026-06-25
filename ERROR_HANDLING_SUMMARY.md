# Error Handling Improvements - Summary

## Overview
This document summarizes the comprehensive error handling improvements made to the Vidhya SIS API to provide users with meaningful, actionable error messages.

---

## What Was Improved

### 1. **Enhanced Error Response Format**
**File:** `src/errors/AppError.js`

**Before:**
```json
{
  "statusCode": 400,
  "message": "Error message"
}
```

**After:**
```json
{
  "code": 400,
  "error_code": "VALIDATION_ERROR",
  "message": "User-friendly error message",
  "details": {
    "field": "value",
    "hint": "How to fix"
  },
  "timestamp": "2026-04-23T15:00:49.644Z"
}
```

### 2. **Smart Error Handler Middleware**
**File:** `src/middleware/errorHandler.js`

**Features Added:**
- ✅ Database constraint error detection and translation
- ✅ Foreign key error handling with helpful hints
- ✅ Unique constraint violation messages
- ✅ Database connection error detection
- ✅ Development vs Production error disclosure
- ✅ Structured error logging with context

**Example:** Database NOT NULL constraint error
```
User sees: "Missing required field: first_name"
Instead of: "null value in column "first_name" violates not-null constraint"
```

### 3. **Route-Level Validation**
**Files Modified:**
- `src/routes/applicants.js`
- `src/routes/students.js`
- `src/routes/auth.js`
- `src/routes/classes.js`
- `src/routes/guardians.js`
- `src/routes/staff.js`
- `src/routes/sections.js`
- `src/routes/fees.js`
- `src/routes/admissions.js`

**Improvements:**
- ✅ Detailed validation of query parameters
- ✅ Clear error messages for missing required fields
- ✅ Examples of correct format in error responses
- ✅ Specific error codes for different scenarios

**Example:**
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

### 4. **Service-Level Error Handling**
**Files Updated:**
- `src/services/applicationService.js`
- `src/services/studentService.js`

**Examples of Improvements:**

#### Before - Applicant Creation
```javascript
if (!studentRecord.firstName || !studentRecord.lastName) {
  throw new AppError(400, "firstName and lastName are required");
}
```

#### After - Applicant Creation
```javascript
const missingFields = [];
if (!studentRecord.firstName) missingFields.push('firstName');
if (!studentRecord.lastName) missingFields.push('lastName');

if (missingFields.length > 0) {
  throw new AppError(
    400,
    `Missing required fields: ${missingFields.join(', ')}`,
    "VALIDATION_ERROR",
    { missingFields }
  );
}
```

---

## Common Error Scenarios Now Handled

| Scenario | Error Code | User Message | Detail Provided |
|----------|-----------|--------------|-----------------|
| Missing Tenant ID | MISSING_TENANT_ID | "Tenant ID is required" | Example query string |
| Invalid UUID Format | INVALID_APPLICANT_ID | "Invalid applicant ID format" | Expected format & example |
| Record Not Found | APPLICANT_NOT_FOUND | "Applicant with ID '...' not found" | ID provided, helpful hint |
| Missing Fields | VALIDATION_ERROR | "Missing required fields: ..." | List of missing fields |
| Duplicate Entry | DUPLICATE_ADMISSION | "Admission '...' already exists" | How to proceed |
| Invalid Email | INVALID_EMAIL | "Invalid email format" | Expected format example |
| Database Connection | ERROR | "Database connection failed" | Suggests checking service status |
| Missing Credentials | MISSING_CREDENTIALS | "Missing required fields: ..." | Example with both fields |
| Invalid Credentials | INVALID_CREDENTIALS | "Invalid username or password" | Helpful hint for user |

---

## Development vs Production

### Development Mode
- ✅ Full error details included
- ✅ Original database error messages
- ✅ Complete stack traces
- ✅ Type information

**Response Example:**
```json
{
  "code": 400,
  "message": "Failed to create applicant: null value in column \"first_name\" violates not-null constraint",
  "debug": {
    "originalError": "null value in ...",
    "stack": "full stack trace here..."
  }
}
```

### Production Mode
- ✅ Safe, user-friendly messages only
- ✅ No internal error details exposed
- ✅ No stack traces
- ✅ All sensitive info hidden

**Response Example:**
```json
{
  "code": 400,
  "message": "Missing required field: firstName",
  "details": {
    "reason": "This field is required but was not provided"
  }
}
```

---

## Error Code Reference

### Validation Errors (400)
- `VALIDATION_ERROR` - Missing or invalid fields
- `INVALID_APPLICANT_ID` - Invalid ID format
- `INVALID_EMAIL` - Invalid email format
- `INVALID_INPUT` - Invalid input data
- `MISSING_REQUEST_BODY` - Request body required

### Authentication Errors (401)
- `MISSING_CREDENTIALS` - Missing username/password
- `INVALID_CREDENTIALS` - Wrong username/password

### Not Found Errors (404)
- `APPLICANT_NOT_FOUND` - Applicant doesn't exist
- `STUDENT_NOT_FOUND` - Student doesn't exist
- `GUARDIAN_NOT_FOUND` - Guardian doesn't exist
- `NO_CLASSES_FOUND` - No classes in system
- `NO_SECTIONS_FOUND` - No sections found
- `NO_FEE_PLANS_FOUND` - No fee plans found
- `NO_STAFF_FOUND` - No staff found

### Parameter Errors (400)
- `MISSING_TENANT_ID` - Tenant ID not provided
- `MISSING_PARAMETERS` - Required query parameters missing

### Conflict Errors (409)
- `DUPLICATE_ADMISSION` - Admission already exists

### Server Errors (500)
- `CREATE_APPLICANT_ERROR` - Failed to create applicant
- `UPDATE_FAILED` - Failed to update record
- `DELETE_FAILED` - Failed to delete record

---

## How to Use These Error Codes

### In Frontend
```javascript
function handleError(error) {
  switch(error.error_code) {
    case 'MISSING_TENANT_ID':
      showTenantSelector();
      break;
    case 'INVALID_EMAIL':
      showFieldError('email', error.message);
      break;
    case 'VALIDATION_ERROR':
      highlightMissingFields(error.details.missingFields);
      break;
    default:
      showGeneralError(error.message);
  }
}
```

### In Logging Systems
```javascript
logger.error({
  error_code: error.error_code,
  message: error.message,
  details: error.details,
  timestamp: error.timestamp,
  path: req.path,
  method: req.method
});
```

---

## Testing Error Responses

### Test Case 1: Missing Tenant ID
```bash
curl -X GET http://localhost:3000/api/applicants
```

**Expected Response:**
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

### Test Case 2: Invalid ID Format
```bash
curl -X GET http://localhost:3000/api/applicants/invalid-id
```

**Expected Response:**
```json
{
  "code": 400,
  "error_code": "INVALID_APPLICANT_ID",
  "message": "Invalid applicant ID format: 'invalid-id'. Expected a valid UUID...",
  "details": {
    "providedId": "invalid-id",
    "expectedFormat": "UUID v4",
    "example": "762bd124-6a9b-4dfc-b835-9e42b94762d3"
  }
}
```

### Test Case 3: Record Not Found
```bash
curl -X GET "http://localhost:3000/api/applicants/762bd124-0000-0000-0000-000000000000"
```

**Expected Response:**
```json
{
  "code": 404,
  "error_code": "APPLICANT_NOT_FOUND",
  "message": "Applicant with ID '762bd124-0000-0000-0000-000000000000' not found",
  "details": {
    "applicantId": "762bd124-0000-0000-0000-000000000000",
    "hint": "Please verify the applicant ID and try again"
  }
}
```

---

## Error Handling Best Practices

### 1. **Always Provide Context**
```javascript
// ❌ Bad
throw new AppError(400, "Invalid input");

// ✅ Good
throw new AppError(400, `Invalid class ID format: '${classId}'. Expected UUID.`, "INVALID_CLASS_ID", {
  providedId: classId,
  expectedFormat: "UUID v4"
});
```

### 2. **Include Examples in Errors**
```javascript
// ✅ Good
details: {
  example: "?tenantId=2dfdeb6b-fa9b-4cf3-9eee-823e8683ada9"
}
```

### 3. **Use Consistent Error Codes**
- Always use same error code for same problem
- Document all error codes
- Use SCREAMING_SNAKE_CASE for codes

### 4. **Log Properly**
```javascript
logger.error({
  error_code: error.code,
  message: error.message,
  details: error.details,
  request: {
    method: req.method,
    path: req.path,
    query: req.query
  }
});
```

---

## Migration Guide

### For API Consumers

#### Before
```json
{
  "code": 400,
  "message": "Tenant ID is required"
}
```

#### After
```json
{
  "code": 400,
  "error_code": "MISSING_TENANT_ID",
  "message": "Tenant ID is required",
  "details": {
    "required_parameter": "tenantId",
    "where": "query string",
    "example": "?tenantId=2dfdeb6b-fa9b-4cf3-9eee-823e8683ada9"
  },
  "timestamp": "2026-04-23T15:00:49.644Z"
}
```

### For Error Handling Code
```javascript
// Update your error handlers to use new error_code field
if (error.error_code === 'MISSING_TENANT_ID') {
  // Handle missing tenant...
}
```

---

## Future Enhancements

1. **Error Recovery Suggestions**
   - API suggests next steps automatically

2. **Multilingual Error Messages**
   - Support for different languages

3. **Error Analytics**
   - Track most common errors
   - Identify pain points

4. **Auto-Documentation**
   - Generate API docs from error definitions

---

## Documentation Files

| File | Purpose |
|------|---------|
| `ERROR_HANDLING.md` | User-facing error guide with examples |
| `ERROR_CODES.md` | Complete list of all error codes |
| `swagger.json` | Updated API specification |

---

## Support

For issues or questions about error handling:
1. Check `ERROR_HANDLING.md`
2. Review relevant error code
3. Check API documentation
4. Contact system administrator

---

Last Updated: April 23, 2026
Version: 1.0.0
