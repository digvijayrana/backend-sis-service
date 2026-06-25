const express = require("express");
const app = express();
const authRoutes = require("./routes/auth");
const applicantRoutes = require("./routes/applicants");
const admissionRoutes = require("./routes/admissions");
const guardianRoutes = require("./routes/guardians");
const classRoutes = require("./routes/classes");
const sectionRoutes = require("./routes/sections");
const feeRoutes = require("./routes/fees");
const financeRoutes = require("./routes/finance");
const requestContext = require("./middleware/requestContext");
const staffRoutes = require("./routes/staff");
const errorHandler = require("./middleware/errorHandler");
const cors = require('cors');
const corsOptions = require('./config/cors.config');
const studentRoutes = require("./routes/students");
const sisDashboardRoutes = require("./routes/dashboard");
const payrollRoutes = require("./routes/payroll");
const teachers= require('./routes/teacher')





app.use(express.json());
app.use(cors(corsOptions));
//app.use(requestContext);

// Public routes
app.use("/api/auth", authRoutes);
app.use("/api/applicants", applicantRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/sections", sectionRoutes);
app.use("/api/guardians", guardianRoutes);
app.use("/api/fees", feeRoutes);
app.use("/api/finance", financeRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/students", studentRoutes);

// Protected routes
app.use("/api/admissions", admissionRoutes);
app.use("/api/sis-dashboard", sisDashboardRoutes);
app.use("/api/finance/payroll", payrollRoutes);
app.use("/api/teachers", teachers);

app.get("/health", (req,res)=>res.json({status:"UP"}));

app.use(errorHandler);

module.exports = app;
