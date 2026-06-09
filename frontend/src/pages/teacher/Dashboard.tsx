import { Link } from 'react-router-dom';
import { Calendar, BookOpen, ClipboardList, Clock, ArrowRight } from 'lucide-react';
import { trpc } from '@/trpc';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DAYS_ES, CLASS_COLORS } from '@/lib/utils';

const today = new Date();
const todayLabel = `${DAYS_ES[today.getDay() === 0 ? 6 : today.getDay() - 1]} ${today.getDate()} ${today.toLocaleString('es', { month: 'short' })}`;

export default function TeacherDashboard() {
  const { data, isLoading } = trpc.teacher.dashboard.useQuery();

  if (isLoading) return <LoadingDashboard />;

  const { teacher, todayClasses, pendingRequests, todayBookings } = data || {};
  const nextClass = todayClasses?.[0];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            Buenos días, {teacher?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-stone-400 mt-0.5">{todayLabel}</p>
        </div>
        <Link to="/teacher/reserve">
          <Button size="sm"><BookOpen className="w-4 h-4" /> Reservar aula</Button>
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Clases hoy', value: todayClasses?.length ?? 0, icon: Calendar, color: 'text-amber-600' },
          { label: 'Solicitudes pendientes', value: pendingRequests ?? 0, icon: ClipboardList, color: 'text-rose-600' },
          { label: 'Reservas activas', value: todayBookings?.length ?? 0, icon: BookOpen, color: 'text-emerald-600' },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardBody className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-stone-50 flex items-center justify-center">
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div>
                <div className="text-2xl font-bold text-stone-900">{value}</div>
                <div className="text-xs text-stone-400">{label}</div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Next class highlight */}
      {nextClass && (
        <Card className="bg-amber-50 border-amber-200">
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-amber-600 uppercase tracking-wide mb-1">Próxima clase</div>
                <div className="font-semibold text-stone-900 text-lg">{nextClass.subject}</div>
                <div className="text-stone-500 text-sm">{nextClass.room.name} · {nextClass.startTime}–{nextClass.endTime}</div>
              </div>
              <div className="flex items-center gap-2 text-amber-700">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">Hoy</span>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's classes */}
        <Card>
          <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
            <h2 className="font-semibold text-stone-900">Clases de hoy</h2>
            <Link to="/teacher/schedule" className="text-amber-600 text-sm hover:underline flex items-center gap-1">
              Ver horario <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <CardBody>
            {todayClasses?.length === 0 ? (
              <p className="text-stone-400 text-sm text-center py-4">Sin clases hoy</p>
            ) : (
              <div className="space-y-2">
                {todayClasses?.map((cls, i) => (
                  <div key={cls.id} className={`flex items-center gap-3 p-3 rounded-xl border ${CLASS_COLORS[i % CLASS_COLORS.length].bg} ${CLASS_COLORS[i % CLASS_COLORS.length].border}`}>
                    <span className="text-xs font-bold text-stone-500 w-12">{cls.startTime}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-stone-800 text-sm truncate">{cls.subject}</div>
                      <div className="text-xs text-stone-500 truncate">{cls.room.name}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Quick actions */}
        <Card>
          <div className="px-5 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-900">Acceso rápido</h2>
          </div>
          <CardBody>
            <div className="space-y-2">
              {[
                { to: '/teacher/requests', icon: ClipboardList, label: 'Ver solicitudes', badge: pendingRequests && pendingRequests > 0 ? `${pendingRequests} pendientes` : null, badgeVariant: 'error' as const },
                { to: '/teacher/auditions', icon: Calendar, label: 'Mis audiciones', badge: null, badgeVariant: 'info' as const },
                { to: '/teacher/rooms', icon: BookOpen, label: 'Aulas libres en Berlín', badge: null, badgeVariant: 'success' as const },
                { to: '/teacher/profile', icon: ClipboardList, label: 'Editar mi perfil', badge: null, badgeVariant: 'default' as const },
              ].map(({ to, icon: Icon, label, badge, badgeVariant }) => (
                <Link key={to} to={to} className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors group">
                  <div className="w-8 h-8 bg-stone-100 rounded-lg flex items-center justify-center group-hover:bg-amber-50">
                    <Icon className="w-4 h-4 text-stone-500 group-hover:text-amber-600" />
                  </div>
                  <span className="flex-1 text-sm font-medium text-stone-700">{label}</span>
                  {badge && <Badge variant={badgeVariant}>{badge}</Badge>}
                  <ArrowRight className="w-3.5 h-3.5 text-stone-300 group-hover:text-amber-500" />
                </Link>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function LoadingDashboard() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-pulse">
      <div className="h-8 bg-stone-200 rounded-xl w-64" />
      <div className="grid grid-cols-3 gap-4">{[1,2,3].map(i=><div key={i} className="h-24 bg-stone-200 rounded-2xl"/>)}</div>
      <div className="h-24 bg-stone-200 rounded-2xl"/>
    </div>
  );
}
