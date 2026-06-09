import { useState } from 'react';
import { trpc } from '@/trpc';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Select } from '@/components/ui/Input';
import { BERLIN_DISTRICTS, INSTRUMENTS } from '@/lib/utils';
import { Star, MapPin, ChevronRight, Send } from 'lucide-react';

export default function FindTeacher() {
  const [instrument, setInstrument] = useState('');
  const [zone, setZone] = useState('');
  const [methodology, setMethodology] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [studentId, setStudentId] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const { data: teachers = [] } = trpc.teacher.list.useQuery({
    instrument: instrument || undefined,
    zone: zone || undefined,
    methodology: methodology || undefined,
  });

  const { data: family } = trpc.family.me.useQuery();
  const students = family?.students ?? [];

  const selectedTeacher = teachers.find((t) => t.id === selected);

  const sendRequest = trpc.requests.create.useMutation({
    onSuccess: () => setSent(true),
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-stone-900">Buscar profesor</h1>
        <p className="text-stone-400 text-sm mt-1">Filtra por instrumento, metodología y zona</p>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <Select value={instrument} onChange={(e) => setInstrument(e.target.value)} className="w-40">
          <option value="">Instrumento</option>
          {INSTRUMENTS.map((i) => <option key={i} value={i}>{i}</option>)}
        </Select>
        <Select value={zone} onChange={(e) => setZone(e.target.value)} className="w-40">
          <option value="">Zona (Berlín)</option>
          {BERLIN_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </Select>
        <Select value={methodology} onChange={(e) => setMethodology(e.target.value)} className="w-44">
          <option value="">Metodología</option>
          <option value="Suzuki">Suzuki</option>
          <option value="Tradicional">Tradicional</option>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Results */}
        <div className="lg:col-span-2 space-y-3">
          <p className="text-sm text-stone-400">{teachers.length} profesores encontrados</p>
          {teachers.map((teacher) => (
            <Card
              key={teacher.id}
              hover
              onClick={() => { setSelected(teacher.id); setSent(false); }}
              className={selected === teacher.id ? 'border-amber-300 ring-2 ring-amber-100' : ''}
            >
              <CardBody className="flex items-center gap-3">
                <Avatar name={teacher.name} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-stone-800 text-sm">{teacher.name}</span>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1,2,3,4,5].map((s) => <Star key={s} className="w-2.5 h-2.5 fill-current" />)}
                    </div>
                  </div>
                  <div className="text-xs text-stone-400">🎵 {teacher.instrument}</div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {[...teacher.methodology, ...teacher.modality].slice(0, 3).map((m) => (
                      <span key={m} className="text-[10px] px-1.5 py-0.5 bg-amber-50 text-amber-600 rounded-full">{m}</span>
                    ))}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-300" />
              </CardBody>
            </Card>
          ))}
          {teachers.length === 0 && (
            <div className="text-center py-8 text-stone-400 text-sm">Sin resultados con estos filtros</div>
          )}
        </div>

        {/* Teacher detail */}
        <div className="lg:col-span-3">
          {!selectedTeacher ? (
            <div className="flex items-center justify-center h-64 text-stone-300 text-sm bg-stone-50 rounded-2xl border border-dashed">
              Selecciona un profesor para ver su perfil
            </div>
          ) : (
            <Card>
              {/* Profile header */}
              <div className="px-5 py-5 border-b border-stone-100">
                <div className="flex items-start gap-4">
                  <Avatar name={selectedTeacher.name} size="lg" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-stone-900 text-lg">{selectedTeacher.name}</h3>
                    <div className="flex items-center gap-1 text-amber-400 mt-0.5">
                      {[1,2,3,4,5].map((s) => <Star key={s} className="w-3 h-3 fill-current" />)}
                      <span className="text-xs text-stone-400 ml-1">4.9</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {[...selectedTeacher.methodology, ...selectedTeacher.modality, ...selectedTeacher.format].map((m) => (
                        <Badge key={m} variant="amber">{m}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <CardBody className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-2">Instrumento</div>
                    <div className="font-medium text-stone-700">🎵 {selectedTeacher.instrument}</div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-2">Zonas</div>
                    <div className="flex items-center gap-1 text-stone-600">
                      <MapPin className="w-3.5 h-3.5" />
                      {selectedTeacher.zones.join(', ')}
                    </div>
                  </div>
                </div>

                {selectedTeacher.subjects.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-2">Asignaturas</div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedTeacher.subjects.map((s) => (
                        <span key={s} className="px-2.5 py-1 bg-stone-100 text-stone-600 rounded-full text-xs">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedTeacher.material && (
                  <div>
                    <div className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-2">Material</div>
                    <p className="text-sm text-stone-500">{selectedTeacher.material}</p>
                  </div>
                )}

                {/* Send request */}
                {!sent ? (
                  <div className="pt-4 border-t border-stone-100 space-y-3">
                    <h4 className="font-semibold text-stone-800 text-sm">Enviar solicitud de clase</h4>
                    {students.length > 0 ? (
                      <>
                        <Select value={studentId} onChange={(e) => setStudentId(e.target.value)} label="Alumno">
                          <option value="">Selecciona al alumno...</option>
                          {students.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.instrument}</option>)}
                        </Select>
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-stone-700">Mensaje (opcional)</label>
                          <textarea
                            className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-500"
                            rows={2}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Hola, mi hijo tiene 7 años y quiere aprender violín..."
                          />
                        </div>
                        <Button
                          className="w-full"
                          onClick={() => sendRequest.mutate({ studentId, teacherId: selectedTeacher.id, message })}
                          loading={sendRequest.isPending}
                          disabled={!studentId}
                        >
                          <Send className="w-4 h-4" /> Enviar solicitud
                        </Button>
                      </>
                    ) : (
                      <p className="text-sm text-stone-400">
                        Primero debes <a href="/family/registration" className="text-amber-600 underline">dar de alta a tu alumno</a>.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm flex items-center gap-2">
                    ✓ Solicitud enviada. El profe te responderá en breve.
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
