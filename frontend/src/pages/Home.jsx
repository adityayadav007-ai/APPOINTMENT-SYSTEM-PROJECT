import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 lg:py-20">
      <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
        <div className="space-y-8">
          <span className="rounded-full bg-red-600/15 px-4 py-2 text-sm uppercase tracking-[0.4em] text-red-200">Trusted healthcare</span>
          <div className="space-y-5">
            <h1 className="text-5xl font-semibold leading-tight text-white">
              Book doctor appointments swiftly with a polished patient portal.
            </h1>
            <p className="max-w-xl text-lg text-slate-300">
              Connect with expert doctors, manage booking history, and receive updates in one sleek app designed for patients.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link to="/register" className="btn-primary">
              Create account
            </Link>
            <Link to="/about" className="btn-secondary">
              Learn more
            </Link>
          </div>
        </div>
        <div className="rounded-[40px] border border-white/10 bg-slate-950/80 p-8 shadow-glow">
          <div className="grid gap-4 sm:grid-cols-2">
            {['Doctor search', 'Secure login', 'Personal health records', 'Quick booking'].map((item) => (
              <div key={item} className="rounded-[32px] bg-slate-950/95 p-5 text-slate-300 shadow-lg shadow-black/20">
                <p className="text-sm uppercase tracking-[0.15em] text-slate-500">Feature</p>
                <p className="mt-3 text-lg font-semibold text-white">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-20 grid gap-8 lg:grid-cols-3">
        {[
          { title: 'Patient-first UX', description: 'Browse doctors and appointments with clear progress and friendly controls.' },
          { title: 'Safe logins', description: 'JWT auth keeps your health data secure and your session stable.' },
          { title: 'Modern support', description: 'Book appointments in seconds from your dashboard and track status.' },
        ].map((feature) => (
          <div key={feature.title} className="card-glow p-8">
            <p className="text-sm uppercase tracking-[0.2em] text-red-400">{feature.title}</p>
            <p className="mt-4 text-slate-300">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Home;
