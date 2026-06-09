import { useState } from 'react';
import { trpc } from '@/trpc';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge, StatusDot } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { BERLIN_DISTRICTS } from '@/lib/utils';
import { MapPin, Music, School } from 'lucide-react';

const TYPE_LABELS = {
  MUSIC_SCHOOL: { label: 'Esc. música', icon: Music },
  REGULAR_SCHOOL: { label: 'Esc. normal', icon: School },
  CONCERT_HALL: { label: 'Sala conciertos', icon: Music },
};

export default function Rooms() {
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [view, setView] = useState<'list' | 'map'>('map');

  const today = new Date().toISOString().slice(0, 10);
  const { data: rooms = [] } = trpc.rooms.list.useQuery({
    district: district || undefined,
    date: today,
  });
  const { data: byDistrict = {} } = trpc.rooms.byDistrict.useQuery();

  const filtered = rooms.filter(
    (r) =>
      (search === '' || r.name.toLowerCase().includes(search.toLowerCase())) &&
      (typeFilter === '' || r.type === typeFilter)
  );

  // Count free per district
  const districtStats = BERLIN_DISTRICTS.map((d) => {
    const total = byDistrict[d] || 0;
    const roomsInDistrict = rooms.filter((r) => r.district === d);
    const free = roomsInDistrict.filter((r) => !r.todayOccupied || r.todayOccupied.length === 0).length;
    return { district: d, total, free, status: (free === 0 ? 'busy' : free < 4 ? 'soon' : 'free') as 'free' | 'busy' | 'soon' };
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Aulas en Berlín</h1>
          <p className="text-stone-400 text-sm mt-1">300 aulas en 9 distritos — escuelas y salas de música</p>
        </div>
        <div className="flex gap-1 p-1 bg-stone-100 rounded-xl">
          {(['map', 'list'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${view === v ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500'}`}
            >
              {v === 'map' ? 'Por distrito' : 'Lista'}
            </button>
          ))}
        </div>
      </div>

      {view === 'map' ? (
        /* District map view */
        <div>
          <div className="flex items-center gap-4 mb-4 text-xs text-stone-400">
            <div className="flex items-center gap-1.5"><StatusDot status="free" /> Muchas libres</div>
            <div className="flex items-center gap-1.5"><StatusDot status="soon" /> Pocas libres</div>
            <div className="flex items-center gap-1.5"><StatusDot status="busy" /> Completo</div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
            {districtStats.map(({ district: d, total, free, status }) => (
              <button
                key={d}
                onClick={() => { setView('list'); setDistrict(d); }}
                className={`p-4 rounded-2xl border text-left transition-all hover:shadow-md ${
                  status === 'free' ? 'bg-emerald-50 border-emerald-200' :
                  status === 'soon' ? 'bg-amber-50 border-amber-200' :
                  'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-stone-800 text-sm">{d}</span>
                  <StatusDot status={status} />
                </div>
                <div className="text-2xl font-bold text-stone-900">{free}</div>
                <div className="text-xs text-stone-400">libres de {total}</div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* List view */
        <div>
          <div className="flex flex-wrap gap-3 mb-5">
            <Input
              placeholder="Buscar aula..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
            <div className="flex gap-2 flex-wrap">
              {(['', ...BERLIN_DISTRICTS]).map((d) => (
                <button
                  key={d}
                  onClick={() => setDistrict(d)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${district === d ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
                >
                  {d || 'Todos'}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              {(['', 'MUSIC_SCHOOL', 'REGULAR_SCHOOL', 'CONCERT_HALL'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${typeFilter === t ? 'bg-stone-700 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
                >
                  {t === '' ? 'Todo tipo' : TYPE_LABELS[t].label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {filtered.length === 0 && <div className="text-center py-8 text-stone-400 text-sm">Sin resultados</div>}
            {filtered.map((room) => {
              const free = !room.todayOccupied || room.todayOccupied.length === 0;
              const TypeInfo = TYPE_LABELS[room.type];
              return (
                <Card key={room.id} hover>
                  <CardBody className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-stone-50 rounded-xl flex items-center justify-center flex-none">
                      <TypeInfo.icon className="w-5 h-5 text-stone-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-stone-800">{room.name}</div>
                      <div className="flex items-center gap-2 text-xs text-stone-400 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        {room.district}
                        <span>·</span>
                        {TypeInfo.label}
                        {room.capacity && <><span>·</span> Cap. {room.capacity}</>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {room.equipment.length > 0 && (
                        <div className="hidden sm:flex gap-1">
                          {room.equipment.map((e) => (
                            <span key={e} className="text-xs px-2 py-0.5 bg-stone-100 text-stone-500 rounded-full">{e}</span>
                          ))}
                        </div>
                      )}
                      <Badge variant={free ? 'success' : 'error'}>
                        <StatusDot status={free ? 'free' : 'busy'} />
                        {free ? 'Libre ahora' : 'Ocupada'}
                      </Badge>
                    </div>
                  </CardBody>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
