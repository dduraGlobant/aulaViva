import { useState, useEffect } from 'react';
import { trpc } from '@/trpc';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { BERLIN_DISTRICTS } from '@/lib/utils';
import { Check, Edit2 } from 'lucide-react';

const METHODOLOGIES = ['Suzuki', 'Tradicional'];
const MODALITIES = ['Presencial', 'Online'];
const FORMATS = ['Individual', 'Grupo'];

function MultiToggle({ label, options, value, onChange }: {
  label: string; options: string[]; value: string[]; onChange: (v: string[]) => void;
}) {
  const toggle = (opt: string) => onChange(value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt]);
  return (
    <div className="space-y-1.5">
      <div className="text-sm font-medium text-stone-700">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => toggle(opt)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              value.includes(opt)
                ? 'bg-amber-500 border-amber-500 text-white'
                : 'border-stone-200 text-stone-600 hover:border-stone-300'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function TeacherProfile() {
  const { data: teacher, refetch } = trpc.teacher.me.useQuery();
  const update = trpc.teacher.update.useMutation({ onSuccess: () => { refetch(); setSaved(true); setTimeout(() => setSaved(false), 2000); } });
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: '', instrument: '', speciality: '', bio: '',
    methodology: [] as string[], modality: [] as string[], format: [] as string[],
    subjects: [] as string[], zones: [] as string[], material: '', weeklyHours: 0,
  });

  useEffect(() => {
    if (teacher) {
      setForm({
        name: teacher.name, instrument: teacher.instrument,
        speciality: teacher.speciality || '', bio: teacher.bio || '',
        methodology: teacher.methodology, modality: teacher.modality, format: teacher.format,
        subjects: teacher.subjects, zones: teacher.zones, material: teacher.material || '',
        weeklyHours: teacher.weeklyHours || 0,
      });
    }
  }, [teacher]);

  if (!teacher) return <div className="flex items-center justify-center h-64 text-stone-400">Cargando perfil...</div>;

  const handleSave = () => update.mutate(form);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-900">Mi perfil</h1>
        {!editing ? (
          <Button variant="secondary" onClick={() => setEditing(true)}>
            <Edit2 className="w-4 h-4" /> Editar
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button onClick={handleSave} loading={update.isPending}>
              {saved ? <><Check className="w-4 h-4" /> Guardado</> : 'Guardar cambios'}
            </Button>
            <Button variant="ghost" onClick={() => setEditing(false)}>Cancelar</Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: photo + summary */}
        <div className="space-y-4">
          <Card>
            <CardBody className="flex flex-col items-center gap-3 pt-6">
              <Avatar name={teacher.name} size="xl" />
              <div className="text-center">
                <h2 className="font-semibold text-stone-900 text-lg">{teacher.name}</h2>
                <div className="text-stone-400 text-sm mt-0.5">🎵 {teacher.instrument}</div>
              </div>
              <div className="w-full grid grid-cols-2 gap-2 pt-2 border-t border-stone-100">
                <div className="text-center">
                  <div className="text-2xl font-bold text-stone-900">{teacher.weeklyHours || 0}</div>
                  <div className="text-xs text-stone-400">h/semana</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-stone-900">{teacher.subjects.length}</div>
                  <div className="text-xs text-stone-400">asignaturas</div>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Methodology chips */}
          <Card>
            <CardBody className="space-y-3">
              <h3 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">Metodología</h3>
              <div className="flex flex-wrap gap-1.5">
                {[...teacher.methodology, ...teacher.modality, ...teacher.format].map((m) => (
                  <span key={m} className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-medium">{m}</span>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="space-y-2">
              <h3 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">Zonas</h3>
              <div className="flex flex-wrap gap-1.5">
                {teacher.zones.map((z) => (
                  <span key={z} className="px-2.5 py-1 bg-stone-100 text-stone-600 rounded-full text-xs">{z}</span>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Right: editable fields */}
        <div className="lg:col-span-2 space-y-4">
          {editing ? (
            <>
              <Card>
                <div className="px-5 py-4 border-b border-stone-100">
                  <h3 className="font-semibold text-stone-800">Datos personales</h3>
                </div>
                <CardBody className="space-y-4">
                  <Input label="Nombre completo" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Instrumento principal" value={form.instrument} onChange={(e) => setForm((f) => ({ ...f, instrument: e.target.value }))} />
                    <Input label="Especialidad" value={form.speciality} onChange={(e) => setForm((f) => ({ ...f, speciality: e.target.value }))} />
                  </div>
                  <Input label="Horas semanales" type="number" value={form.weeklyHours} onChange={(e) => setForm((f) => ({ ...f, weeklyHours: Number(e.target.value) }))} />
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-stone-700">Bio</label>
                    <textarea
                      className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      rows={3}
                      value={form.bio}
                      onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                      placeholder="Cuéntanos sobre tu trayectoria..."
                    />
                  </div>
                </CardBody>
              </Card>

              <Card>
                <div className="px-5 py-4 border-b border-stone-100">
                  <h3 className="font-semibold text-stone-800">Metodología y enfoque</h3>
                </div>
                <CardBody className="space-y-4">
                  <MultiToggle label="Metodología" options={METHODOLOGIES} value={form.methodology} onChange={(v) => setForm((f) => ({ ...f, methodology: v }))} />
                  <MultiToggle label="Modalidad" options={MODALITIES} value={form.modality} onChange={(v) => setForm((f) => ({ ...f, modality: v }))} />
                  <MultiToggle label="Formato" options={FORMATS} value={form.format} onChange={(v) => setForm((f) => ({ ...f, format: v }))} />
                </CardBody>
              </Card>

              <Card>
                <div className="px-5 py-4 border-b border-stone-100">
                  <h3 className="font-semibold text-stone-800">Zonas donde das clase</h3>
                </div>
                <CardBody>
                  <MultiToggle label="" options={BERLIN_DISTRICTS} value={form.zones} onChange={(v) => setForm((f) => ({ ...f, zones: v }))} />
                </CardBody>
              </Card>

              <Card>
                <div className="px-5 py-4 border-b border-stone-100">
                  <h3 className="font-semibold text-stone-800">Material que usas</h3>
                </div>
                <CardBody>
                  <textarea
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    rows={3}
                    value={form.material}
                    onChange={(e) => setForm((f) => ({ ...f, material: e.target.value }))}
                    placeholder="Método Suzuki vol. 1–3, partituras propias..."
                  />
                </CardBody>
              </Card>
            </>
          ) : (
            <>
              <Card>
                <CardBody className="space-y-3">
                  <h3 className="font-semibold text-stone-800">Asignaturas</h3>
                  <div className="flex flex-wrap gap-2">
                    {teacher.subjects.map((s) => (
                      <span key={s} className="px-3 py-1 bg-stone-100 text-stone-600 rounded-full text-sm">{s}</span>
                    ))}
                  </div>
                </CardBody>
              </Card>
              {teacher.material && (
                <Card>
                  <CardBody>
                    <h3 className="font-semibold text-stone-800 mb-2">Material que usa</h3>
                    <p className="text-sm text-stone-500">{teacher.material}</p>
                  </CardBody>
                </Card>
              )}
              {teacher.bio && (
                <Card>
                  <CardBody>
                    <h3 className="font-semibold text-stone-800 mb-2">Sobre mí</h3>
                    <p className="text-sm text-stone-500">{teacher.bio}</p>
                  </CardBody>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
