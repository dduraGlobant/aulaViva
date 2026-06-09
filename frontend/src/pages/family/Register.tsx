import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Music2, User, Mail, Lock, Phone } from 'lucide-react';
import { trpc } from '@/trpc';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function Register() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({ username: '', email: '', password: '', name: '', phone: '' });
  const [error, setError] = useState('');

  const register = trpc.family.register.useMutation({
    onSuccess: async () => {
      // Auto-login after register
      try {
        const result = await fetch('/trpc/auth.login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ json: { username: form.username, password: form.password } }),
        });
        const data = await result.json();
        if (data.result?.data?.json) {
          const { token, user } = data.result.data.json;
          setAuth(token, user);
          navigate('/family');
        } else {
          navigate('/login');
        }
      } catch {
        navigate('/login');
      }
    },
    onError: (e) => setError(e.message),
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-stone-50 to-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
            <Music2 className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-stone-900">Aula Viva · Registro</span>
        </div>

        <h2 className="text-2xl font-bold text-stone-900 mb-1">Crear cuenta de familia</h2>
        <p className="text-stone-500 text-sm mb-8">Busca el profe ideal para tu alumno en Berlín</p>

        <form onSubmit={(e) => { e.preventDefault(); register.mutate(form); }} className="space-y-4">
          <Input label="Nombre completo" placeholder="Klara Meyer" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} icon={<User className="w-4 h-4" />} />
          <Input label="Usuario" placeholder="klara.meyer" value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))} icon={<User className="w-4 h-4" />} />
          <Input label="Email" type="email" placeholder="klara@example.com" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} icon={<Mail className="w-4 h-4" />} />
          <Input label="Teléfono (opcional)" placeholder="+49 30..." value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} icon={<Phone className="w-4 h-4" />} />
          <Input label="Contraseña" type="password" placeholder="••••••••" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} icon={<Lock className="w-4 h-4" />} />

          {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-3.5 py-2.5">{error}</div>}

          <Button type="submit" className="w-full" size="lg" loading={register.isPending}>
            Crear cuenta
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-400">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-amber-600 hover:underline font-medium">Iniciar sesión</Link>
        </p>
      </div>
    </div>
  );
}
