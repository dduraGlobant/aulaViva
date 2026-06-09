import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Music2, Lock, User } from 'lucide-react';
import { trpc } from '@/trpc';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function Login() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      setAuth(data.token, data.user as Parameters<typeof setAuth>[1]);
      if (data.user.role === 'TEACHER' || data.user.role === 'ADMIN') {
        navigate('/teacher');
      } else {
        navigate('/family');
      }
    },
    onError: (e) => setError(e.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    loginMutation.mutate({ username, password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-stone-50 to-white flex">
      {/* Left panel – branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-amber-500 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="absolute text-white text-6xl font-bold select-none" style={{ top: `${(i * 13 + 5) % 100}%`, left: `${(i * 17 + 3) % 90}%`, transform: 'rotate(-15deg)' }}>♪</div>
          ))}
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Music2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-xl">Aula Viva</span>
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight">
            Clases de música<br />por todo Berlín
          </h1>
          <p className="mt-4 text-amber-100 text-lg">
            200 profesores · 300 aulas · una sola plataforma
          </p>
        </div>
        <div className="relative z-10 space-y-3">
          {[
            { icon: '🎻', text: 'Gestiona tu horario semanal' },
            { icon: '🏫', text: 'Reserva aulas en 9 distritos' },
            { icon: '👪', text: 'Conecta familias con profesores' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3 text-amber-100">
              <span className="text-lg">{icon}</span>
              <span className="text-sm">{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel – form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
              <Music2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-stone-900">Aula Viva</span>
          </div>

          <h2 className="text-2xl font-bold text-stone-900 mb-1">Bienvenido de nuevo</h2>
          <p className="text-stone-500 text-sm mb-8">Accede con tu cuenta del conservatorio</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Usuario"
              placeholder="nombre.apellido"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              icon={<User className="w-4 h-4" />}
              autoComplete="username"
            />
            <Input
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock className="w-4 h-4" />}
              autoComplete="current-password"
            />

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-3.5 py-2.5">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" size="lg" loading={loginMutation.isPending}>
              Entrar
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-stone-400">
            ¿Sin cuenta?{' '}
            <a href="/family/register" className="text-amber-600 hover:underline font-medium">
              Registrarse como familia
            </a>
          </p>

          <div className="mt-8 p-4 bg-stone-50 rounded-xl border border-stone-200">
            <p className="text-xs text-stone-500 font-medium mb-2">Cuentas de prueba</p>
            <div className="space-y-1 text-xs text-stone-400">
              <div>🎻 Profe: <code className="text-stone-600">marta.ruiz</code> / <code className="text-stone-600">teacher123</code></div>
              <div>👪 Familia: <code className="text-stone-600">klara.meyer</code> / <code className="text-stone-600">family123</code></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
