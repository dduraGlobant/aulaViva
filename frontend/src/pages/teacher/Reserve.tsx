import { useState } from 'react';
import { trpc } from '@/trpc';
import { Card, CardBody } from '@/components/ui/Card';
import { StatusDot } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { BERLIN_DISTRICTS } from '@/lib/utils';
import { BookOpen, Check } from 'lucide-react';

const SLOTS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '16:00', '17:00', '18:00', '19:00'];

export default function Reserve() {
  const [district, setDistrict] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedRoom, setSelectedRoom] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [duration, setDuration] = useState('1');
  const [note, setNote] = useState('');
  const [success, setSuccess] = useState(false);

  const { data: rooms = [], isLoading } = trpc.rooms.list.useQuery(
    { district: district || undefined, date },
    { enabled: !!date }
  );

  const create = trpc.bookings.create.useMutation({
    onSuccess: () => { setSuccess(true); setSelectedRoom(''); setSelectedSlot(''); },
  });

  const selectedRoomData = rooms.find((r) => r.id === selectedRoom);
  const occupied = selectedRoomData?.todayOccupied ?? [];
  const isOccupied = (slot: string) => occupied.some((o) => o.startTime <= slot && o.endTime > slot);

  const endTime = selectedSlot
    ? `${(parseInt(selectedSlot.split(':')[0]) + parseInt(duration)).toString().padStart(2, '0')}:00`
    : '';

  const handleBook = () => {
    if (!selectedRoom || !selectedSlot) return;
    create.mutate({ roomId: selectedRoom, date, startTime: selectedSlot, endTime, note });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-stone-900">Reservar aula o sala</h1>
        <p className="text-stone-400 text-sm mt-1">Reserva libremente según disponibilidad</p>
      </div>

      {success && (
        <div className="mb-4 flex items-center gap-2 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-sm">
          <Check className="w-4 h-4" /> Reserva creada correctamente
          <button onClick={() => setSuccess(false)} className="ml-auto text-emerald-500 hover:text-emerald-700">✕</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Filters */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardBody className="space-y-4">
              <h3 className="font-semibold text-stone-800 text-sm">Filtros</h3>
              <Input label="Fecha" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <Select label="Distrito" value={district} onChange={(e) => setDistrict(e.target.value)}>
                <option value="">Todos los distritos</option>
                {BERLIN_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </Select>
            </CardBody>
          </Card>

          {/* Aulas list */}
          <Card>
            <div className="px-5 py-3 border-b border-stone-100">
              <h3 className="font-semibold text-stone-800 text-sm">
                {isLoading ? 'Cargando...' : `${rooms.length} aulas disponibles`}
              </h3>
            </div>
            <div className="divide-y divide-stone-100 max-h-96 overflow-y-auto">
              {rooms.map((room) => {
                const free = !room.todayOccupied || room.todayOccupied.length === 0;
                return (
                  <button
                    key={room.id}
                    onClick={() => { setSelectedRoom(room.id); setSelectedSlot(''); }}
                    className={`w-full text-left px-5 py-3 hover:bg-stone-50 transition-colors ${selectedRoom === room.id ? 'bg-amber-50' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-stone-800 truncate">{room.name}</div>
                        <div className="text-xs text-stone-400">{room.district} · {room.type === 'MUSIC_SCHOOL' ? 'Esc. música' : room.type === 'REGULAR_SCHOOL' ? 'Esc. normal' : 'Sala conciertos'}</div>
                      </div>
                      <StatusDot status={free ? 'free' : 'busy'} />
                    </div>
                    {room.equipment.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {room.equipment.map((e) => (
                          <span key={e} className="text-[10px] px-1.5 py-0.5 bg-stone-100 text-stone-500 rounded">{e}</span>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Slot grid */}
        <div className="lg:col-span-2">
          {!selectedRoom ? (
            <div className="flex items-center justify-center h-64 text-stone-300 text-sm bg-stone-50 rounded-2xl border border-dashed">
              Selecciona un aula para ver los huecos disponibles
            </div>
          ) : (
            <Card>
              <div className="px-5 py-4 border-b border-stone-100">
                <h3 className="font-semibold text-stone-900">{selectedRoomData?.name}</h3>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1.5 text-xs text-stone-400">
                    <StatusDot status="free" /> Libre
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-stone-400">
                    <StatusDot status="busy" /> Ocupado
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-amber-600 font-medium">
                    <div className="w-2 h-2 rounded-full bg-amber-500" /> Tu selección
                  </div>
                </div>
              </div>
              <CardBody>
                <div className="grid grid-cols-2 gap-2 mb-5">
                  {SLOTS.map((slot) => {
                    const busy = isOccupied(slot);
                    const sel = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        disabled={busy}
                        onClick={() => setSelectedSlot(sel ? '' : slot)}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                          busy ? 'bg-red-50 border-red-200 text-red-400 cursor-not-allowed' :
                          sel ? 'bg-amber-500 border-amber-500 text-white' :
                          'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        <span>{slot}</span>
                        <span className="text-xs opacity-70">{busy ? 'Ocupado' : sel ? 'Seleccionado' : 'Libre'}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedSlot && (
                  <div className="border-t border-stone-100 pt-4 space-y-4">
                    <div className="flex items-center gap-4">
                      <Select
                        label="Duración"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="max-w-[120px]"
                      >
                        <option value="1">1 hora</option>
                        <option value="2">2 horas</option>
                        <option value="3">3 horas</option>
                      </Select>
                      <Input label="Nota (opcional)" placeholder="Ensayo, clase extra..." value={note} onChange={(e) => setNote(e.target.value)} />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-stone-500">
                        Reservando <strong className="text-stone-800">{selectedSlot}–{endTime}</strong> en {selectedRoomData?.name}
                      </div>
                      <Button onClick={handleBook} loading={create.isPending}>
                        <BookOpen className="w-4 h-4" /> Confirmar reserva
                      </Button>
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
