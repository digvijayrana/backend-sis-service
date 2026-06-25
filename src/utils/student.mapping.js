
export const studentMapper = (payload= {}) => {
  const {
    admissionNo = `ADM-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
    firstName,
    lastName,
    dateOfBirth,
    gender,
    bloodGroup,
    motherTongue,
    nationality,
    previousSchool,
    contact,
    address,
    religion,
    isExistingStudent = false,
    isPrimaryContact = false,
    createdAt,
    updatedAt,

    documents = {},
    enrollment = {},
    fee = {},
    guardians = {}
  } = payload?.student;

  return {
      tenantId: payload?.tenantId,
    ...mapBasic({
      id,
      admissionNo,
      firstName,
      lastName,
      dateOfBirth,
      gender,
      bloodGroup,
      motherTongue,
      nationality,
      previousSchool,
      contact,
      address,
      religion,
      createdAt,
      updatedAt,
      isExistingStudent,
      isPrimaryContact
    }),

    ...mapDocuments(payload?.documents),
    ...mapEnrollment(payload?.enrollment),
    ...mapFee(payload?.fees),
    ...mapGuardian(payload?.guardians)
  };
};


// ✅ BASIC INFO
const mapBasic = (s) => ({
  id: s.id,
  admissionNo: s.admissionNo,
  firstName: s.firstName,
  lastName: s.lastName,
  dob: s.dateOfBirth,
  gender: s.gender,
  bloodGroup: s.bloodGroup,
  motherTongue: s.motherTongue,
  nationality: s.nationality,
  previousSchool: s.previousSchool,
  contact: s.contact,
  address: s.address,
  religion: s.religion,
  createdAt: s.createdAt,
  updatedAt: s.updatedAt,
  isExistingStudent: s.isExistingStudent,
  isPrimaryContact: s.isPrimaryContact
});


// ✅ DOCUMENTS
const mapDocuments = (d) => ({
  birthCertificate: d?.birthCertificate ?? null,
  previousMarksheet: d?.previousMarksheet ?? null,
  transferCertificate: d?.transferCertificate ?? null,
  aadhaarNo: d?.studentAadhaar ?? null,
  guardianStudent: d?.guardianStudent ?? null,
  casteCertificate: d?.casteCertificate ?? null,
  migrationCertificate: d?.migrationCertificate ?? null,
  studentPhoto: d?.studentPhoto ?? null,
  guardianPhoto: d?.guardianPhoto ?? null,
  medicalCertificate: d?.medicalCertificate ?? null,
  vaccinationCertificate: d?.vaccinationCertificate ?? null
});


// ✅ ENROLLMENT
const mapEnrollment = (e) => ({
  academicYear: e?.academicYear ?? null,
  admissionDate: e?.admissionDate ?? null,
  enrollmentNo: e?.admissionNo ?? null,
  admissionType: e?.admissionType ?? null,
  classId: e?.classId ?? null,
  sectionId: e?.sectionId ?? null,
  house: e?.house ?? null,
  medium: e?.medium ?? null,
  rollNo: e?.rollNo ?? null
});


// ✅ FEE
const mapFee = (f) => ({
  category: f?.category ?? null,
  concessionAmount: f?.concessionAmount ?? null,
  concessionReason: f?.concessionReason ?? null,
  paidAmount: f?.paidAmount ?? null,
  dueAmount: f?.dueAmount ?? null,
  plan: f?.plan ?? null
});


// ✅ GUARDIAN
const mapGuardian = (g) => ({
  guardianId: g?.guardianId ?? null,
  guardianEmail: g?.guardianEmail ?? null,
  emergencyContact: g?.emergencyContact ?? false,
  feeResponsible: g?.feeResponsible ?? false,
  academicResponsible: g?.academicResponsible ?? false,
  name: g?.name ?? null,
  phone: g?.phone ?? null,
  pickupAllowed: g?.pickupAllowed ?? false,
  relation: g?.relation ?? null
});



 export function mapStudentProfile(data) {
  /* ---------- NAME SPLIT ---------- */
  let firstName = '';
  let lastName = '';

  if (data.student_name) {
    const parts = data.student_name.trim().split(' ');
    firstName = parts[0] || '';
    lastName = parts.slice(1).join(' ') || '';
  }

  return {
    /* ---------- BASIC ---------- */
    id: data.id,
    firstName,
    lastName,
    admissionNo: data.admission_number || '',

    /* ---------- CLASS / SECTION ---------- */
    // your HTML uses classId + sectionId → map names here
    classId: data.class_name || '',
    sectionId: data.section_name || '',

    academicYear: data.academic_year || '',

    /* ---------- STATUS ---------- */
    status: data.is_active ? 'ACTIVE' : 'INACTIVE',

    /* ---------- PROFILE ---------- */
    photoUrl: data.student_photo || null,
    gender: data.gender || '',
    dob: data.date_of_birth || null,
    address: data.address || '',

    /* ---------- GUARDIAN ---------- */
    primaryGuardian: {
      name: data.guardian_name || '',
      phone: data.guardian_phone || '',
      email: data.guardian_email || '',
      address: data.guardian_address || '',
      relation: data.guardian_relationship || '',
    },

    /* ---------- DOCUMENTS ---------- */
    documents: {
      birthCertificate: data.birth_certificate || null,
      previousMarksheet: data.previous_marksheet || null,
      aadhaarCard: data.student_aadhaar || null,
      transferCertificate: data.transfer_certificate || null,
      guardianAadhaar: data.guardian_aadhaar || null,
      casteCertificate: data.caste_certificate || null,
      migrationCertificate: data.migration_certificate || null,
      photo: data.student_photo || null,
      guardianPhoto: data.guardian_photo || null,
      medicalCertificate: data.medical_certificate || null,
      vaccinationCard: data.vaccination_card || null,
    },
  };
}