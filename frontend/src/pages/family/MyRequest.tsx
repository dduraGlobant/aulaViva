import { trpc } from '@/trpc';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { TimelineSteps } from '@/components/TimelineSteps';

export default function MyRequest() {
  const { data: requests = [] } = trpc.requests.forFamily.useQuery();
  const confirm = trpc.auditions.confirm.useMutation();

  if (requests.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-bold text-stone-900 mb-2">Mi solicitud</h1>
        <div className="flex items-center justify-center h-48 text-stone-400 text-sm bg-stone-50 rounded-2xl border border-dashed">
          No tienes solicitudes activas.{' '}
          <a href="/family/find-teacher" className="text-amber-600 underline ml-1">Buscar un profe</a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Mi solicitud</h1>
        <p className="text-stone-400 text-sm mt-1">Estado de la solicitud con el profesor</p>
      </div>

      {requests.map((req) => {
        const audition = req.audition ?? null;

        const steps = [
          {
            label: 'Solicitud enviada',
            date: new Date(req.createdAt).toLocaleDateString('es', { day: 'numeric', month: 'short' }),
            status: 'done' as const,
          },
          {
            label: req.status === 'PENDING' ? 'Esperando respuesta del profe...' : req.status === 'REJECTED' ? 'Solicitud rechazada' : 'Profe la aceptó',
            date: req.status !== 'PENDING' ? new Date(req.updatedAt).toLocaleDateString('es', { day: 'numeric', month: 'short' }) : undefined,
            status: req.status === 'PENDING' ? 'current' as const : req.status === 'REJECTED' ? 'current' as const : 'done' as const,
          },
          {
            label: 'Audición propuesta',
            description: audition
              ? `${audition.proposedDate ? new Date(audition.proposedDate).toLocaleDateString('es', { day: 'numeric', month: 'short', weekday: 'short' }) : ''} · ${audition.startTime || ''} · ${audition.room?.name || ''}`
              : undefined,
            status: !audition ? 'pending' as const : audition.status === 'PROPOSED' ? 'current' as const : 'done' as const,
            action: audition?.status === 'PROPOSED' ? (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => confirm.mutate({ auditionId: audition.id })} loading={confirm.isPending}>
                  Confirmar
                </Button>
                <Button size="sm" variant="ghost">Proponer otro hueco</Button>
              </div>
            ) : undefined,
          },
          {
            label: 'Empiezan las clases',
            description: audition?.status === 'COMPLETED' ? 'Clase aceptada' : 'Por confirmar',
            status: audition?.status === 'COMPLETED' ? 'done' as const : 'pending' as const,
          },
        ];

        return (
          <Card key={req.id}>
            <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={req.teacher.name} size="md" />
                <div>
                  <h3 className="font-semibold text-stone-900">{req.student.name} → {req.teacher.name}</h3>
                  <p className="text-sm text-stone-400">🎵 {req.student.instrument}</p>
                </div>
              </div>
              <Badge variant={req.status === 'ACCEPTED' ? 'success' : req.status === 'REJECTED' ? 'error' : 'warning'}>
                {req.status === 'PENDING' ? 'Pendiente' : req.status === 'ACCEPTED' ? 'Aceptada' : req.status === 'REJECTED' ? 'Rechazada' : 'Más info'}
              </Badge>
            </div>
            <CardBody>
              <TimelineSteps steps={steps} />
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
}
