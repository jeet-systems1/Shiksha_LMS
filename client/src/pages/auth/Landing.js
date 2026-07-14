import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

/* ── Images ── */
const heroImages = [
  'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1600&q=80',
  'https://images.unsplash.com/photo-1588072432836-e10032774350?w=1600&q=80',
  'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1600&q=80',
  'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=1600&q=80',
];

const features = [
  { icon: '📚', title: 'Guardian-Controlled Content', desc: 'Parents and teachers create lessons, assign them, and track every step of the journey.', gradient: 'from-violet-500 to-purple-600' },
  { icon: '🎯', title: 'Practice & Quizzes', desc: 'Multiple-choice, true/false, and short-answer questions with instant feedback.', gradient: 'from-pink-500 to-rose-600' },
  { icon: '📊', title: 'Progress Tracking', desc: 'Beautiful dashboards showing time spent, accuracy, streaks, and weak topics.', gradient: 'from-blue-500 to-cyan-600' },
  { icon: '⏱️', title: 'Time Tracking', desc: 'Automatic session logging so guardians always know how long children studied.', gradient: 'from-emerald-500 to-teal-600' },
  { icon: '🌟', title: 'Positive Reinforcement', desc: 'Encouraging messages and scores — no rankings, no pressure, just growth.', gradient: 'from-amber-500 to-orange-600' },
  { icon: '🔑', title: 'Guardian Code System', desc: 'Students join with a simple code. No complex setup — ready in seconds.', gradient: 'from-indigo-500 to-blue-600' },
];

const steps = [
  { num: '01', role: 'Guardian', text: 'Register and get your unique guardian code.', color: 'from-blue-500 to-cyan-400' },
  { num: '02', role: 'Guardian', text: 'Create lessons with content and practice questions.', color: 'from-purple-500 to-pink-400' },
  { num: '03', role: 'Student', text: 'Register using the guardian code to link accounts.', color: 'from-green-500 to-emerald-400' },
  { num: '04', role: 'Student', text: 'Study lessons, answer questions, and track progress.', color: 'from-orange-500 to-yellow-400' },
];

const testimonials = [
  { quote: "My daughter went from dreading homework to asking for more lessons. The positive feedback makes all the difference.", name: "Priya Sharma", role: "Parent of a 9-year-old", avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80' },
  { quote: "As a teacher, I can finally track each student's progress without spreadsheets. It's a game changer.", name: "Rahul Mehta", role: "Primary School Teacher", avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80' },
  { quote: "I love the quizzes! They're fun and I get to see my score go up every day.", name: "Arjun, age 11", role: "Student", avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&q=80' },
];

/* ── Floating Orb (decorative blob) ── */
const Orb = ({ className, style }) => (
  <div
    className={`absolute rounded-full blur-3xl opacity-20 pointer-events-none ${className}`}
    style={style}
  />
);

/* ── Scroll-fade hook ── */
const useFadeIn = () => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold: 0.12 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
};

/* ── Tilt card ── */
const TiltCard = ({ children, className }) => {
  const ref = useRef(null);
  const onMove = (e) => {
    const card = ref.current;
    if (!card) return;
    const { left, top, width, height } = card.getBoundingClientRect();
    const x = ((e.clientX - left) / width - 0.5) * 14;
    const y = ((e.clientY - top) / height - 0.5) * -14;
    card.style.transform = `perspective(800px) rotateX(${y}deg) rotateY(${x}deg) translateY(-6px)`;
  };
  const onLeave = () => { if (ref.current) ref.current.style.transform = ''; };
  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave}
      className={`transition-transform duration-300 ${className}`}
      style={{ willChange: 'transform' }}>
      {children}
    </div>
  );
};

/* ── Animated counter ── */
const Counter = ({ target, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const [ref, visible] = useFadeIn();
  useEffect(() => {
    if (!visible) return;
    const isInf = target === '∞';
    if (isInf) { setCount('∞'); return; }
    let start = 0;
    const step = Math.ceil(parseInt(target) / 40);
    const t = setInterval(() => {
      start += step;
      if (start >= parseInt(target)) { setCount(target); clearInterval(t); }
      else setCount(start);
    }, 30);
    return () => clearInterval(t);
  }, [visible, target]);
  return <span ref={ref}>{count}{suffix}</span>;
};

/* ── Hero Slideshow ── */
const HeroSlideshow = () => {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setCurrent((p) => (p + 1) % heroImages.length), 5000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="absolute inset-0 overflow-hidden">
      {heroImages.map((src, i) => (
        <div key={src} className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: i === current ? 1 : 0 }}>
          <img src={src} alt="students learning" className="w-full h-full object-cover" loading={i === 0 ? 'eager' : 'lazy'} />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30" />
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {heroImages.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)}
            className={`h-2 rounded-full transition-all duration-300 ${i === current ? 'bg-white w-6' : 'bg-white/50 w-2'}`} />
        ))}
      </div>
    </div>
  );
};

/* ── Main Component ── */
const Landing = () => {
  const [featRef, featVisible] = useFadeIn();
  const [whyRef, whyVisible] = useFadeIn();
  const [stepsRef, stepsVisible] = useFadeIn();
  const [testRef, testVisible] = useFadeIn();

  return (
    <div className="min-h-screen font-guardian overflow-x-hidden" style={{ background: '#f8f7ff' }}>

      {/* ── Inline keyframes ── */}
      <style>{`
        @keyframes blob { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(30px,-20px) scale(1.1)} 66%{transform:translate(-20px,20px) scale(0.95)} }
        @keyframes floatY { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes shimmer { 0%{background-position:200% center} 100%{background-position:-200% center} }
        @keyframes gradientShift { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(32px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin-slow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .animate-blob { animation: blob 8s ease-in-out infinite; }
        .animate-blob-delay { animation: blob 10s ease-in-out infinite 2s; }
        .animate-blob-delay2 { animation: blob 12s ease-in-out infinite 4s; }
        .animate-float { animation: floatY 4s ease-in-out infinite; }
        .animate-fade-up { animation: fadeUp 0.7s ease forwards; }
        .stagger-1 { animation-delay: 0.1s; opacity: 0; }
        .stagger-2 { animation-delay: 0.2s; opacity: 0; }
        .stagger-3 { animation-delay: 0.3s; opacity: 0; }
        .stagger-4 { animation-delay: 0.4s; opacity: 0; }
        .stagger-5 { animation-delay: 0.5s; opacity: 0; }
        .stagger-6 { animation-delay: 0.6s; opacity: 0; }
        .gradient-text-animate {
          background: linear-gradient(270deg, #a855f7, #ec4899, #f59e0b, #a855f7);
          background-size: 300% 300%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: gradientShift 4s ease infinite;
        }
        .mesh-bg {
          background-color: #f8f7ff;
          background-image:
            radial-gradient(at 20% 20%, rgba(168,85,247,0.12) 0px, transparent 50%),
            radial-gradient(at 80% 10%, rgba(236,72,153,0.10) 0px, transparent 50%),
            radial-gradient(at 50% 80%, rgba(99,102,241,0.10) 0px, transparent 50%),
            radial-gradient(at 90% 70%, rgba(245,158,11,0.08) 0px, transparent 50%);
        }
        .glass-card {
          background: rgba(255,255,255,0.7);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255,255,255,0.9);
          box-shadow: 0 8px 32px rgba(168,85,247,0.08), 0 2px 8px rgba(0,0,0,0.04);
        }
        .spin-slow { animation: spin-slow 20s linear infinite; }
      `}</style>

      {/* ── NAV ── */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-md border-b border-purple-100/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-2xl animate-float inline-block">🎓</span>
            <span className="text-xl font-extrabold gradient-text-animate">Shiksha</span>
          </div>
          <div className="flex items-center space-x-3">
            <Link to="/login" className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-purple-600 transition-colors">Sign In</Link>
            <Link to="/register" className="px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-pink-500 rounded-full hover:opacity-90 transition-opacity shadow-md hover:shadow-purple-300 hover:shadow-lg transition-shadow">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center">
        <HeroSlideshow />
        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-16 w-full">
          <div className="max-w-2xl">
            <span className="inline-block px-4 py-1.5 mb-6 text-xs font-bold tracking-widest uppercase text-purple-300 bg-purple-900/40 backdrop-blur-sm rounded-full border border-purple-500/30">
              Stress-Free Learning Platform
            </span>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-tight mb-6 drop-shadow-lg">
              Learning that{' '}
              <span className="bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 bg-clip-text text-transparent">
                inspires
              </span>
              ,<br />not pressurises
            </h1>
            <p className="text-xl text-gray-200 mb-10 leading-relaxed max-w-xl">
              A guardian-controlled platform where children learn at their own pace,
              practice with confidence, and grow every single day.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/register" className="px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-purple-600 to-pink-500 rounded-2xl hover:opacity-90 transition-all shadow-2xl hover:-translate-y-0.5 transform text-center">
                Start for Free 🚀
              </Link>
              <Link to="/login" className="px-8 py-4 text-lg font-bold text-white bg-white/20 backdrop-blur-sm border border-white/40 rounded-2xl hover:bg-white/30 transition-all text-center">
                Sign In →
              </Link>
            </div>
            <div className="mt-14 flex flex-wrap gap-8">
              {[{ val: '100', suffix: '%', label: 'Free to use' }, { val: '2', suffix: ' roles', label: 'Guardian & Student' }, { val: '∞', suffix: '', label: 'Lessons & Quizzes' }].map((s) => (
                <div key={s.label} className="text-center">
                  <div className="text-3xl font-extrabold text-yellow-300">
                    <Counter target={s.val} suffix={s.suffix} />
                  </div>
                  <div className="text-sm text-gray-300 mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES — mesh bg + glass cards ── */}
      <section className="relative py-28 px-6 mesh-bg overflow-hidden">
        {/* Decorative animated blobs */}
        <Orb className="w-96 h-96 bg-purple-400 animate-blob top-10 -left-20" />
        <Orb className="w-80 h-80 bg-pink-400 animate-blob-delay top-1/2 -right-16" />
        <Orb className="w-64 h-64 bg-blue-400 animate-blob-delay2 bottom-10 left-1/3" />

        {/* Decorative spinning ring */}
        <div className="absolute top-20 right-20 w-32 h-32 rounded-full border-4 border-dashed border-purple-200 spin-slow opacity-40 pointer-events-none" />
        <div className="absolute bottom-20 left-20 w-20 h-20 rounded-full border-4 border-dashed border-pink-200 spin-slow opacity-40 pointer-events-none" style={{ animationDirection: 'reverse' }} />

        <div className="max-w-6xl mx-auto relative z-10" ref={featRef}>
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 mb-4 text-xs font-bold tracking-widest uppercase text-purple-600 bg-purple-100 rounded-full">
              ✦ Features ✦
            </span>
            <h2 className={`text-4xl font-extrabold text-gray-900 mb-4 ${featVisible ? 'animate-fade-up stagger-1' : 'opacity-0'}`}>
              Everything you need to{' '}
              <span className="gradient-text-animate">teach & learn</span>
            </h2>
            <p className={`text-lg text-gray-500 max-w-xl mx-auto ${featVisible ? 'animate-fade-up stagger-2' : 'opacity-0'}`}>
              Built for parents, teachers, and students who believe learning should be joyful.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <TiltCard key={f.title}
                className={featVisible ? `animate-fade-up stagger-${Math.min(i + 1, 6)}` : 'opacity-0'}>
                <div className="glass-card rounded-3xl p-7 h-full group cursor-default hover:border-purple-200 transition-colors">
                  {/* Icon badge */}
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.gradient} flex items-center justify-center text-3xl mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    {f.icon}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-gray-500 leading-relaxed text-sm">{f.desc}</p>
                  {/* Bottom accent line */}
                  <div className={`mt-5 h-1 w-10 rounded-full bg-gradient-to-r ${f.gradient} group-hover:w-full transition-all duration-500`} />
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* ── SPLIT SECTION ── */}
      <section className="relative py-28 px-6 overflow-hidden" style={{ background: 'linear-gradient(135deg, #fdf4ff 0%, #f0f9ff 50%, #fdf4ff 100%)' }}>
        <Orb className="w-72 h-72 bg-indigo-300 animate-blob top-0 right-0" />
        <Orb className="w-56 h-56 bg-amber-300 animate-blob-delay2 bottom-0 left-0" />

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10" ref={whyRef}>
          {/* Photo collage */}
          <div className={`relative ${whyVisible ? 'animate-fade-up stagger-1' : 'opacity-0'}`}>
            <div className="grid grid-cols-2 gap-4">
              <img src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&q=80" alt="kids learning" className="rounded-3xl w-full h-56 object-cover shadow-xl hover:scale-105 transition-transform duration-300" />
              <img src="https://images.unsplash.com/photo-1588072432836-e10032774350?w=400&q=80" alt="student writing" className="rounded-3xl w-full h-56 object-cover shadow-xl mt-8 hover:scale-105 transition-transform duration-300" />
              <img src="https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=400&q=80" alt="girl reading" className="rounded-3xl w-full h-56 object-cover shadow-xl -mt-4 hover:scale-105 transition-transform duration-300" />
              <img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?w=400&q=80" alt="classroom" className="rounded-3xl w-full h-56 object-cover shadow-xl mt-4 hover:scale-105 transition-transform duration-300" />
            </div>
            {/* Floating badge */}
            <div className="absolute -bottom-4 -right-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-2xl px-6 py-4 shadow-2xl animate-float">
              <div className="text-3xl font-extrabold">4.9 ⭐</div>
              <div className="text-sm opacity-90">Loved by families</div>
            </div>
            {/* Decorative dot grid */}
            <div className="absolute -top-6 -left-6 w-24 h-24 opacity-30 pointer-events-none"
              style={{ backgroundImage: 'radial-gradient(circle, #a855f7 1px, transparent 1px)', backgroundSize: '8px 8px' }} />
          </div>

          {/* Text */}
          <div className={whyVisible ? 'animate-fade-up stagger-2' : 'opacity-0'}>
            <span className="inline-block px-3 py-1 text-xs font-bold tracking-widest uppercase text-purple-700 bg-purple-100 rounded-full mb-4">
              Why Shiksha?
            </span>
            <h2 className="text-4xl font-extrabold text-gray-900 mb-6 leading-tight">
              Learning without the{' '}
              <span className="gradient-text-animate">stress of rankings</span>
            </h2>
            <p className="text-gray-600 text-lg leading-relaxed mb-8">
              Most platforms focus on competition. We focus on <strong>consistency</strong>.
              Children learn better when they feel safe to make mistakes and try again.
            </p>
            <div className="space-y-4">
              {[['🎯', 'No leaderboards — only personal growth'], ['💬', 'Instant, encouraging feedback on every answer'], ['📈', 'Guardians see progress, not just scores'], ['🔒', 'Safe, private, and fully guardian-controlled']].map(([icon, text], idx) => (
                <div key={text} className={`flex items-center gap-3 glass-card rounded-xl px-5 py-3 ${whyVisible ? `animate-fade-up stagger-${idx + 3}` : 'opacity-0'}`}>
                  <span className="text-2xl">{icon}</span>
                  <span className="text-gray-700 font-medium">{text}</span>
                </div>
              ))}
            </div>
            <Link to="/register" className="inline-block mt-8 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-2xl hover:opacity-90 transition-all shadow-lg hover:shadow-purple-300 hover:-translate-y-0.5 transform">
              Get Started Free →
            </Link>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="relative py-28 px-6 mesh-bg overflow-hidden">
        <Orb className="w-80 h-80 bg-emerald-300 animate-blob -top-10 left-1/2" />
        <Orb className="w-60 h-60 bg-rose-300 animate-blob-delay2 bottom-0 right-10" />

        <div className="max-w-4xl mx-auto relative z-10" ref={stepsRef}>
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 mb-4 text-xs font-bold tracking-widest uppercase text-emerald-600 bg-emerald-100 rounded-full">
              ✦ Simple Setup ✦
            </span>
            <h2 className={`text-4xl font-extrabold text-gray-900 mb-4 ${stepsVisible ? 'animate-fade-up stagger-1' : 'opacity-0'}`}>
              How it works
            </h2>
            <p className={`text-lg text-gray-500 ${stepsVisible ? 'animate-fade-up stagger-2' : 'opacity-0'}`}>
              Up and running in under 5 minutes.
            </p>
          </div>

          {/* Timeline */}
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-7 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-400 via-purple-400 to-orange-400 opacity-30 hidden sm:block" />
            <div className="space-y-5">
              {steps.map((s, i) => (
                <div key={s.num}
                  className={`flex items-start gap-6 glass-card rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:-translate-x-1 ${stepsVisible ? `animate-fade-up stagger-${i + 3}` : 'opacity-0'}`}>
                  <div className={`flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white font-extrabold text-lg shadow-lg`}>
                    {s.num}
                  </div>
                  <div className="flex-1">
                    <span className={`inline-block px-2 py-0.5 text-xs font-bold rounded-full mb-1 ${s.role === 'Guardian' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                      {s.role}
                    </span>
                    <p className="text-gray-800 font-medium text-lg">{s.text}</p>
                  </div>
                  <span className="text-2xl">{['🛡️', '✏️', '🔗', '📈'][i]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="relative py-28 px-6 overflow-hidden" style={{ background: 'linear-gradient(135deg, #fffbf0 0%, #fdf4ff 50%, #f0f9ff 100%)' }}>
        <Orb className="w-96 h-96 bg-yellow-300 animate-blob-delay top-0 -right-20 opacity-15" />
        <Orb className="w-72 h-72 bg-purple-400 animate-blob bottom-0 -left-20 opacity-15" />

        <div className="max-w-6xl mx-auto relative z-10" ref={testRef}>
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 mb-4 text-xs font-bold tracking-widest uppercase text-pink-600 bg-pink-100 rounded-full">
              ✦ Testimonials ✦
            </span>
            <h2 className={`text-4xl font-extrabold text-gray-900 mb-4 ${testVisible ? 'animate-fade-up stagger-1' : 'opacity-0'}`}>
              What families say
            </h2>
            <p className={`text-lg text-gray-500 ${testVisible ? 'animate-fade-up stagger-2' : 'opacity-0'}`}>
              Real stories from real learners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <TiltCard key={t.name}
                className={testVisible ? `animate-fade-up stagger-${i + 3}` : 'opacity-0'}>
                <div className="glass-card rounded-3xl p-8 h-full hover:border-purple-200 transition-colors">
                  {/* Stars */}
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, j) => <span key={j} className="text-amber-400 text-lg">★</span>)}
                  </div>
                  <p className="text-gray-700 leading-relaxed mb-6 italic">"{t.quote}"</p>
                  <div className="flex items-center gap-3">
                    <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full object-cover border-2 border-purple-200" />
                    <div>
                      <div className="font-bold text-gray-900 text-sm">{t.name}</div>
                      <div className="text-xs text-gray-500">{t.role}</div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto relative overflow-hidden rounded-3xl shadow-2xl">
          <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1400&q=80" alt="students collaborating" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-purple-900/90 via-purple-800/80 to-pink-800/70" />
          {/* Animated orbs inside CTA */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-purple-400 rounded-full blur-3xl opacity-20 animate-blob" />
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-pink-400 rounded-full blur-3xl opacity-20 animate-blob-delay" />
          <div className="relative z-10 text-center py-20 px-8">
            <div className="text-6xl mb-6 animate-float inline-block">🌟</div>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">
              Ready to start the journey?
            </h2>
            <p className="text-purple-100 text-lg mb-8 max-w-xl mx-auto">
              Join thousands of families making learning a daily habit — stress-free and fun.
            </p>
            <Link to="/register" className="inline-block px-10 py-4 text-lg font-bold text-purple-700 bg-white rounded-2xl hover:bg-purple-50 transition-colors shadow-xl hover:shadow-2xl hover:-translate-y-1 transform">
              Create Free Account →
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="py-10 px-6 border-t border-purple-100/60 text-center text-sm text-gray-400" style={{ background: '#f8f7ff' }}>
        <div className="flex items-center justify-center space-x-2 mb-2">
          <span className="text-xl animate-float inline-block">🎓</span>
          <span className="font-bold gradient-text-animate">Shiksha</span>
        </div>
        <p>© {new Date().getFullYear()} Shiksha Learning Platform. Built with ❤️ for learners everywhere.</p>
        <div className="mt-3 flex justify-center gap-6 text-xs">
          <Link to="/login" className="hover:text-purple-600 transition-colors">Sign In</Link>
          <Link to="/register" className="hover:text-purple-600 transition-colors">Register</Link>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
