import { trpc } from '@/trpc';
import { Card, CardBody } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Calendar, MapPin, Music } from 'lucide-react';

export default function FamilyAgenda() {
  const { data: family } = trpc.family.me.useQuery();
  const students = family?.students ?? [];
  const hasStudents = students.length > 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Agenda del alumno</h1>
        <p className="text-stone-400 text-sm mt-1">Próximas clases y horario semanal</p>
      </div>

      {!hasStudents ? (
        <div className="flex flex-col items-center justify-center h-48 text-stone-400 text-sm bg-stone-50 rounded-2xl border border-dashed gap-2">
          <Music className="w-8 h-8" />
          <p>Aún no tienes alumnos dados de alta.</p>
          <a href="/family/registration" className="text-amber-600 underline">Dar de alta un alumno</a>
        </div>
      ) : (
        students.map((student) => {
          const acceptedRequests = student.requests.filter((r) => r.status === 'ACCEPTED');
          const pendingAudition = acceptedRequests.find((r) => r.audition?.status === 'CONFIRMED');

          return (
            <div key={student.id} className="space-y-4">
              {/* Student header */}
              <div className="flex items-center gap-4">
                <Avatar name={student.name} size="lg" />
                <div>
                  <h2 className="font-semibold text-stone-900 text-lg">{student.name}</h2>
                  <div className="text-stone-400 text-sm">🎵 {student.instrument} · {student.age} años</div>
                </div>
              </div>

              {/* Next class highlight */}
              {pendingAudition?.audition && (
                <Card className="bg-amber-50 border-amber-200">
                  <CardBody>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-medium text-amber-600 uppercase tracking-wide mb-1">Próxima audición</div>
                        <div className="font-semibold text-stone-900">
                          con {pendingAudition.teacher.name}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-stone-500 mt-1">
                          {pendingAudition.audition.proposedDate && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {new Date(pendingAudition.audition.proposedDate).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}
                            </span>
                          )}
                          {pendingAudition.audition.roomId && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" />
                              Sala confirmada
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              )}

              {/* Requests status */}
              {student.requests.length > 0 && (
                <Card>
                  <div className="px-5 py-4 border-b border-stone-100">
                    <h3 className="font-semibold text-stone-800 text-sm">Solicitudes activas</h3>
                  </div>
                  <div className="divide-y divide-stone-100">
                    {student.requests.map((req) => (
                      <div key={req.id} className="flex items-center gap-4 px-5 py-3">
                        <Avatar name={req.teacher.name} size="sm" />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-stone-700">{req.teacher.name}</div>
                          <div className="text-xs text-stone-400">🎵 {req.teacher.instrument}</div>
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          req.status === 'ACCEPTED' ? 'bg-emerald-50 text-emerald-700' :
                          req.status === 'PENDING' ? 'bg-amber-50 text-amber-700' :
                          'bg-red-50 text-red-600'
                        }`}>
                          {req.status === 'ACCEPTED' ? 'Aceptada' : req.status === 'PENDING' ? 'Pendiente' : 'Rechazada'}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Empty state */}
              {student.requests.length === 0 && (
                <Card>
                  <CardBody className="text-center py-6 text-stone-400 text-sm">
                    <Music className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p>No hay clases agendadas aún.</p>
                    <a href="/family/find-teacher" className="text-amber-600 underline text-sm">Buscar un profesor</a>
                  </CardBody>
                </Card>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
