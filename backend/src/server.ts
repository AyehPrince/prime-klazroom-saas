import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";
import studentRoutes from "./routes/students";
import classRoutes from "./routes/classes";
import assignmentRoutes from "./routes/assignments";
import attendanceRoutes from "./routes/attendance";
import gradeRoutes from "./routes/grades";
import userRoutes from "./routes/users";
import termRoutes from "./routes/terms";
import statsRoutes from "./routes/stats";
import reportsRoutes from "./routes/reports";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/grades", gradeRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/users", userRoutes);
app.use("/api/terms", termRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/reports", reportsRoutes);

app.get("/", (req, res) => {
  res.json({ message: "School Management API is running!" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});