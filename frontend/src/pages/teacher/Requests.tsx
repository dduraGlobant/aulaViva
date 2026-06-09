import { useState } from 'react';
import { trpc } from '@/trpc';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Check, X, MessageSquare, ChevronRight } from 'lucide-react';

type Status = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'MORE_INFO';

const STATUS_MAP: Record<Status, { label: string; variant: 'warning' | 'success' | 'error' | 'info' }> = {
  PENDING: { label: 'Pendiente', variant: 'warning' },
  ACCEPTED: { label: 'Aceptada', variant: 'success' },
  REJECTED: { label: 'Rechazada', variant: 'error' },
  MORE_INFO: { label: 'Más info', variant: 'info' },
};

export default function Requests() {
  const [filter, setFilter] = useState<Status | undefined>(undefined);
  const [selected, setSelected] = useState<string | null>(null);

  const { data: requests = [], refetch } = trpc.requests.forTeacher.useQuery({ status: filter });
  const updateStatus = trpc.requests.updateStatus.useMutation({ onSuccess: () => refetch() });

  const selectedReq = requests.find((r) => r.id === selected);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-stone-900">Solicitudes de clase</h1>
        <p className="text-stone-400 text-sm mt-1">Familias que han pedido clases contigo</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {([undefined, 'PENDING', 'ACCEPTED', 'REJECTED'] as (Status | undefined)[]).map((s) => (
          <button
            key={String(s)}
            onClick={() => { setFilter(s); setSelected(null); }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              filter === s ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            {s ? STATUS_MAP[s].label : 'Todas'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* List */}
        <div className="lg:col-span-2 space-y-3">
          {requests.length === 0 && (
            <div className="text-center py-12 text-stone-400 text-sm">Sin solicitudes</div>
          )}
          {requests.map((req) => (
            <Card
              key={req.id}
              hover
              onClick={() => setSelected(req.id)}
              className={selected === req.id ? 'border-amber-300 ring-2 ring-amber-100' : ''}
            >
              <CardBody className="flex items-center gap-3">
                <Avatar name={req.student.name} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-stone-800 text-sm">{req.student.name} · {req.student.age} años</div>
                  <div className="text-xs text-stone-400 truncate">🎵 {req.student.instrument} · {req.student.experience}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={STATUS_MAP[req.status as Status].variant}>{STATUS_MAP[req.status as Status].label}</Badge>
                  <ChevronRight className="w-4 h-4 text-stone-300" />
                </div>
              </CardBody>
            </Card>
          ))}
        </div>

        {/* Detail */}
        <div className="lg:col-span-3">
          {!selectedReq ? (
            <div className="flex items-center justify-center h-64 text-stone-300 text-sm bg-stone-50 rounded-2xl border border-dashed border-stone-200">
              Selecciona una solicitud para ver el detalle
            </div>
          ) : (
            <Card>
              <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar name={selectedReq.student.name} size="lg" />
                  <div>
                    <h3 className="font-semibold text-stone-900">{selectedReq.student.name}</h3>
                    <p className="text-sm text-stone-400">
                      Recibida {new Date(selectedReq.createdAt).toLocaleDateString('es')}
                    </p>
                  </div>
                </div>
                <Badge variant={STATUS_MAP[selectedReq.status as Status].variant}>
                  {STATUS_MAP[selectedReq.status as Status].label}
                </Badge>
              </div>
              <CardBody>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-3">Cuestionario del alumno</h4>
                    <div className="space-y-2.5">
                      {[
                        { label: 'Instrumento', value: selectedReq.student.instrument },
                        { label: 'Edad', value: `${selectedReq.student.age} años` },
                        { label: 'Experiencia previa', value: selectedReq.student.experience },
                        { label: 'Objetivo', value: selectedReq.student.objective },
                        { label: 'Zona preferida', value: selectedReq.student.preferredZone },
                        { label: 'Disponibilidad', value: selectedReq.student.availability },
                      ].map(({ label, value }) => (
                        <div key={label} className="flex justify-between text-sm">
                          <span className="text-stone-400">{label}</span>
                          <span className="font-medium text-stone-700">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-3">Familia</h4>
                    <div className="space-y-2">
                      <div className="font-medium text-stone-700 text-sm">{selectedReq.student.family.name}</div>
                      {selectedReq.student.family.phone && (
                        <div className="text-sm text-stone-400">📞 {selectedReq.student.family.phone}</div>
                      )}
                      {selectedReq.student.photoConsent && (
                        <Badge variant="success">✓ Autoriza fotos/vídeo</Badge>
                      )}
                    </div>
                    {selectedReq.message && (
                      <div className="mt-4 p-3 bg-stone-50 rounded-xl text-sm text-stone-600 italic">
                        "{selectedReq.message}"
                      </div>
                    )}
                  </div>
                </div>

                {selectedReq.status === 'PENDING' && (
                  <div className="flex gap-3 mt-6 pt-5 border-t border-stone-100">
                    <Button
                      className="flex-1"
                      onClick={() => updateStatus.mutate({ requestId: selectedReq.id, status: 'ACCEPTED' })}
                      loading={updateStatus.isPending}
                    >
                      <Check className="w-4 h-4" /> Aceptar y proponer audición
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => updateStatus.mutate({ requestId: selectedReq.id, status: 'REJECTED' })}
                    >
                      <X className="w-4 h-4" /> Rechazar
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => updateStatus.mutate({ requestId: selectedReq.id, status: 'MORE_INFO' })}
                    >
                      <MessageSquare className="w-4 h-4" /> Más info
                    </Button>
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
