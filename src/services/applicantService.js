const AppError = require("../errors/AppError");
const repo = require("../repository/applicantRepo");
const { v4: uuidv4 } = require("uuid");
const { STUDENT_FIELDS_KEYS } = require("../constants");
const { studentMapper } = require("../utils/student.mapping");
const { rethrowAsAppError } = require("../utils/errorHelper");

const getApplicants = async (offset, size, filters, tenantId) => {
    try {
        const result = await repo.findAll(offset, size, filters, tenantId);
        return {
            items: result.items,
            total: result.total
        };
    } catch (error) {
        throw error;
    }
};

const getApplicantById = async (id) => {
    if (!id) {
        throw new AppError(400, "Applicant ID is required", "INVALID_INPUT");
    }
    
    const applicant = await repo.findById(id);
    if (!applicant) {
        throw new AppError(404, `Applicant with ID '${id}' not found`, "APPLICANT_NOT_FOUND", { applicantId: id });
    }
    return applicant;
};

const createApplicant = async (payload) => {
    try {
        // Validate payload structure
        if (!payload) {
            throw new AppError(400, "Request body is required");
        }

        const studentRecord = studentMapper(payload);
        
        // Detailed validation with helpful error messages
        const missingFields = [];
        if (!studentRecord.firstName) missingFields.push('firstName');
        if (!studentRecord.lastName) missingFields.push('lastName');
        if (!studentRecord.academicYear) missingFields.push('academicYear');
        
        if (missingFields.length > 0) {
            throw new AppError(
                400,
                `Missing required fields: ${missingFields.join(', ')}`,
                "VALIDATION_ERROR",
                { missingFields }
            );
        }

        const applicantData = {
            id: uuidv4(),
            applicantNo: `APP-${Date.now()}-${Math.random()
                .toString(36)
                .slice(2, 11)
                .toUpperCase()}`,
            ...studentRecord,
            admissionType: studentRecord.admissionType
        };
        
        const result = await repo.createStudentRecord(applicantData);
        return result;
    } catch (error) {
        if (error instanceof AppError) throw error;
        rethrowAsAppError(error, "Failed to create applicant", { code: "CREATE_APPLICANT_ERROR" });
    }
};


const updateApplicant = async (id, payload) => {
    try {
        const applicant = await repo.getStudentDetails(id);
        if (!applicant) {
            throw new AppError(404, "Applicant not found");
        }
        const updateData = {};
        for (const field in STUDENT_FIELDS_KEYS) {
            if (payload[field] !== undefined) {
                updateData[STUDENT_FIELDS_KEYS[field]] = payload[field];
            }
        }
        if (Object.keys(updateData).length === 0) {
            throw new AppError(400, "No valid fields provided for update");
        }
        const hasChanges = Object.keys(updateData).some(
            key => updateData[key] !== applicant[key]
        );

        if (!hasChanges) {
            throw new AppError(400, "No changes detected");
        }
        updateData.updatedAt = new Date();
        const result = await repo.update(id, updateData);
        if(!!payload.documents){
           await repo.addDocument(id, payload.documents || []); 
        }
        return { message: "Applicant updated successfully", applicantId: result.id };
    } catch (error) {
        throw error;
    }
};


const deleteApplicant = async (id) => {
    const applicant = await repo.findById(id);
    if (!applicant) {
        throw new AppError(404, "Applicant not found");
    }
    await repo.delete(id);
};

const uploadDocument = async (applicantId, documentType) => {
    const applicant = await repo.findById(applicantId);
    if (!applicant) {
        throw new AppError(404, "Applicant not found");
    }

    const document = {
        type: documentType,
        required: true,
        uploaded: true,
        status: "PENDING"
    };

    await repo.addDocument(applicantId, document);
    return document;
};

const findAdmissionStatuses = async (tenantId) => {
    const admissionStatuses = await repo.findAdmissionStatuses(tenantId);
    return admissionStatuses;
};





module.exports = {
    getApplicants,
    getApplicantById,
    createApplicant,
    updateApplicant,
    deleteApplicant,
    uploadDocument,
    findAdmissionStatuses
};

