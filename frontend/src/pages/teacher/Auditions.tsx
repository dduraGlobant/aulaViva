import { useState } from 'react';
import { trpc } from '@/trpc';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Input, Select } from '@/components/ui/Input';
import { Plus, Calendar, MapPin } from 'lucide-react';

const STATUS_LABELS: Record<string, { label: string; variant: 'warning' | 'success' | 'info' | 'error' }> = {
  PROPOSED: { label: 'Esperando confirmación', variant: 'warning' },
  CONFIRMED: { label: 'Confirmada', variant: 'success' },
  COMPLETED: { label: 'Completada', variant: 'info' },
  CANCELLED: { label: 'Cancelada', variant: 'error' },
};

export default function Auditions() {
  const [showNew, setShowNew] = useState(false);
  const [showResult, setShowResult] = useState<string | null>(null);

  const { data: auditions = [], refetch } = trpc.auditions.list.useQuery();
  const { data: rooms = [] } = trpc.rooms.list.useQuery();
  const { data: requests = [] } = trpc.requests.forTeacher.useQuery({ status: 'ACCEPTED' });

  const [form, setForm] = useState({ requestId: '', roomId: '', proposedDate: '', startTime: '' });
  const propose = trpc.auditions.propose.useMutation({
    onSuccess: () => { refetch(); setShowNew(false); setForm({ requestId: '', roomId: '', proposedDate: '', startTime: '' }); },
  });

  const [resultForm, setResultForm] = useState({ level: '', methodology: '', notes: '' });
  const recordResult = trpc.auditions.recordResult.useMutation({
    onSuccess: () => { refetch(); setShowResult(null); },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Audiciones</h1>
          <p className="text-stone-400 text-sm mt-1">Pruebas de nivel agendadas con alumnos</p>
        </div>
        <Button onClick={() => setShowNew(true)} size="sm">
          <Plus className="w-4 h-4" /> Nueva audición
        </Button>
      </div>

      {/* New audition form */}
      {showNew && (
        <Card className="mb-6 border-amber-200 bg-amber-50">
          <div className="px-5 py-4 border-b border-amber-200">
            <h3 className="font-semibold text-stone-900">Proponer audición</h3>
          </div>
          <CardBody>
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Alumno (solicitud aceptada)"
                value={form.requestId}
                onChange={(e) => setForm((f) => ({ ...f, requestId: e.target.value }))}
              >
                <option value="">Selecciona un alumno...</option>
                {requests.map((r) => (
                  <option key={r.id} value={r.id}>{r.student.name} · {r.student.instrument}</option>
                ))}
              </Select>
              <Select
                label="Aula"
                value={form.roomId}
                onChange={(e) => setForm((f) => ({ ...f, roomId: e.target.value }))}
              >
                <option value="">Selecciona un aula...</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>{r.name} · {r.district}</option>
                ))}
              </Select>
              <Input
                label="Fecha propuesta"
                type="date"
                value={form.proposedDate}
                onChange={(e) => setForm((f) => ({ ...f, proposedDate: e.target.value }))}
              />
              <Input
                label="Hora"
                type="time"
                value={form.startTime}
                onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
              />
            </div>
            <div className="flex gap-3 mt-4">
              <Button
                onClick={() => propose.mutate(form)}
                loading={propose.isPending}
                disabled={!form.requestId || !form.proposedDate || !form.startTime}
              >
                Enviar propuesta a la familia
              </Button>
              <Button variant="ghost" onClick={() => setShowNew(false)}>Cancelar</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Auditions list */}
      <div className="space-y-3">
        {auditions.length === 0 && (
          <div className="text-center py-12 text-stone-400 text-sm bg-stone-50 rounded-2xl border border-dashed">
            No tienes audiciones programadas
          </div>
        )}
        {auditions.map((a) => (
          <Card key={a.id}>
            <CardBody className="flex items-center gap-4">
              <Avatar name={a.student.name} size="md" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-stone-800">{a.student.name} · {a.student.instrument}</div>
                <div className="flex items-center gap-3 text-sm text-stone-400 mt-0.5">
                  {a.proposedDate && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(a.proposedDate).toLocaleDateString('es', { day: 'numeric', month: 'short' })}
                      {a.startTime && ` · ${a.startTime}`}
                    </span>
                  )}
                  {a.room && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {a.room.name}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={STATUS_LABELS[a.status]?.variant ?? 'default'}>
                  {STATUS_LABELS[a.status]?.label ?? a.status}
                </Badge>
                {a.status === 'CONFIRMED' && (
                  <Button size="sm" variant="secondary" onClick={() => setShowResult(a.id)}>
                    Registrar resultado
                  </Button>
                )}
              </div>
            </CardBody>

            {/* Result form inline */}
            {showResult === a.id && (
              <div className="border-t border-stone-100 px-5 py-4 bg-stone-50">
                <h4 className="font-medium text-stone-700 mb-3">Resultado de la audición</h4>
                <div className="grid grid-cols-2 gap-4">
                  <Select label="Nivel observado" value={resultForm.level} onChange={(e) => setResultForm((f) => ({ ...f, level: e.target.value }))}>
                    <option value="">Selecciona...</option>
                    {['Iniciación', 'Grado 1', 'Grado 2', 'Grado 3', 'Avanzado'].map((l) => <option key={l} value={l}>{l}</option>)}
                  </Select>
                  <Select label="Metodología propuesta" value={resultForm.methodology} onChange={(e) => setResultForm((f) => ({ ...f, methodology: e.target.value }))}>
                    <option value="">Selecciona...</option>
                    {['Suzuki · Individual · Presencial', 'Suzuki · Individual · Online', 'Tradicional · Individual · Presencial', 'Tradicional · Grupo · Presencial'].map((m) => <option key={m} value={m}>{m}</option>)}
                  </Select>
                </div>
                <Input className="mt-3" label="Notas" placeholder="Buen oído, motivado..." value={resultForm.notes} onChange={(e) => setResultForm((f) => ({ ...f, notes: e.target.value }))} />
                <div className="flex gap-3 mt-4">
                  <Button
                    size="sm"
                    onClick={() => recordResult.mutate({ auditionId: a.id, ...resultForm })}
                    loading={recordResult.isPending}
                    disabled={!resultForm.level || !resultForm.methodology}
                  >
                    Aceptar alumno y crear clases
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowResult(null)}>Cancelar</Button>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
