import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

// ─── Symptom → specialization knowledge base ─────────────────────────────────
const SYMPTOM_MAP = [
  {
    keywords: ['heart', 'chest pain', 'palpitation', 'cardiac', 'blood pressure', 'hypertension', 'shortness of breath'],
    specialization: 'Cardiologist',
    info: 'Heart-related symptoms such as chest pain, palpitations or high blood pressure should be evaluated by a Cardiologist. Avoid strenuous activity and seek prompt medical attention.',
  },
  {
    keywords: ['skin', 'rash', 'acne', 'eczema', 'allergy', 'itching', 'psoriasis', 'dermatitis', 'hives'],
    specialization: 'Dermatologist',
    info: 'Skin conditions like rashes, acne or eczema are treated by a Dermatologist. Avoid scratching and keep the area clean and moisturised.',
  },
  {
    keywords: ['tooth', 'teeth', 'gum', 'dental', 'cavity', 'toothache', 'mouth', 'jaw', 'wisdom'],
    specialization: 'Dentist',
    info: 'Dental problems such as toothache, cavities or gum disease require a Dentist. Rinse with warm salt water for temporary relief.',
  },
  {
    keywords: ['bone', 'joint', 'fracture', 'sprain', 'knee', 'back pain', 'spine', 'ortho', 'arthritis', 'shoulder', 'hip'],
    specialization: 'Orthopedic',
    info: 'Bone and joint problems including fractures, arthritis or back pain are managed by an Orthopedic specialist. Rest and avoid putting weight on the affected area.',
  },
  {
    keywords: ['eye', 'vision', 'blur', 'cataract', 'glaucoma', 'retina', 'optic', 'glasses', 'conjunctivitis'],
    specialization: 'Ophthalmologist',
    info: 'Eye issues such as blurry vision, cataracts or conjunctivitis are treated by an Ophthalmologist. Avoid rubbing your eyes.',
  },
  {
    keywords: ['ear', 'nose', 'throat', 'hearing', 'tonsil', 'sinusitis', 'ent', 'nasal', 'tinnitus', 'cold', 'cough', 'hoarse'],
    specialization: 'ENT',
    info: 'Ear, nose and throat problems including sinusitis, tonsillitis or hearing loss are treated by an ENT specialist. Stay hydrated and avoid irritants.',
  },
  {
    keywords: ['headache', 'migraine', 'seizure', 'nerve', 'brain', 'neuro', 'memory', 'dizziness', 'stroke', 'numbness', 'tingling'],
    specialization: 'Neurologist',
    info: 'Neurological symptoms such as migraines, seizures or numbness should be assessed by a Neurologist. Rest in a quiet, dark room for migraine relief.',
  },
  {
    keywords: ['child', 'baby', 'infant', 'kid', 'pediatric', 'fever child', 'vaccination', 'growth'],
    specialization: 'Pediatrician',
    info: 'Health concerns for infants and children are handled by a Pediatrician. Keep the child hydrated and monitor temperature closely.',
  },
  {
    keywords: ['stomach', 'gastro', 'diarrhea', 'constipation', 'liver', 'acidity', 'ulcer', 'nausea', 'vomiting', 'ibs', 'bloating', 'abdomen'],
    specialization: 'Gastroenterologist',
    info: 'Digestive issues like acidity, IBS or liver problems are managed by a Gastroenterologist. Stay hydrated and avoid spicy or greasy food.',
  },
  {
    keywords: ['diabetes', 'thyroid', 'hormone', 'endocrine', 'insulin', 'sugar', 'obesity', 'weight gain', 'metabolism'],
    specialization: 'Endocrinologist',
    info: 'Hormonal and metabolic conditions such as diabetes or thyroid disorders are managed by an Endocrinologist. Monitor blood sugar levels and follow prescribed diet plans.',
  },
  {
    keywords: ['mental', 'anxiety', 'depression', 'stress', 'panic', 'mood', 'psychiatry', 'insomnia', 'sleep', 'ocd', 'trauma'],
    specialization: 'Psychiatrist',
    info: 'Mental health concerns including anxiety, depression or sleep disorders are treated by a Psychiatrist. Reach out to a trusted person and seek support promptly.',
  },
  {
    keywords: ['lungs', 'breathing', 'asthma', 'bronchitis', 'pulmon', 'copd', 'wheeze', 'pneumonia', 'tuberculosis', 'tb'],
    specialization: 'Pulmonologist',
    info: 'Respiratory issues like asthma, bronchitis or COPD are managed by a Pulmonologist. Avoid smoke and allergens, and use prescribed inhalers.',
  },
  {
    keywords: ['kidney', 'urine', 'urinary', 'renal', 'bladder', 'nephro', 'dialysis', 'uti', 'prostate'],
    specialization: 'Nephrologist',
    info: 'Kidney and urinary tract conditions including UTIs, kidney stones or chronic kidney disease are treated by a Nephrologist. Drink plenty of water.',
  },
  {
    keywords: ['gynecology', 'pregnancy', 'menstrual', 'period', 'uterus', 'ovary', 'pcod', 'pcos', 'cervix', 'women'],
    specialization: 'Gynecologist',
    info: 'Women\'s health issues including menstrual disorders, pregnancy care or PCOS are managed by a Gynecologist.',
  },
  {
    keywords: ['fever', 'flu', 'cold', 'fatigue', 'weakness', 'viral', 'infection', 'general', 'body pain', 'malaria', 'typhoid'],
    specialization: 'General Physician',
    info: 'General symptoms like fever, flu or body pain are assessed by a General Physician. Rest well, stay hydrated and monitor your temperature.',
  },
];

// ─── Match symptoms in message → best specialization ─────────────────────────
const detectSymptom = (text) => {
  const lower = text.toLowerCase();
  let best = null;
  let bestScore = 0;
  for (const entry of SYMPTOM_MAP) {
    const score = entry.keywords.filter((k) => lower.includes(k)).length;
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  return bestScore > 0 ? best : null;
};

// ─── Fetch doctors from backend (public endpoint) ────────────────────────────
const fetchDoctors = async () => {
  try {
    const res = await api.get('/doctors');
    const data = res.data;
    return Array.isArray(data) ? data : Array.isArray(data.doctors) ? data.doctors : [];
  } catch {
    return [];
  }
};

// ─── Bot response generator ──────────────────────────────────────────────────
const generateBotReply = async (userText) => {
  const symptom = detectSymptom(userText);

  if (!symptom) {
    return {
      text: "I'm here to help! Could you describe your symptoms in a bit more detail? For example: headache, chest pain, skin rash, tooth pain, etc.",
      doctors: [],
    };
  }

  const allDoctors = await fetchDoctors();
  const spec = symptom.specialization.toLowerCase();
  const matched = allDoctors.filter((d) => {
    const s = (d.specialization || '').toLowerCase();
    return s.includes(spec) || spec.includes(s.split(' ')[0]);
  });

  // Fallback: general physician if no specialist found
  const fallback = allDoctors.filter((d) =>
    (d.specialization || '').toLowerCase().includes('general')
  );

  const recommended = matched.length > 0 ? matched.slice(0, 3) : fallback.slice(0, 3);

  return {
    text: symptom.info,
    specialization: symptom.specialization,
    doctors: recommended,
  };
};

// ─── Chatbot component ───────────────────────────────────────────────────────
const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'bot',
      text: "Hi! I'm your health assistant. Describe your symptoms and I'll suggest which specialist you should see along with available doctors.",
    },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || thinking) return;
    setInput('');

    const userMsg = { id: Date.now(), from: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setThinking(true);

    const reply = await generateBotReply(text);

    const botMsg = {
      id: Date.now() + 1,
      from: 'bot',
      text: reply.text,
      specialization: reply.specialization,
      doctors: reply.doctors || [],
    };
    setMessages((prev) => [...prev, botMsg]);
    setThinking(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-red-600 shadow-lg shadow-red-900/50 transition hover:bg-red-500 focus:outline-none"
        aria-label="Open health chatbot"
      >
        {open ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        )}
      </button>
      {/* Chat pulse ring */}
      {!open && (
        <span className="fixed bottom-6 right-6 z-40 h-14 w-14 animate-ping rounded-full bg-red-600/30 pointer-events-none" />
      )}

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 flex w-[360px] max-w-[calc(100vw-2rem)] flex-col rounded-[28px] border border-white/10 bg-slate-950/95 shadow-2xl shadow-black/60 backdrop-blur-xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-white/10 bg-slate-900/80 px-5 py-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Health Assistant</p>
              <p className="text-xs text-emerald-400">● Online</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4" style={{ maxHeight: '380px' }}>
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] space-y-3 ${msg.from === 'user' ? '' : ''}`}>
                  {/* Bubble */}
                  <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.from === 'user'
                      ? 'bg-red-600/80 text-white'
                      : 'bg-slate-800/80 text-slate-200'
                  }`}>
                    {msg.text}
                  </div>

                  {/* Specialization badge */}
                  {msg.specialization && (
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs text-emerald-300">
                        Recommended: {msg.specialization}
                      </span>
                    </div>
                  )}

                  {/* Doctor cards */}
                  {msg.doctors && msg.doctors.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs uppercase tracking-[0.15em] text-slate-500">Available Doctors</p>
                      {msg.doctors.map((doc) => {
                        const docId = doc._id || doc.userId?._id || doc.userId;
                        const docName = doc.userId?.name || doc.name || 'Unknown';
                        const spec = doc.specialization || '';
                        const hospital = doc.hospital || '';
                        const fees = doc.fees ? `₹${doc.fees}` : '';
                        const contact = doc.contactNo || '';
                        return (
                          <div key={docId} className="rounded-2xl border border-white/10 bg-slate-900/80 p-3 text-sm">
                            <p className="font-semibold text-white">{docName}</p>
                            <p className="text-xs text-red-400">{spec}</p>
                            {hospital && <p className="mt-1 text-xs text-slate-400">{hospital}</p>}
                            <div className="mt-1 flex flex-wrap gap-2 text-xs text-slate-400">
                              {fees && <span>{fees} / visit</span>}
                              {contact && <span>📞 {contact}</span>}
                            </div>
                            {docId && (
                              <button
                                onClick={() => { navigate(`/doctors/${docId}`); setOpen(false); }}
                                className="mt-2 rounded-xl bg-red-600/20 px-3 py-1 text-xs text-red-300 transition hover:bg-red-600/40"
                              >
                                View profile & book
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* No doctors fallback */}
                  {msg.doctors && msg.doctors.length === 0 && msg.from === 'bot' && msg.specialization && (
                    <p className="text-xs text-slate-500">No {msg.specialization} registered yet. Please check back later or browse all doctors.</p>
                  )}
                </div>
              </div>
            ))}

            {thinking && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-slate-800/80 px-4 py-3">
                  <span className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '0ms' }} />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '150ms' }} />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '300ms' }} />
                  </span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-white/10 px-4 py-3">
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-800/80 px-4 py-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Describe your symptoms..."
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                onClick={send}
                disabled={!input.trim() || thinking}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-600 text-white transition hover:bg-red-500 disabled:opacity-40"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </div>
            <p className="mt-2 text-center text-xs text-slate-600">For emergencies, please call 112 immediately.</p>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
