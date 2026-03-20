import mongoose from "mongoose";
import { Appointment } from "../models/Appointment.js";
import { User } from "../models/User.js";
import { getAddressByCep } from "../services/cepService.js";
import { getRainForecastForDate } from "../services/weatherService.js";
import { buildAppointmentDate } from "../utils/date.js";
import { httpError } from "../utils/httpError.js";
import {
  getCep,
  getObjectIdLike,
  getPositiveInteger,
  getString
} from "../utils/validation.js";

// Verifica conflito de horario para o mesmo medico.
async function ensureAvailableSlot({ doctorName, appointmentDate, durationMinutes, ignoreId }) {
  const start = new Date(appointmentDate);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  const query = {
    doctorName,
    status: "scheduled",
    // Mark internal operator filter as trusted because sanitizeFilter is enabled globally.
    appointmentDate: mongoose.trusted({
      $lt: end
    })
  };

  const appointments = await Appointment.find(query);
  const hasConflict = appointments.some((appointment) => {
    if (ignoreId && String(appointment._id) === String(ignoreId)) {
      return false;
    }

    const otherStart = new Date(appointment.appointmentDate);
    const otherEnd = new Date(otherStart.getTime() + appointment.durationMinutes * 60 * 1000);
    return start < otherEnd && end > otherStart;
  });

  if (hasConflict) {
    throw httpError(409, "Já existe uma consulta marcada neste horário.");
  }
}

// Normaliza a resposta de consulta para o frontend.
function formatAppointmentResponse(appointment) {
  return {
    id: appointment._id,
    patient: appointment.patient,
    doctor: appointment.doctor,
    createdBy: appointment.createdBy,
    patientName: appointment.patientName,
    doctorName: appointment.doctorName,
    specialty: appointment.specialty,
    appointmentDate: appointment.appointmentDate,
    durationMinutes: appointment.durationMinutes,
    cep: appointment.cep,
    address: appointment.address,
    notes: appointment.notes,
    weatherAlert: appointment.weatherAlert,
    status: appointment.status,
    createdAt: appointment.createdAt
  };
}

// Cria consulta com validacao, CEP e previsao de clima.
export async function createAppointment(req, res, next) {
  try {
    const doctorId = getObjectIdLike(req.body.doctorId, "Médico");
    const date = getString(req.body.date, "Data", { max: 20 });
    const time = getString(req.body.time, "Horário", { max: 10 });
    const durationMinutes = getPositiveInteger(req.body.durationMinutes, "Duração", {
      min: 30,
      max: 240,
      fallback: 60
    });
    const cep = getCep(req.body.cep);
    const notes = getString(req.body.notes, "Observações", { required: false, max: 500 });

    const selectedPatientId =
      req.user.role === "secretary"
        ? getObjectIdLike(req.body.patientId, "Paciente")
        : String(req.user._id);

    if (req.user.role === "doctor") {
      throw httpError(403, "Médicos não podem solicitar agendamentos por este painel.");
    }

    const patient = await User.findById(selectedPatientId);
    if (!patient || patient.role !== "patient") {
      throw httpError(404, "Paciente não encontrado.");
    }

    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== "doctor") {
      throw httpError(404, "Médico não encontrado.");
    }

    const appointmentDate = buildAppointmentDate(date, time);
    if (Number.isNaN(appointmentDate.getTime())) {
      throw httpError(400, "Data ou horário inválido.");
    }

    await ensureAvailableSlot({ doctorName: doctor.name, appointmentDate, durationMinutes });

    const address = await getAddressByCep(cep);
    const weather = await getRainForecastForDate({
      city: address.city,
      date: appointmentDate
    });

    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: doctor._id,
      createdBy: req.user._id,
      patientName: patient.name,
      doctorName: doctor.name,
      specialty: doctor.specialty || getString(req.body.specialty, "Especialidade", { max: 120 }),
      appointmentDate,
      durationMinutes,
      cep: address.cep,
      address: {
        street: address.street,
        neighborhood: address.neighborhood,
        city: address.city,
        state: address.state
      },
      notes,
      weatherAlert: {
        ...weather,
        checkedAt: new Date()
      },
      status: req.user.role === "patient" ? "requested" : "scheduled"
    });

    res.status(201).json(formatAppointmentResponse(appointment));
  } catch (error) {
    next(error);
  }
}

// Lista consultas conforme o perfil logado.
export async function listAppointments(req, res, next) {
  try {
    let query = { patient: req.user._id };

    if (req.user.role === "secretary") {
      query = {};
    }

    if (req.user.role === "doctor") {
      query = { doctor: req.user._id };
    }

    const appointments = await Appointment.find(query).sort({ appointmentDate: 1 });
    res.json(appointments.map(formatAppointmentResponse));
  } catch (error) {
    next(error);
  }
}

// Atualiza status da consulta (secretaria/medico).
export async function updateAppointmentStatus(req, res, next) {
  try {
    const id = getObjectIdLike(req.params.id, "Consulta");
    const status = getString(req.body.status, "Status", { max: 20 });

    if (!["scheduled", "completed", "canceled"].includes(status)) {
      throw httpError(400, "Status inválido.");
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      throw httpError(404, "Consulta não encontrada.");
    }

    if (req.user.role === "doctor" && String(appointment.doctor) !== String(req.user._id)) {
      throw httpError(403, "Você só pode administrar suas próprias consultas.");
    }

    appointment.status = status;
    await appointment.save();

    res.json(formatAppointmentResponse(appointment));
  } catch (error) {
    next(error);
  }
}

// Lista pacientes para agendamento pela secretaria.
export async function listPatients(req, res, next) {
  try {
    const patients = await User.find({ role: "patient" }).select("name email phone");
    res.json(patients);
  } catch (error) {
    next(error);
  }
}

// Lista medicos disponiveis para agendamento.
export async function listDoctors(req, res, next) {
  try {
    const doctors = await User.find({ role: "doctor" }).select("name email phone specialty");
    res.json(doctors);
  } catch (error) {
    next(error);
  }
}
