const About = () => {
  return (
    <section className="mx-auto max-w-7xl px-5 py-14 lg:py-20">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div className="space-y-6">
          <p className="text-sm uppercase tracking-[0.3em] text-red-400">About the platform</p>
          <h2 className="text-4xl font-semibold text-white">A smarter way to connect patients and doctors.</h2>
          <p className="text-lg leading-8 text-slate-300">
            Our patient portal is designed for fast booking, clear medical support workflows, and easy appointment management.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              'Verified professionals',
              'Secure patient data',
              'Appointment reminders',
              'Fast search filters',
            ].map((item) => (
              <div key={item} className="rounded-3xl bg-slate-950/80 p-5 text-slate-300">
                <h3 className="text-lg font-semibold text-white">{item}</h3>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-6">
          {[
            { title: 'Our mission', body: 'Deliver a premium, easy-to-use healthcare booking experience for every patient.' },
            { title: 'Our values', body: 'Trust, clarity, and loyalty are built into every view and interaction.' },
          ].map((item) => (
            <div key={item.title} className="card-glow p-8">
              <p className="text-sm uppercase tracking-[0.2em] text-red-400">{item.title}</p>
              <p className="mt-4 text-slate-300">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
