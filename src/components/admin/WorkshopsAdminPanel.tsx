import React, { useState } from 'react';
import { Ticket, Plus, Edit, Trash2, Clock, MapPin, Users, ChevronDown, Phone, Mail, Lock, LockOpen, Loader2 } from 'lucide-react';
import type { Workshop } from '../../types';
import type { InquiryRow } from '../../services/inquiryService';
import { useToast } from '../../context/ToastContext';
import { PanelHeader, EmptyState, Chip, primaryButton, timeAgo } from './adminUi';
import { workshopPriceLabel, workshopWhen, hasSeatLimit } from '../../utils/workshopDisplay';

interface WorkshopsAdminPanelProps {
  workshops: Workshop[];
  registrations: InquiryRow[];
  onCreate: () => void;
  onEdit: (workshop: Workshop) => void;
  onDelete: (id: string) => Promise<{ error: string | null }>;
  onCloseWorkshop: (id: string, attendeesCount: number) => Promise<{ error: string | null }>;
  onReopenWorkshop: (id: string) => Promise<{ error: string | null }>;
}

export const WorkshopsAdminPanel: React.FC<WorkshopsAdminPanelProps> = ({
  workshops,
  registrations,
  onCreate,
  onEdit,
  onDelete,
  onCloseWorkshop,
  onReopenWorkshop
}) => {
  const toast = useToast();
  const [openId, setOpenId] = useState<string | null>(null);
  // The workshop whose "how many attended?" box is showing, and what has been typed
  const [closingId, setClosingId] = useState<string | null>(null);
  const [attendeesInput, setAttendeesInput] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const startClosing = (ws: Workshop) => {
    setClosingId(ws.id);
    setAttendeesInput(ws.attendeesCount > 0 ? String(ws.attendeesCount) : '');
  };

  const confirmClose = async (ws: Workshop) => {
    const count = Number(attendeesInput);
    if (attendeesInput.trim() === '' || !Number.isInteger(count) || count < 0) {
      toast.error('Please enter the number of participants who attended.', 'Number Needed');
      return;
    }
    setBusyId(ws.id);
    const { error } = await onCloseWorkshop(ws.id, count);
    setBusyId(null);
    if (error) {
      toast.error(error, 'Could Not Close Workshop');
      return;
    }
    setClosingId(null);
    toast.success(
      ws.isClosed
        ? `Attendance updated to ${count}.`
        : `"${ws.title}" is closed. The website now shows it as a past workshop with ${count} participant${count === 1 ? '' : 's'}.`,
      ws.isClosed ? 'Attendance Updated' : 'Workshop Closed'
    );
  };

  const reopen = async (ws: Workshop) => {
    if (!window.confirm(`Reopen "${ws.title}" for registration?`)) return;
    setBusyId(ws.id);
    const { error } = await onReopenWorkshop(ws.id);
    setBusyId(null);
    if (error) toast.error(error, 'Could Not Reopen');
    else toast.success('The workshop is open for registration again.', 'Workshop Reopened');
  };

  return (
    <div className="space-y-5">
      <PanelHeader
        icon={Ticket}
        title="Workshops & CPD"
        description="Workshops shown on the public Workshops page. Sign-ups reserve seats automatically."
        actions={
          <button onClick={onCreate} className={primaryButton}>
            <Plus className="w-3.5 h-3.5" /> Create Workshop
          </button>
        }
      />

      {workshops.length === 0 ? (
        <EmptyState icon={Ticket} title="No workshops yet" description='Click "Create Workshop" to publish your first one.' />
      ) : (
        <div className="space-y-3">
          {workshops.map((ws) => {
            const signups = registrations.filter((r) => r.reference_id === ws.id);
            const seatsBooked = signups.reduce((sum, r) => sum + r.quantity, 0);
            const isOpen = openId === ws.id;
            return (
              <div key={ws.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-start gap-3">
                      {ws.image && <img src={ws.image} alt="" className="w-14 h-16 rounded-lg object-cover border border-slate-200 shrink-0" />}
                      <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {ws.category && <Chip tone="brand">{ws.category}</Chip>}
                      {ws.isClosed && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-800 text-white flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Closed · {ws.attendeesCount} attended
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">{ws.title}</h4>
                    <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                      {workshopWhen(ws) && <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {workshopWhen(ws)}</span>}
                      {ws.venue && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {ws.venue}</span>}
                    </div>
                    <p className="text-xs text-slate-700">
                      {hasSeatLimit(ws) ? <><span className="font-bold">{ws.availableSeats}</span> of {ws.totalSeats} seats left · </> : 'No seat limit · '}
                      <span className="font-bold">{seatsBooked}</span> booked online
                    </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-extrabold text-slate-900 mr-1">{workshopPriceLabel(ws)}</span>
                    {ws.isClosed ? (
                      <button
                        onClick={() => reopen(ws)}
                        disabled={busyId === ws.id}
                        className="px-2.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                        title="Open this workshop for registration again"
                      >
                        <LockOpen className="w-3.5 h-3.5" /> Reopen
                      </button>
                    ) : (
                      <button
                        onClick={() => startClosing(ws)}
                        className="px-2.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                        title="The workshop is over: stop registrations and record attendance"
                      >
                        <Lock className="w-3.5 h-3.5" /> Close Workshop
                      </button>
                    )}
                    <button onClick={() => onEdit(ws)} className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer" title="Edit">
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={async () => {
                        if (!window.confirm(`Delete "${ws.title}"? This can't be undone.`)) return;
                        const { error } = await onDelete(ws.id);
                        if (error) toast.error(error, 'Delete Failed');
                        else toast.success('Workshop removed.', 'Deleted');
                      }}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Close / attendance box */}
                {closingId === ws.id ? (
                  <div className="mx-4 sm:mx-5 mb-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {ws.isClosed ? 'Update attendance' : 'Close this workshop'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Registrations stop and the website shows it as a past workshop with this number of participants. {signups.length > 0 && `${seatsBooked} seat${seatsBooked === 1 ? '' : 's'} were booked online.`}
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <label className="text-xs font-bold text-slate-700 shrink-0" htmlFor={`attendees-${ws.id}`}>Number of participants who attended</label>
                      <input
                        id={`attendees-${ws.id}`}
                        type="number"
                        min={0}
                        inputMode="numeric"
                        autoFocus
                        placeholder="e.g. 45"
                        value={attendeesInput}
                        onChange={(e) => setAttendeesInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && confirmClose(ws)}
                        className="w-full sm:w-28 p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-[#2ac0db]"
                      />
                      <div className="flex gap-2 sm:ml-auto">
                        <button
                          onClick={() => setClosingId(null)}
                          className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => confirmClose(ws)}
                          disabled={busyId === ws.id}
                          className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                        >
                          {busyId === ws.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
                          {ws.isClosed ? 'Save Attendance' : 'Close Workshop'}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : ws.isClosed && (
                  <div className="px-4 sm:px-5 pb-3 -mt-1">
                    <button onClick={() => startClosing(ws)} className="text-[11px] font-bold text-[#126373] hover:underline cursor-pointer">
                      Change number attended
                    </button>
                  </div>
                )}

                <button
                  onClick={() => setOpenId(isOpen ? null : ws.id)}
                  className="w-full px-4 sm:px-5 py-2.5 bg-slate-50 border-t border-slate-100 text-xs font-bold text-slate-700 flex items-center justify-between cursor-pointer hover:bg-slate-100"
                >
                  <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-[#126373]" /> {signups.length} registration{signups.length === 1 ? '' : 's'}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {isOpen && (
                  <div className="divide-y divide-slate-100 border-t border-slate-100">
                    {signups.length === 0 ? (
                      <p className="p-4 text-xs text-slate-400 text-center">No one has registered online yet.</p>
                    ) : (
                      signups.map((r) => (
                        <div key={r.id} className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                          <div>
                            <p className="font-bold text-slate-900">{r.name || 'No name'} {r.quantity > 1 && <span className="text-slate-500 font-semibold">· {r.quantity} seats</span>}</p>
                            {r.organization && <p className="text-slate-500">{r.organization}</p>}
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-slate-600">
                            {r.phone && <a href={`tel:${r.phone}`} className="flex items-center gap-1 hover:text-[#126373]"><Phone className="w-3 h-3" /> {r.phone}</a>}
                            {r.email && <a href={`mailto:${r.email}`} className="flex items-center gap-1 hover:text-[#126373]"><Mail className="w-3 h-3" /> {r.email}</a>}
                            <span className="text-slate-400">{timeAgo(r.created_at)}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
