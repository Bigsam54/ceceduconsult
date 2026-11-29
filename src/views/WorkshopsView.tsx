import React, { useState } from 'react';
import { Workshop } from '../types';
import { useWorkshops } from '../hooks/useWorkshops';
import { WorkshopRequestModal } from '../components/WorkshopRequestModal';
import { workshopPriceLabel, hasSeatLimit, isSoldOut, isFreeWorkshop } from '../utils/workshopDisplay';
import { WORKSHOP_TOPIC_GROUPS, WORKSHOP_CONTACT_NUMBERS } from '../data/workshopTopics';
import {
  Calendar,
  MapPin,
  Ticket,
  Sparkles,
  GraduationCap,
  ArrowRight,
  BookOpenCheck,
  School,
  Plus,
  Phone,
  CalendarClock,
  Clock,
  Lock,
  Users
} from 'lucide-react';

interface WorkshopsViewProps {
  onRegisterWorkshop: (workshop: Workshop) => void;
}

export const WorkshopsView: React.FC<WorkshopsViewProps> = ({ onRegisterWorkshop }) => {
  const { workshops, loading } = useWorkshops();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestTopic, setRequestTopic] = useState<string | null>(null);

  // Filters come from the workshops the admin has actually published
  const categories = ['All', ...Array.from(new Set(workshops.map((w) => w.category).filter(Boolean)))];

  const openRequest = (topic: string | null = null) => {
    setRequestTopic(topic);
    setRequestOpen(true);
  };

  const filteredWorkshops = selectedCategory === 'All'
    ? workshops
    : workshops.filter(w => w.category === selectedCategory);

  // Open workshops are listed first; closed ones follow under "Past Workshops"
  const openWorkshops = filteredWorkshops.filter((w) => !w.isClosed);
  const closedWorkshops = filteredWorkshops.filter((w) => w.isClosed);
  const totalAttended = workshops.reduce((sum, w) => sum + (w.isClosed ? w.attendeesCount : 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 sm:space-y-12">

      {/* Banner */}
      <div className="relative bg-slate-950 text-white rounded-3xl p-6 sm:p-10 lg:p-12 border border-[#2ac0db]/20 shadow-2xl space-y-3 sm:space-y-4 overflow-hidden">
        <div className="absolute inset-0 z-0 select-none pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1573164574397-dd250bc8a598?auto=format&fit=crop&w=2000&q=80"
            alt="Educators collaborating at a CEC professional development workshop"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center filter brightness-90 contrast-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/55 to-slate-950/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 space-y-3 sm:space-y-4">
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white">
            Educators Workshops
          </h1>
          <p className="text-slate-300 text-sm sm:text-base md:text-lg max-w-2xl leading-relaxed">
            Interactive workshops and masterclasses for educators and school leaders. Earn CEC Professional Development certificates and master modern early childhood methods.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              onClick={() => openRequest()}
              className="px-5 py-3 bg-[#fa7b2d] hover:bg-[#e66b1d] text-white font-bold text-sm rounded-xl shadow-lg shadow-[#fa7b2d]/25 flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Request a Workshop
            </button>
            <a href="#workshop-topics" className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-xl border border-white/20 flex items-center gap-2">
              View all topics
            </a>
          </div>
        </div>
      </div>

      {/* Category Chips */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-slate-500 text-xs sm:text-sm font-bold uppercase tracking-wide">Upcoming workshops</p>
        <button
          onClick={() => openRequest()}
          className="self-start sm:self-auto px-4 py-2.5 bg-white hover:bg-[#126373]/5 text-[#126373] font-bold text-xs sm:text-sm rounded-xl border-2 border-[#126373]/30 flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Request a Workshop for your school or yourself
        </button>
      </div>
      {categories.length > 2 && (
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#2ac0db] text-slate-950 shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
      )}

      {loading && (
        <p className="text-center text-sm text-slate-500 font-semibold py-8">Loading workshops...</p>
      )}

      {!loading && openWorkshops.length === 0 && (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-8 sm:p-10 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#126373]/10 text-[#126373] flex items-center justify-center mx-auto">
            <CalendarClock className="w-7 h-7" />
          </div>
          <h3 className="text-lg sm:text-xl font-heading font-bold text-slate-900">New workshops are being scheduled</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Check back soon, or request a workshop for your school or for yourself on any of the topics below.
          </p>
          <button
            onClick={() => openRequest()}
            className="px-5 py-3 bg-[#126373] hover:bg-[#0e4f5c] text-white font-bold text-sm rounded-xl inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Request a Workshop
          </button>
        </div>
      )}

      {/* Workshop Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
        {[...openWorkshops, ...closedWorkshops].map((wk, i, all) => (
          <React.Fragment key={wk.id}>
          {/* Past workshops: closed by the admin, showing how many people attended */}
          {wk.isClosed && !all[i - 1]?.isClosed && (
            <div className="col-span-full flex flex-col sm:flex-row sm:items-end justify-between gap-2 pt-4 sm:pt-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-slate-900">Past Workshops</h2>
                <p className="text-sm text-slate-500">These workshops have taken place and are now closed.</p>
              </div>
              {totalAttended > 0 && (
                <p className="inline-flex self-start sm:self-auto items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#126373]/10 text-[#126373] text-xs sm:text-sm font-extrabold">
                  <Users className="w-4 h-4" /> {totalAttended.toLocaleString()} participants so far
                </p>
              )}
            </div>
          )}
          <div
            className={`bg-white rounded-2xl border shadow-2xs transition-all overflow-hidden flex flex-col group ${
              wk.isClosed ? 'border-slate-200' : 'border-slate-200/90 hover:shadow-lg hover:border-[#2ac0db]'
            }`}
          >
            {/* Flyer on top: fills the frame (click for the full flyer), or a branded panel when there is no image */}
            <a
              href={wk.image || undefined}
              target="_blank"
              rel="noopener noreferrer"
              className={`relative block aspect-square overflow-hidden ${wk.image ? 'bg-slate-100' : 'bg-gradient-to-br from-slate-950 to-[#0d3842] pointer-events-none'}`}
              title={wk.image ? 'Open the full flyer' : undefined}
            >
              {wk.image ? (
                <img
                  src={wk.image}
                  alt={`${wk.title} flyer`}
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03] ${wk.isClosed ? 'grayscale-[35%]' : ''}`}
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-white">
                  <GraduationCap className="w-20 h-20 opacity-15" />
                </span>
              )}

              {/* Top: category and status */}
              <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
                {wk.category ? (
                  <span className="px-2.5 py-1 bg-[#fa7b2d] text-white text-[11px] font-bold rounded-full shadow truncate max-w-[65%]">
                    {wk.category}
                  </span>
                ) : <span />}
                {wk.isClosed ? (
                  <span className="px-2.5 py-1 bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold rounded-full shadow flex items-center gap-1 shrink-0">
                    <Lock className="w-3 h-3" /> Closed
                  </span>
                ) : hasSeatLimit(wk) && (
                  <span className="px-2.5 py-1 bg-slate-900/70 backdrop-blur-md text-white text-[11px] font-bold rounded-full shadow flex items-center gap-1 shrink-0">
                    <Ticket className="w-3 h-3" /> {isSoldOut(wk) ? 'Full' : `${wk.availableSeats} left`}
                  </span>
                )}
              </div>

              {/* Bottom right: fee, or attendance once closed */}
              <span className={`absolute bottom-3 right-3 px-3 py-1 rounded-full shadow text-xs font-extrabold ${
                wk.isClosed ? 'bg-white text-[#126373]' : isFreeWorkshop(wk) ? 'bg-emerald-500 text-white' : 'bg-white text-slate-900'
              }`}>
                {wk.isClosed
                  ? (wk.attendeesCount > 0 ? `${wk.attendeesCount.toLocaleString()} attended` : 'Completed')
                  : workshopPriceLabel(wk)}
              </span>
            </a>

            {/* Body */}
            <div className="p-4 sm:p-5 flex-1 flex flex-col">
              <h3 className="text-base font-heading font-bold text-slate-900 group-hover:text-[#126373] transition-colors leading-snug line-clamp-2" title={wk.title}>
                {wk.title}
              </h3>
              {wk.venue && (
                <p className="mt-1.5 text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{wk.venue}</span>
                </p>
              )}
              {wk.description && (
                <p className="mt-2.5 text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2">
                  {wk.description}
                </p>
              )}

              <div className="mt-auto pt-3">
                {/* Date & time */}
                {(wk.date.trim() || wk.time.trim()) && (
                  <div className="py-3 border-t border-slate-100 flex items-center justify-between gap-3 text-xs sm:text-sm text-slate-600">
                    {wk.date.trim() && (
                      <span className="flex items-center gap-1.5 min-w-0">
                        <Calendar className="w-4 h-4 shrink-0 text-slate-400" />
                        <span className="truncate">{wk.date}</span>
                      </span>
                    )}
                    {wk.time.trim() && (
                      <span className="flex items-center gap-1.5 shrink-0 ml-auto">
                        <Clock className="w-4 h-4 text-slate-400" />
                        {wk.time}
                      </span>
                    )}
                  </div>
                )}

                {wk.isClosed ? (
                  <div className="w-full py-2.5 bg-slate-100 text-slate-500 font-bold text-sm rounded-xl flex items-center justify-center gap-1.5">
                    <Lock className="w-4 h-4" /> Workshop Closed
                  </div>
                ) : (
                  <button
                    onClick={() => onRegisterWorkshop(wk)}
                    disabled={isSoldOut(wk)}
                    className="w-full py-2.5 bg-[#fa7b2d] hover:bg-[#e86a1d] disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {isSoldOut(wk) ? 'Fully Booked' : <>Register Now <ArrowRight className="w-4 h-4" /></>}
                  </button>
                )}
              </div>
            </div>
          </div>
          </React.Fragment>
        ))}
      </div>

      {/* Request a workshop: every CEC topic */}
      <section id="workshop-topics" className="scroll-mt-32 space-y-6">
        <div className="bg-gradient-to-br from-[#0b2228] via-[#114c5a] to-[#126373] text-white rounded-3xl p-6 sm:p-10 relative overflow-hidden">
          <div className="absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#2ac0db]/25 blur-3xl pointer-events-none" />
          <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-heading font-extrabold">Request a CEC Workshop!</h2>
              <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                Bring the expertise of CEC Educational Consult directly to your school or join one of our scheduled professional development workshops as an individual.
              </p>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Whether you are a school owner, school leader, teacher or education enthusiast, we have practical, engaging and impactful training opportunities designed to help you grow.
              </p>
              <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#fa7b2d]/20 border border-[#fa7b2d]/40 text-sm font-extrabold text-white">
                <Sparkles className="w-4 h-4 text-[#fa7b2d]" /> Learn. Grow. Transform.
              </p>
              <ul className="space-y-2 pt-1">
                {[
                  { icon: School, text: 'Request an in-school workshop for your staff.' },
                  { icon: CalendarClock, text: 'Register for an upcoming CEC training session.' },
                  { icon: BookOpenCheck, text: 'Enjoy practical strategies you can implement immediately.' }
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-100">
                    <span className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#2ac0db]" />
                    </span>
                    <span className="pt-0.5">{text}</span>
                  </li>
                ))}
              </ul>
              <p className="text-sm sm:text-base font-bold text-white pt-1">
                Let's build better schools and empower educators together!
              </p>
            </div>
            <div className="space-y-2 shrink-0">
              <button
                onClick={() => openRequest()}
                className="w-full lg:w-auto px-6 py-3.5 bg-[#fa7b2d] hover:bg-[#e66b1d] text-white font-bold text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Request a Workshop
              </button>
              <p className="text-xs text-slate-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> {WORKSHOP_CONTACT_NUMBERS.join(' / ')}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
          {WORKSHOP_TOPIC_GROUPS.map((group) => (
            <div key={group.key} className={`bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 ${group.key === 'general' ? 'lg:col-span-2' : ''}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${group.key === 'general' ? 'bg-[#2ac0db]/15 text-[#126373]' : 'bg-[#fa7b2d]/15 text-[#fa7b2d]'}`}>
                  {group.key === 'general' ? <BookOpenCheck className="w-5 h-5" /> : <GraduationCap className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-heading font-bold text-slate-900">{group.label}</h3>
                  <p className="text-xs text-slate-500">{group.audience}</p>
                </div>
              </div>
              <div className={`grid grid-cols-1 ${group.key === 'general' ? 'sm:grid-cols-2' : ''} gap-2`}>
                {group.topics.map((topic) => (
                  <button
                    key={topic}
                    onClick={() => openRequest(topic)}
                    className="group/topic text-left px-3.5 py-3 rounded-xl border border-slate-200 hover:border-[#126373]/40 hover:bg-[#126373]/5 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-slate-700 group-hover/topic:text-[#126373]">{topic}</span>
                    <Plus className="w-4 h-4 text-slate-300 group-hover/topic:text-[#126373] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <WorkshopRequestModal isOpen={requestOpen} onClose={() => setRequestOpen(false)} initialTopic={requestTopic} />

    </div>
  );
};

