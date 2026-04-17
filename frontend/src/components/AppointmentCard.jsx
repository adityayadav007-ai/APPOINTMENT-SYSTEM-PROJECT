const AppointmentCard = ({ appointment, onCancel }) => {
  return (
    <div className="card-glow p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-red-400">Appointment</p>
          <h3 className="mt-2 text-2xl font-semibold text-white">{appointment.doctorId?.name || appointment.patientId?.name}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.2em] ${appointment.status === 'accepted' ? 'bg-emerald-500/20 text-emerald-200' : appointment.status === 'rejected' ? 'bg-rose-500/20 text-rose-200' : 'bg-amber-500/20 text-amber-200'}`}>
            {appointment.status}
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-3 grid-cols-1 sm:grid-cols-3">
        <div className="rounded-3xl bg-white/5 p-4 text-sm text-slate-300">
          <span className="block text-xs uppercase tracking-[0.2em] text-slate-500">Date</span>
          <p className="mt-2 text-lg font-semibold text-white">{appointment.date}</p>
        </div>
        <div className="rounded-3xl bg-white/5 p-4 text-sm text-slate-300">
          <span className="block text-xs uppercase tracking-[0.2em] text-slate-500">Time</span>
          <p className="mt-2 text-lg font-semibold text-white">{appointment.time}</p>
        </div>
        <div className="rounded-3xl bg-white/5 p-4 text-sm text-slate-300">
          <span className="block text-xs uppercase tracking-[0.2em] text-slate-500">Doctor</span>
          <p className="mt-2 text-lg font-semibold text-white">{appointment.doctorId?.name || '—'}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {appointment.status === 'pending' && (
          <button onClick={() => onCancel(appointment._id)} className="btn-secondary">
            Cancel Request
          </button>
        )}
      </div>

      {appointment.prescription?.givenAt && (
        <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-emerald-400">Prescription from Doctor</p>
          {appointment.prescription.medicines && (
            <div className="mb-3">
              <p className="mb-1 text-xs text-slate-500">Medicines / Dosage</p>
              <p className="whitespace-pre-line text-sm text-white">{appointment.prescription.medicines}</p>
            </div>
          )}
          {appointment.prescription.instructions && (
            <div className="mb-3">
              <p className="mb-1 text-xs text-slate-500">Instructions</p>
              <p className="whitespace-pre-line text-sm text-slate-300">{appointment.prescription.instructions}</p>
            </div>
          )}
          {appointment.prescription.notes && (
            <div>
              <p className="mb-1 text-xs text-slate-500">Doctor's Notes</p>
              <p className="whitespace-pre-line text-sm italic text-slate-400">{appointment.prescription.notes}</p>
            </div>
          )}
          <p className="mt-3 text-xs text-slate-600">
            Issued: {new Date(appointment.prescription.givenAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;
