const DoctorCard = ({ doctor, onView }) => {
  const userId = doctor.userId?._id;
  const name = doctor.userId?.name || doctor.name || 'Unknown Doctor';

  return (
    <div className="card-glow card-hover p-6" onClick={() => userId && onView(userId)}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-red-400">Doctor</p>
          <h3 className="mt-2 text-2xl font-semibold text-white">{name}</h3>
        </div>
        <div className="rounded-3xl bg-white/5 px-4 py-2 text-sm text-slate-200">{doctor.specialization}</div>
      </div>
      <p className="mt-4 text-slate-300 line-clamp-3">{doctor.bio || 'Expert care and personalised appointments for your health needs.'}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="btn-secondary" onClick={(e) => { e.stopPropagation(); userId && onView(userId); }}>
          View Profile
        </button>
      </div>
    </div>
  );
};

export default DoctorCard;
