const fs = require("fs");

const swaggerPath = "swagger.json";
const missingPath = "missing-ui-apis.swagger.json";

const doc = JSON.parse(fs.readFileSync(swaggerPath, "utf8"));
const missing = fs.existsSync(missingPath)
  ? JSON.parse(fs.readFileSync(missingPath, "utf8"))
  : { paths: {}, components: { schemas: {}, parameters: {}, requestBodies: {}, responses: {} } };

doc.servers = [{ url: "http://localhost:4000" }];
doc.info.description =
  "API for Vidhya Student Information System. Each operation includes x-backend-status: implemented means the route exists in sis-service/src/routes; needs-create means the UI expects the API but the backend route is not implemented yet.";

doc.tags = [
  { name: "System" },
  { name: "Auth" },
  { name: "Applicants" },
  { name: "Students" },
  { name: "Admissions" },
  { name: "Classes" },
  { name: "Sections" },
  { name: "Guardians" },
  { name: "Staff" },
  { name: "Fees" },
  { name: "Finance" },
  { name: "Dashboard" },
  { name: "Settings" },
  { name: "Audit" },
  { name: "Promotion" },
  { name: "Payroll" },
  { name: "Communication" }
];

doc.components = doc.components || {};
doc.components.schemas = doc.components.schemas || {};
doc.components.parameters = {
  ...(missing.components?.parameters || {}),
  ...(doc.components.parameters || {})
};
doc.components.requestBodies = {
  ...(missing.components?.requestBodies || {}),
  ...(doc.components.requestBodies || {})
};
doc.components.responses = {
  ...(missing.components?.responses || {}),
  ...(doc.components.responses || {})
};

const implemented = new Set([
  "GET /health",
  "POST /api/auth/login",
  "GET /api/applicants",
  "POST /api/applicants",
  "GET /api/applicants/{id}",
  "PUT /api/applicants/{id}",
  "DELETE /api/applicants/{id}",
  "POST /api/applicants/{id}/documents",
  "POST /api/applicants/admissionStatus",
  "GET /api/classes",
  "GET /api/classes/studentList",
  "GET /api/classes/sectionDetails",
  "GET /api/sections",
  "GET /api/guardians",
  "POST /api/guardians",
  "GET /api/guardians/{id}",
  "GET /api/fees/plans",
  "GET /api/finance/fee-structures",
  "POST /api/finance/fee-structures",
  "GET /api/finance/fee-structures/{id}",
  "PUT /api/finance/fee-structures/{id}",
  "GET /api/finance/fee-demands",
  "POST /api/finance/fee-demands",
  "GET /api/finance/fee-demands/{id}",
  "PUT /api/finance/fee-demands/{id}",
  "GET /api/finance/payments",
  "GET /api/finance/payments/{id}",
  "GET /api/finance/refunds",
  "POST /api/finance/refunds",
  "GET /api/finance/refunds/{id}",
  "PUT /api/finance/refunds/{id}",
  "GET /api/finance/reconciliations",
  "POST /api/finance/reconciliations",
  "GET /api/finance/settings/{key}",
  "PUT /api/finance/settings/{key}",
  "GET /api/finance/cashier/class-fees",
  "GET /api/finance/reports/{id}",
  "GET /api/staff",
  "POST /api/staff",
  "GET /api/staff/{id}",
  "PUT /api/staff/{id}",
  "GET /api/students",
  "POST /api/students",
  "GET /api/students/{id}",
  "PUT /api/students/{id}",
  "DELETE /api/students/{id}",
  "POST /api/admissions"
]);

const uiUsedBy = {
  "/api/auth/login": ["core/services/auth.service.ts"],
  "/api/applicants": ["admin/sis/admission/services/admission.service.ts", "admin/sis/services/applicant.service.ts"],
  "/api/students": ["admin/sis/services/student.service.ts", "core/services/student.service.ts"],
  "/api/staff": ["admin/sis/services/staff.service.ts"],
  "/api/guardians": ["admin/sis/services/guardian.service.ts"],
  "/api/classes": ["admin/sis/services/class.service.ts"],
  "/api/sections": ["admin/sis/services/class.service.ts"],
  "/api/finance/fee-structures": ["admin/finance/services/fee.service.ts"],
  "/api/finance/fee-demands": ["admin/finance/services/fee-demand.service.ts"],
  "/api/finance/refunds": ["admin/finance/services/refund.service.ts"],
  "/api/finance/reconciliations": ["admin/finance/services/reconciliation.service.ts"],
  "/api/finance/settings/{key}": ["admin/finance/services/finance-settings.service.ts"],
  "/api/finance/cashier/class-fees": ["admin/finance/cashier/services/cashier.service.ts"],
  "/api/finance/reports/{id}": ["admin/finance/services/report.service.ts"]
};

function inferTag(path) {
  if (path === "/health") return "System";
  if (path.includes("/auth")) return "Auth";
  if (path.includes("/applicants")) return "Applicants";
  if (path.includes("/students") || path.includes("/student-promotions")) return "Students";
  if (path.includes("/admissions")) return "Admissions";
  if (path.includes("/classes") || path.includes("/teachers") || path.includes("/school-config")) return "Classes";
  if (path.includes("/sections")) return "Sections";
  if (path.includes("/guardians")) return "Guardians";
  if (path.includes("/staff")) return "Staff";
  if (path.includes("/fees/plans")) return "Fees";
  if (path.includes("/payroll")) return "Payroll";
  if (path.includes("/finance")) return "Finance";
  if (path.includes("/dashboard")) return "Dashboard";
  if (path.includes("/settings")) return "Settings";
  if (path.includes("/audit")) return "Audit";
  if (path.includes("/promotion")) return "Promotion";
  if (path.includes("/communications")) return "Communication";
  return "System";
}

function operationKey(path, method) {
  return `${method.toUpperCase()} ${path}`;
}

function markPath(path) {
  const item = doc.paths[path];
  for (const method of Object.keys(item)) {
    if (!["get", "post", "put", "patch", "delete"].includes(method)) continue;
    const op = item[method];
    const exists = implemented.has(operationKey(path, method));
    op.tags = op.tags && op.tags.length ? op.tags : [inferTag(path)];
    op["x-backend-status"] = exists ? "implemented" : "needs-create";
    op["x-backend-route"] = exists ? "exists in sis-service/src/routes" : "create backend route/service/repository";
    op["x-ui-used-by"] = uiUsedBy[path] || [];
  }
}

function ensureWriteRequestBodies() {
  for (const item of Object.values(doc.paths)) {
    for (const method of ["post", "put", "patch"]) {
      if (!item[method] || item[method].requestBody) continue;
      item[method].requestBody = {
        required: false,
        content: {
          "application/json": {
            schema: {
              type: "object",
              additionalProperties: false,
              description: "No fields required for this action endpoint."
            }
          }
        }
      };
    }
  }
}

function addMissingPaths() {
  for (const [path, pathItem] of Object.entries(missing.paths || {})) {
    if (!doc.paths[path]) {
      doc.paths[path] = pathItem;
    }
  }

  doc.paths["/api/admissions/draft"] = doc.paths["/api/admissions/draft"] || {
    post: {
      tags: ["Admissions"],
      summary: "Save admission draft",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/AdmissionDraftInput" }
          }
        }
      },
      responses: {
        "201": { description: "Draft saved" },
        "500": { $ref: "#/components/responses/InternalServerError" }
      }
    }
  };

  doc.paths["/api/admissions"].put = doc.paths["/api/admissions"].put || {
    tags: ["Admissions"],
    summary: "Update admission draft or submitted admission",
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/AdmissionDraftInput" }
        }
      }
    },
    responses: {
      "200": { description: "Admission updated" },
      "500": { $ref: "#/components/responses/InternalServerError" }
    }
  };
}

function setSchemas() {
  const s = doc.components.schemas;

  s.ApplicantInput = {
    type: "object",
    description: "Flat payload currently sent by the admission UI to POST /api/applicants. Backend stores this as a student/applicant row.",
    required: ["firstName", "lastName", "class_id", "section_id", "tenantId"],
    properties: {
      firstName: { type: "string", example: "Aarav" },
      middleName: { type: "string", example: "" },
      lastName: { type: "string", example: "Sharma" },
      dob: { type: "string", format: "date", example: "2014-02-10" },
      gender: { type: "string", enum: ["Male", "Female", "Other"], example: "Male" },
      category: { type: "string", example: "General" },
      religion: { type: "string", example: "Hindu" },
      address: { type: "string", example: "Bengaluru" },
      class_id: { type: "string", description: "Backend class UUID selected by UI" },
      section_id: { type: "string", description: "Backend section UUID selected by UI" },
      guardian_id: { type: "string", description: "Existing guardian UUID selected by UI" },
      admissionNo: { type: "string", example: "ADM-123456" },
      tenantId: { type: "string" },
      documents: { $ref: "#/components/schemas/Documents" }
    }
  };

  s.AdmissionDraftInput = {
    type: "object",
    description: "Nested admission wizard payload used by save-draft/update UI. Backend route still needs to be created.",
    required: ["student", "enrollment", "guardians", "documents", "fees", "tenantId"],
    properties: {
      student: {
        type: "object",
        required: ["firstName", "lastName", "gender", "dob"],
        properties: {
          firstName: { type: "string" },
          middleName: { type: "string" },
          lastName: { type: "string" },
          dob: { type: "string", format: "date" },
          dateOfBirth: { type: "string", format: "date", deprecated: true },
          gender: { type: "string", enum: ["MALE", "FEMALE", "OTHER"] },
          category: { type: "string" },
          religion: { type: "string" },
          address: {
            type: "object",
            properties: {
              current: { type: "string" },
              permanent: { type: "string" }
            }
          }
        }
      },
      enrollment: {
        type: "object",
        required: ["classId", "sectionId", "academicYear"],
        properties: {
          academicYear: { type: "string", example: "2025-26" },
          classId: { type: "string" },
          sectionId: { type: "string" },
          admissionNumber: { type: "string" },
          admissionType: { type: "string" },
          house: { type: "string" },
          medium: { type: "string" }
        }
      },
      guardians: {
        type: "array",
        items: {
          type: "object",
          properties: {
            guardianId: { type: "string" },
            isPrimary: { type: "boolean" },
            relationship: { type: "string" },
            name: { type: "string" },
            mobile: { type: "string" }
          }
        }
      },
      documents: {
        type: "array",
        items: {
          type: "object",
          properties: {
            type: { type: "string" },
            fileName: { type: "string" }
          }
        }
      },
      fees: { type: "object", additionalProperties: true },
      status: { type: "string" },
      tenantId: { type: "string" }
    }
  };

  s.StudentInput = {
    type: "object",
    required: ["tenantId", "firstName", "lastName"],
    properties: {
      tenantId: { type: "string" },
      admissionNo: { type: "string" },
      firstName: { type: "string" },
      lastName: { type: "string" },
      dob: { type: "string", format: "date" },
      gender: { type: "string", enum: ["MALE", "FEMALE", "OTHER", "Male", "Female", "Other"] },
      classId: { type: "string" },
      sectionId: { type: "string" },
      status: { type: "string", enum: ["ACTIVE", "INACTIVE", "ALUMNI"] },
      address: { type: "string" },
      guardianId: { type: "string" }
    }
  };

  s.StaffInput = {
    type: "object",
    required: ["tenantId", "name", "role"],
    properties: {
      tenantId: { type: "string" },
      name: { type: "string", description: "Mapped from UI displayName/firstName + lastName" },
      role: { type: "string", enum: ["TEACHER", "ADMIN", "HR", "SUPPORT", "PRINCIPAL", "ACCOUNTANT", "TRANSPORT", "LIBRARIAN", "COUNSELLOR"] },
      joining_date: { type: "string", format: "date" },
      salary: { type: "number" },
      email: { type: "string", format: "email" },
      phone: { type: "string" },
      class_id: { type: "string", description: "Optional class teacher mapping" },
      section_id: { type: "string", description: "Optional class teacher mapping" },
      is_class_teacher: { type: "boolean" },
      firstName: { type: "string", description: "UI field; map to name before sending to existing backend" },
      lastName: { type: "string", description: "UI field; map to name before sending to existing backend" },
      primaryMobile: { type: "string", description: "UI field; map to phone" },
      primaryEmail: { type: "string", description: "UI field; map to email" },
      dateOfJoining: { type: "string", format: "date", description: "UI field; map to joining_date" },
      employmentType: { type: "string" },
      department: { type: "string" },
      designation: { type: "string" },
      subjects: { type: "array", items: { type: "string" } },
      documents: { type: "array", items: { type: "object", additionalProperties: true } }
    }
  };

  s.GuardianInput = {
    type: "object",
    required: ["first_name", "mobile"],
    properties: {
      first_name: { type: "string" },
      last_name: { type: "string" },
      mobile: { type: "string" },
      email: { type: "string", format: "email" },
      relationship: { type: "string" },
      address: { type: "string" },
      is_primary: { type: "boolean" },
      pickup_allowed: { type: "boolean" },
      fee_responsible: { type: "boolean" },
      academic_responsible: { type: "boolean" }
    }
  };

  s.FeeStructureInput = {
    type: "object",
    required: ["name", "academicYear", "components"],
    properties: {
      id: { type: "string" },
      name: { type: "string" },
      description: { type: "string" },
      internalNotes: { type: "string", description: "UI alias for description" },
      academicYear: { type: "string" },
      class: { type: "string" },
      applicableClasses: { type: "array", items: { type: "string" } },
      components: { type: "array", items: { type: "object", additionalProperties: true } },
      totalAmount: { type: "number" },
      status: { type: "string" },
      effectiveFrom: { type: "string", format: "date" }
    }
  };

  s.FeeDemandInput = {
    type: "object",
    required: ["studentId", "academicYear", "feeStructureId"],
    properties: {
      studentId: { type: "string" },
      studentName: { type: "string" },
      admissionNo: { type: "string" },
      guardianName: { type: "string" },
      guardianMobile: { type: "string" },
      className: { type: "string" },
      section: { type: "string" },
      academicYear: { type: "string" },
      feeStructureId: { type: "string" },
      amount: { type: "number" },
      totalAmount: { type: "number", description: "UI sends this; backend stores amount" },
      dueDate: { type: "string", format: "date" },
      status: { type: "string", enum: ["DRAFT", "ISSUED", "PARTIALLY_PAID", "PAID", "OVERDUE", "CANCELLED"] }
    }
  };

  s.RefundInput = {
    type: "object",
    required: ["studentId", "paymentId", "amount", "reason"],
    properties: {
      paymentId: { type: "string" },
      studentId: { type: "string" },
      amount: { type: "number" },
      reason: { type: "string" },
      status: { type: "string", enum: ["REQUESTED", "APPROVED", "REJECTED", "PROCESSED"] },
      remarks: { type: "string" },
      approvalNote: { type: "string", description: "UI alias for remarks" },
      processedAt: { type: "string", format: "date-time" }
    }
  };

  s.ReconciliationInput = {
    type: "object",
    properties: {
      id: { type: "string" },
      period: { type: "string" },
      statementPeriod: { type: "string", description: "UI alias for period" },
      demands: { type: "array", items: { type: "object", additionalProperties: true } },
      payments: { type: "array", items: { type: "object", additionalProperties: true } },
      discrepancies: { type: "array", items: { type: "object", additionalProperties: true } },
      status: { type: "string" }
    }
  };

  s.FinanceSettingInput = {
    description: "The finance settings UI sends the setting value directly, usually an array, not wrapped in { value }.",
    oneOf: [
      { type: "array", items: { type: "object", additionalProperties: true } },
      { type: "object", additionalProperties: true },
      { type: "string" },
      { type: "number" },
      { type: "boolean" }
    ]
  };

  s.Documents = {
    type: "object",
    properties: {
      birthCertificate: { type: "string", nullable: true },
      aadhaarCard: { type: "string", nullable: true },
      photo: { type: "string", nullable: true },
      studentAadhaar: { type: "string", nullable: true, deprecated: true },
      studentPhoto: { type: "string", nullable: true, deprecated: true }
    }
  };

  Object.assign(s, missing.components?.schemas || {});
}

addMissingPaths();
setSchemas();
ensureWriteRequestBodies();

for (const path of Object.keys(doc.paths)) {
  markPath(path);
}

fs.writeFileSync(swaggerPath, JSON.stringify(doc, null, 2) + "\n");
console.log(`Updated ${swaggerPath}: ${Object.keys(doc.paths).length} paths`);
