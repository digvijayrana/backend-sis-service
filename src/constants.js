module.exports = {
  HEADERS: {
    TENANT: "x-tenant-id"
  },

  docMap: {
    birthCertificate: "birthday_certificate_key",
    previousMarksheet: "previous_marksheet_key",
    aadhaarCard: "student_aadhaar_key",
    transferCertificate: "transfer_certificate_key",
    guardianAadhaar: "guardian_aadhaar_key",
    casteCertificate: "caste_certificate_key",
    migrationCertificate: "migration_certificate_key",
    photo: "student_photo_key",
    guardianPhoto: "guardian_photo_key",
    medicalCertificate: "medical_certificate_key",
    vaccinationCard: "vaccination_card_key"
  },

 STUDENT_FIELDS_KEYS : {
    firstName: "first_name",
    lastName: "last_name",
    dob: "dob",
    gender: "gender",
    bloodGroup: "blood_group",
    classId: "class_id",
    sectionId: "section_id",
    guardianId: "guardian_id",
    address: "address",
    aadhaarNo: "aadhaar_no",
    religion: "religion",
    category: "category",
    motherTongue: "mother_tongue",
    academicYear: "academic_year",
    admissionType: "admission_type",
    admissionDate: "admission_date",
    rollNo: "roll_no",
    medium: "medium",
    house: "house",
    tenantId: "tenant_id",
    admissionNo: "admission_no",
    admissionStatus: "admission_status",
    status: "status"
 },

  "/applicants": {
    requiredFields: ['first_name', 'last_name', 'admission_no', 'dob', 'gender']
  }

}
