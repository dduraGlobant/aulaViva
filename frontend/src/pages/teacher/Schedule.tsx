import { useState } from 'react';
import { trpc } from '@/trpc';
import { ScheduleGrid } from '@/components/ScheduleGrid';
import { DAYS_ES, CLASS_COLORS } from '@/lib/utils';

const today = new Date();
const dayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1;

export default function Schedule() {
  const [viewDay, setViewDay] = useState(dayIndex);
  const [viewMode, setViewMode] = useState<'week' | 'day'>('week');

  const { data: schedules = [], isLoading } = trpc.bookings.schedule.useQuery();

  const daySchedules = schedules.filter((s) => s.dayOfWeek === viewDay);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Mi horario</h1>
          <p className="text-stone-400 text-sm mt-1">Vista semanal de todas tus clases</p>
        </div>
        <div className="flex gap-1 p-1 bg-stone-100 rounded-xl">
          {(['week', 'day'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setViewMode(m)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                viewMode === m ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              {m === 'week' ? 'Semana' : 'Día'}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'week' ? (
        <>
          {isLoading ? (
            <div className="h-64 bg-stone-100 rounded-2xl animate-pulse" />
          ) : (
            <ScheduleGrid
              blocks={schedules.map((s) => ({
                subject: s.subject,
                startTime: s.startTime,
                endTime: s.endTime,
                dayOfWeek: s.dayOfWeek,
                colorCode: s.colorCode,
                roomName: s.room.name,
              }))}
            />
          )}

          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-4">
            {CLASS_COLORS.slice(0, 4).map((c, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-stone-500">
                <div className={`w-3 h-3 rounded ${c.bg} border ${c.border}`} />
                <span>{['Violín', 'Cámara', 'Audición', 'Reserva'][i]}</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* Day view */
        <>
          <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
            {DAYS_ES.slice(0, 5).map((d, i) => (
              <button
                key={d}
                onClick={() => setViewDay(i)}
                className={`flex-none px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  viewDay === i
                    ? 'bg-amber-500 text-white'
                    : i === dayIndex
                    ? 'bg-amber-50 text-amber-600 ring-1 ring-amber-200'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {d}
                {i === dayIndex && <span className="ml-1 text-xs opacity-70">·hoy</span>}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {daySchedules.length === 0 ? (
              <div className="text-center py-12 text-stone-400 text-sm bg-stone-50 rounded-2xl border border-dashed">
                Sin clases este día
              </div>
            ) : (
              daySchedules.map((s, i) => {
                const color = CLASS_COLORS[i % CLASS_COLORS.length];
                return (
                  <div key={s.id} className={`flex gap-4 items-center p-4 rounded-2xl border ${color.bg} ${color.border}`}>
                    <div className="text-right min-w-[50px]">
                      <div className="text-sm font-bold text-stone-600">{s.startTime}</div>
                      <div className="text-xs text-stone-400">{s.endTime}</div>
                    </div>
                    <div className="w-px h-10 bg-stone-200" />
                    <div className="flex-1">
                      <div className={`font-semibold ${color.text}`}>{s.subject}</div>
                      <div className="text-sm text-stone-500">{s.room.name}</div>
                    </div>
                    {s.student && (
                      <div className="text-xs text-stone-400">{s.student.name}</div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
