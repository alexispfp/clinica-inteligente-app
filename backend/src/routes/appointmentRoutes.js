import { Router } from "express";
import {
  createAppointment,
  listAppointments,
  listDoctors,
  listPatients,
  updateAppointmentStatus
} from "../controllers/appointmentController.js";
import { authMiddleware, requireRole } from "../middlewares/authMiddleware.js";

// Rotas de consultas com autorizacao por perfil.
const router = Router();

router.use(authMiddleware);
router.get("/", listAppointments);
router.post("/", createAppointment);
router.get("/patients", requireRole("secretary"), listPatients);
router.get("/doctors", requireRole("patient", "secretary"), listDoctors);
router.patch("/:id/status", requireRole("secretary", "doctor"), updateAppointmentStatus);

export default router;
