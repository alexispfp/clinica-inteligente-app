import mongoose from "mongoose";

// Schema de consultas com referencia a paciente/medico.
const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    patientName: {
      type: String,
      required: true,
      trim: true
    },
    doctorName: {
      type: String,
      required: true,
      trim: true
    },
    specialty: {
      type: String,
      required: true,
      trim: true
    },
    appointmentDate: {
      type: Date,
      required: true
    },
    durationMinutes: {
      type: Number,
      default: 60
    },
    cep: {
      type: String,
      required: true
    },
    address: {
      street: String,
      neighborhood: String,
      city: String,
      state: String
    },
    notes: {
      type: String,
      default: ""
    },
    weatherAlert: {
      willRain: {
        type: Boolean,
        default: false
      },
      description: {
        type: String,
        default: ""
      },
      checkedAt: {
        type: Date
      }
    },
    status: {
      type: String,
      enum: ["requested", "scheduled", "completed", "canceled"],
      default: "requested"
    }
  },
  {
    timestamps: true
  }
);

// Indices para acelerar busca por medico e data.
appointmentSchema.index({ doctorName: 1, appointmentDate: 1 });
appointmentSchema.index({ doctor: 1, appointmentDate: 1 });

export const Appointment = mongoose.model("Appointment", appointmentSchema);
