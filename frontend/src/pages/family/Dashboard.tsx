import { Link } from 'react-router-dom';
import { trpc } from '@/trpc';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { useAuthStore } from '@/store/auth';
import { Users, Search, Bell, Calendar, ArrowRight } from 'lucide-react';

export default function FamilyDashboard() {
  const { user } = useAuthStore();
  const { data: family } = trpc.family.me.useQuery();
  const students = family?.students ?? [];
  const firstName = user?.username?.split('.')[0] || 'Familia';

  const pendingRequests = students.flatMap((s) => s.requests).filter((r) => r.status === 'PENDING').length;
  const acceptedRequests = students.flatMap((s) => s.requests).filter((r) => r.status === 'ACCEPTED').length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">¡Hola, {firstName}! 👋</h1>
        <p className="text-stone-400 mt-0.5">Gestiona las clases de tu familia</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Alumnos', value: students.length, icon: Users, color: 'text-blue-500' },
          { label: 'Solicitudes pendientes', value: pendingRequests, icon: Bell, color: 'text-amber-500' },
          { label: 'Clases activas', value: acceptedRequests, icon: Calendar, color: 'text-emerald-500' },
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

      {/* Students */}
      {students.length > 0 && (
        <Card>
          <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
            <h2 className="font-semibold text-stone-900">Tus alumnos</h2>
            <Link to="/family/registration" className="text-amber-600 text-sm hover:underline">+ Añadir alumno</Link>
          </div>
          <div className="divide-y divide-stone-100">
            {students.map((s) => (
              <div key={s.id} className="flex items-center gap-4 px-5 py-4">
                <Avatar name={s.name} size="md" />
                <div className="flex-1">
                  <div className="font-medium text-stone-800">{s.name}</div>
                  <div className="text-sm text-stone-400">🎵 {s.instrument} · {s.age} años</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-stone-400">
                    {s.requests.filter((r) => r.status === 'ACCEPTED').length} clases activas
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Quick actions */}
      <Card>
        <div className="px-5 py-4 border-b border-stone-100">
          <h2 className="font-semibold text-stone-900">Acceso rápido</h2>
        </div>
        <CardBody>
          <div className="space-y-2">
            {[
              { to: '/family/registration', icon: Users, label: students.length === 0 ? 'Dar de alta a tu primer alumno' : 'Gestionar alumnos' },
              { to: '/family/find-teacher', icon: Search, label: 'Buscar profesor en Berlín' },
              { to: '/family/my-request', icon: Bell, label: 'Ver estado de solicitudes' },
              { to: '/family/agenda', icon: Calendar, label: 'Ver agenda de clases' },
            ].map(({ to, icon: Icon, label }) => (
              <Link key={to} to={to} className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors group">
                <div className="w-8 h-8 bg-stone-100 rounded-lg flex items-center justify-center group-hover:bg-amber-50">
                  <Icon className="w-4 h-4 text-stone-500 group-hover:text-amber-600" />
                </div>
                <span className="flex-1 text-sm font-medium text-stone-700">{label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-stone-300 group-hover:text-amber-500" />
              </Link>
            ))}
          </div>
        </CardBody>
      </Card>

      {students.length === 0 && (
        <div className="text-center py-8">
          <p className="text-stone-400 text-sm mb-4">Empieza dando de alta a tu alumno para encontrar un profesor</p>
          <Link to="/family/registration">
            <Button size="lg">Dar de alta a mi alumno →</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
