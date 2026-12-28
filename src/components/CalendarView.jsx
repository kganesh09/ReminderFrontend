import { useMemo, useState } from 'react'
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Eye, Plus } from 'lucide-react'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// Indian festivals - fixed dates (MM-DD) and recurring yearly
const YEARLY_FESTIVALS = {
  '01-01': 'New Year',
  '01-14': 'Pongal / Makar Sankranti',
  '01-15': 'Thiruvalluvar Day',
  '01-16': 'Uzhavar Thirunal',
  '01-26': 'Republic Day',
  '02-14': "Valentine's Day",
  '03-08': "Women's Day",
  '04-14': 'Tamil New Year / Ambedkar Jayanti',
  '04-22': 'Earth Day',
  '05-01': 'Labour Day',
  '06-05': 'World Environment Day',
  '08-15': 'Independence Day',
  '09-05': "Teacher's Day",
  '10-02': 'Gandhi Jayanti',
  '10-31': 'Halloween',
  '11-01': 'Kannada Rajyotsava',
  '11-14': "Children's Day",
  '12-25': 'Christmas',
  '12-31': "New Year's Eve",
}

// Variable festivals by year
const VARIABLE_FESTIVALS = {
  2024: {
    '01-22': 'Ram Mandir Inauguration',
    '03-25': 'Holi',
    '04-09': 'Ugadi',
    '04-17': 'Ram Navami',
    '04-21': 'Easter',
    '05-23': 'Buddha Purnima',
    '06-17': 'Eid ul-Adha',
    '07-17': 'Muharram',
    '08-19': 'Raksha Bandhan',
    '08-26': 'Janmashtami',
    '09-07': 'Ganesh Chaturthi',
    '10-02': 'Navratri Start',
    '10-12': 'Dussehra',
    '10-20': 'Valmiki Jayanti',
    '10-31': 'Diwali',
    '11-15': 'Guru Nanak Jayanti',
    '12-25': 'Christmas',
  },
  2025: {
    '01-13': 'Lohri',
    '02-26': 'Maha Shivaratri',
    '03-14': 'Holi',
    '03-30': 'Ugadi / Gudi Padwa',
    '04-06': 'Ram Navami',
    '04-18': 'Good Friday',
    '04-20': 'Easter',
    '05-12': 'Buddha Purnima',
    '06-07': 'Eid ul-Adha',
    '07-06': 'Muharram',
    '08-09': 'Raksha Bandhan',
    '08-16': 'Janmashtami',
    '08-27': 'Ganesh Chaturthi',
    '09-22': 'Navratri Start',
    '10-02': 'Dussehra',
    '10-20': 'Diwali',
    '11-05': 'Guru Nanak Jayanti',
    '12-25': 'Christmas',
  },
  2026: {
    '01-13': 'Lohri',
    '02-15': 'Maha Shivaratri',
    '03-03': 'Holi',
    '03-19': 'Ugadi / Gudi Padwa',
    '03-26': 'Ram Navami',
    '04-03': 'Good Friday',
    '04-05': 'Easter',
    '05-31': 'Buddha Purnima',
    '05-27': 'Eid ul-Adha',
    '06-26': 'Muharram',
    '07-29': 'Raksha Bandhan',
    '08-05': 'Janmashtami',
    '09-16': 'Ganesh Chaturthi',
    '10-11': 'Navratri Start',
    '10-21': 'Dussehra',
    '11-08': 'Diwali',
    '11-25': 'Guru Nanak Jayanti',
  },
}

function getFestivals(year, month) {
  const result = {}
  const mm = String(month + 1).padStart(2, '0')

  Object.entries(YEARLY_FESTIVALS).forEach(([key, name]) => {
    if (key.startsWith(mm + '-')) {
      const day = parseInt(key.split('-')[1], 10)
      if (!result[day]) result[day] = []
      result[day].push({ name, type: 'festival' })
    }
  })

  const variable = VARIABLE_FESTIVALS[year] || {}
  Object.entries(variable).forEach(([key, name]) => {
    if (key.startsWith(mm + '-')) {
      const day = parseInt(key.split('-')[1], 10)
      if (!result[day]) result[day] = []
      // avoid duplicate if already in yearly
      if (!result[day].find((f) => f.name === name)) {
        result[day].push({ name, type: 'festival' })
      }
    }
  })

  return result
}

export default function CalendarView({ reminders = [], onDayClick, onAddEvent, onStatusChange, onOpenDetails, busyReminderId, showClientFilter = true, isClientView = false }) {
  const today = new Date()
  const [current, setCurrent] = useState(new Date(today.getFullYear(), today.getMonth(), today.getDate()))
  const [mode, setMode] = useState('list')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [clientFilter, setClientFilter] = useState('ALL')
  const [workTypeFilter, setWorkTypeFilter] = useState('ALL')
  const [socialFilter, setSocialFilter] = useState('ALL')
  const year = current.getFullYear()
  const month = current.getMonth()
  const festivals = getFestivals(year, month)
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  const formatDay = (date) => date.toLocaleDateString('en-US', { weekday: 'short' })
  const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  const clients = [...new Map(reminders.filter((item) => item.clientId).map((item) => [item.clientId, item.client?.fullName || `Client #${item.clientId}`])).entries()]
  const filteredReminders = reminders.filter((item) =>
    (statusFilter === 'ALL' || item.status === statusFilter) &&
    (!showClientFilter || clientFilter === 'ALL' || String(item.clientId) === clientFilter) &&
    (workTypeFilter === 'ALL' || item.workType === workTypeFilter) &&
    (socialFilter === 'ALL' || String(Boolean(item.postOnSocialMedia)) === socialFilter)
  )
  const getDayEvents = (date) => {
    const key = dateKey(date)
    return {
      festivals: getFestivals(date.getFullYear(), date.getMonth())[date.getDate()] || [],
      reminders: filteredReminders.filter((reminder) => (reminder.date || reminder.eventDate) === key),
    }
  }
  const isToday = (date) => dateKey(date) === dateKey(today)
  const rangeDates = useMemo(() => {
    if (mode === 'week') {
      const start = new Date(current)
      start.setDate(start.getDate() - start.getDay())
      return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(start)
        date.setDate(start.getDate() + index)
        return date
      })
    }
    return Array.from({ length: daysInMonth }, (_, index) => new Date(year, month, index + 1))
  }, [current, daysInMonth, mode, month, year])
  const visibleDates = mode === 'list'
    ? rangeDates.filter((date) => {
        const events = getDayEvents(date)
        return events.festivals.length || events.reminders.length
      })
    : rangeDates
  const move = (direction) => {
    setCurrent((date) => {
      const next = new Date(date)
      if (mode === 'week') next.setDate(next.getDate() + direction * 7)
      else next.setMonth(next.getMonth() + direction)
      return next
    })
  }
  const heading = mode === 'week'
    ? `${rangeDates[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${rangeDates[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${year}`
    : new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const renderEvent = (item, date) => item.kind === 'festival' ? (
    <div key={`festival-${item.name}-${dateKey(date)}`} className="flex items-start gap-3 rounded-xl border border-amber-200/70 bg-amber-50/80 px-3 py-3 sm:px-4">
      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />
      <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-amber-950">{item.name}</span><span className="mt-0.5 block text-xs text-amber-800/70">Festival · All day</span></span>
      <span className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-amber-800">Festival</span>
    </div>
  ) : (
    <article key={`reminder-${item.id}`} className="rounded-xl border border-slate-200/80 bg-white px-3 py-3 shadow-sm shadow-slate-950/[0.025] transition hover:border-indigo-200 hover:shadow-md sm:px-4">
      <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
        <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${item.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-indigo-500'}`} />
        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-semibold leading-5 text-slate-900">{item.workDescription || item.eventName || 'Reminder'}</p>
          <p className="mt-1 text-xs text-slate-500">{isClientView ? 'Your reminder' : item.client?.fullName || (item.clientId ? `Client #${item.clientId}` : 'Scheduled work')}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">{item.workType === 'DEVELOPER' ? 'Developer' : item.workType === 'DIGITAL_MARKETER' ? 'Digital Marketer' : item.workType === 'CONTENT_CREATOR' ? 'Content Creator' : item.workType || 'Work'}</span>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' : 'bg-violet-50 text-violet-700'}`}>{item.status === 'COMPLETED' ? 'Completed' : 'Pending'}</span>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.postOnSocialMedia ? 'bg-sky-50 text-sky-700' : 'bg-slate-100 text-slate-600'}`}>Social post: {item.postOnSocialMedia ? 'Yes' : 'No'}</span>
          </div>
          {item.status === 'COMPLETED' && <p className="mt-2 text-xs text-slate-500">Completed by <span className="font-medium text-slate-700">{item.completedBy?.fullName || 'Team member'}</span></p>}
        </div>
        <span className="shrink-0 rounded-lg bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-500">All day</span>
      </div>
      <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
        {onOpenDetails && <button type="button" onClick={() => onOpenDetails(item)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"><Eye size={14} />Details</button>}
        {onStatusChange && <button type="button" disabled={busyReminderId === item.id} onClick={() => onStatusChange(item)} className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold disabled:opacity-50 ${item.status === 'COMPLETED' ? 'border border-slate-200 text-slate-600 hover:bg-slate-50' : 'bg-[#283B7C] text-white hover:bg-[#1e2e66]'}`}><CheckCircle2 size={14} />{busyReminderId === item.id ? 'Saving…' : item.status === 'COMPLETED' ? 'Reopen' : 'Mark complete'}</button>}
      </div>
    </article>
  )

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-[#f7f8fc] shadow-xl shadow-slate-900/[0.06]">
      <header className="bg-gradient-to-r from-[#171923] via-[#202236] to-[#26233d] px-4 py-4 text-white sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          {onAddEvent && <button type="button" onClick={onAddEvent} className="inline-flex items-center gap-2 rounded-full bg-violet-300 px-4 py-2.5 text-sm font-semibold text-[#211a37] shadow-lg shadow-violet-950/20 transition hover:bg-violet-200"><Plus size={17} />Add Event</button>}
          <button type="button" onClick={() => setCurrent(new Date(today))} className="rounded-full border border-white/20 px-4 py-2.5 text-sm font-medium text-white/90 transition hover:bg-white/10">Today</button>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => move(-1)} aria-label="Previous period" className="rounded-full p-2.5 text-white/80 hover:bg-white/10 hover:text-white"><ChevronLeft size={20} /></button>
            <button type="button" onClick={() => move(1)} aria-label="Next period" className="rounded-full p-2.5 text-white/80 hover:bg-white/10 hover:text-white"><ChevronRight size={20} /></button>
          </div>
          <h2 className="min-w-[190px] flex-1 text-xl font-bold tracking-tight sm:text-2xl">{heading}</h2>
          <nav aria-label="Calendar view" className="flex rounded-full border border-white/15 bg-black/10 p-1">
            {['month', 'week', 'list'].map((view) => <button key={view} type="button" onClick={() => setMode(view)} className={`rounded-full px-3.5 py-2 text-xs font-semibold capitalize transition sm:px-4 sm:text-sm ${mode === view ? 'bg-violet-200 text-[#242036] shadow-sm' : 'text-white/80 hover:bg-white/10'}`}>{view}</button>)}
          </nav>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/65">
          <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-indigo-300" />Work reminder</span>
          <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-amber-400" />Festival</span>
          <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-emerald-400" />Completed</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <select aria-label="Filter calendar by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="min-h-10 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-medium text-white outline-none focus:border-violet-200 sm:min-w-36 sm:text-sm [&>option]:text-slate-900"><option value="ALL">All statuses</option><option value="PENDING">Pending</option><option value="COMPLETED">Completed</option></select>
          {showClientFilter && <select aria-label="Filter calendar by client" value={clientFilter} onChange={(event) => setClientFilter(event.target.value)} className="min-h-10 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-medium text-white outline-none focus:border-violet-200 sm:min-w-44 sm:text-sm [&>option]:text-slate-900"><option value="ALL">All clients</option>{clients.map(([id, name]) => <option key={id} value={String(id)}>{name}</option>)}</select>}
          <select aria-label="Filter calendar by work type" value={workTypeFilter} onChange={(event) => setWorkTypeFilter(event.target.value)} className="min-h-10 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-medium text-white outline-none focus:border-violet-200 sm:min-w-44 sm:text-sm [&>option]:text-slate-900"><option value="ALL">All work types</option><option value="DEVELOPER">Developer</option><option value="DIGITAL_MARKETER">Digital Marketer</option><option value="CONTENT_CREATOR">Content Creator</option></select>
          <select aria-label="Filter calendar by social post" value={socialFilter} onChange={(event) => setSocialFilter(event.target.value)} className="min-h-10 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-medium text-white outline-none focus:border-violet-200 sm:min-w-40 sm:text-sm [&>option]:text-slate-900"><option value="ALL">All social posts</option><option value="true">Social post: Yes</option><option value="false">Social post: No</option></select>
        </div>
      </header>

      {mode === 'month' ? <>
        <div className="grid grid-cols-7 border-b border-slate-200 bg-white/70">{DAYS.map((day) => <div key={day} className="py-3 text-center text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 sm:text-xs">{day}</div>)}</div>
        <div className="grid grid-cols-7 bg-white">{cells.map((day, index) => {
          if (!day) return <div key={`empty-${index}`} className="min-h-20 border-b border-r border-slate-100 bg-slate-50/40 sm:min-h-28" />
          const date = new Date(year, month, day)
          const events = getDayEvents(date)
          const hasEvents = events.festivals.length || events.reminders.length
          return <button key={day} type="button" onClick={() => hasEvents && onDayClick?.({ day, year, month, festivals: events.festivals, reminders: events.reminders })} className={`min-h-20 border-b border-r border-slate-100 p-1.5 text-left transition hover:bg-indigo-50/60 sm:min-h-28 sm:p-2.5 ${isToday(date) ? 'bg-violet-50/70' : ''}`}>
            <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${isToday(date) ? 'bg-violet-300 text-slate-900' : 'text-slate-700'}`}>{day}</span>
            <span className="mt-1 block space-y-1">{events.festivals.slice(0, 1).map((festival) => <span key={festival.name} className="block truncate rounded-md bg-amber-50 px-1.5 py-1 text-[9px] font-semibold text-amber-800 sm:text-[10px]">{festival.name}</span>)}{events.reminders.slice(0, 1).map((reminder) => <span key={reminder.id} className={`block truncate rounded-md px-1.5 py-1 text-[9px] font-semibold sm:text-[10px] ${reminder.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' : 'bg-indigo-50 text-indigo-700'}`}>{reminder.workDescription || reminder.eventName}</span>)}</span>
            {(events.festivals.length + events.reminders.length) > 2 && <span className="mt-1 block text-[9px] font-medium text-slate-400">+{events.festivals.length + events.reminders.length - 2} more</span>}
          </button>
        })}</div>
      </> : <div className="divide-y divide-slate-200/80">
        {visibleDates.length === 0 ? <div className="px-6 py-16 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm"><CalendarDays size={22} /></div><p className="mt-4 font-semibold text-slate-700">Nothing scheduled here</p><p className="mt-1 text-sm text-slate-500">Reminders and festivals will appear as they are added.</p></div> : visibleDates.map((date) => {
          const events = getDayEvents(date)
          const items = [...events.festivals.map((item) => ({ ...item, kind: 'festival' })), ...events.reminders.map((item) => ({ ...item, kind: 'reminder' }))]
          return <div key={dateKey(date)} className="grid grid-cols-[52px_1fr] gap-3 px-4 py-4 sm:grid-cols-[54px_150px_1fr] sm:gap-4 sm:px-6 sm:py-5">
            <div className={`flex h-12 w-12 flex-col items-center justify-center rounded-2xl ${isToday(date) ? 'bg-violet-200 text-violet-950' : 'bg-white text-slate-800 shadow-sm ring-1 ring-slate-200/80'}`}><span className="text-lg font-bold leading-none">{date.getDate()}</span><span className="mt-1 text-[9px] font-bold uppercase tracking-wider">{formatDay(date)}</span></div>
            <div className="hidden pt-1 sm:block"><p className="text-sm font-semibold text-slate-800">{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p><p className="mt-1 text-xs text-slate-500">{date.toLocaleDateString('en-US', { weekday: 'long' })}</p>{isToday(date) && <span className="mt-2 inline-flex rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-800">Today</span>}</div>
            <div className="min-w-0 space-y-2">{items.map((item) => renderEvent(item, date))}</div>
          </div>
        })}
      </div>}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white/70 px-4 py-3 text-xs text-slate-500 sm:px-6"><span>{mode === 'list' ? `${visibleDates.length} days with events` : mode === 'week' ? 'Week at a glance' : 'Monthly overview'}</span><span className="font-medium">Festivals are included automatically</span></footer>
    </section>
  )
}
