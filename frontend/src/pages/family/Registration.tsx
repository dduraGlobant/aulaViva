import { useState } from 'react';
import { trpc } from '@/trpc';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { BERLIN_DISTRICTS, INSTRUMENTS } from '@/lib/utils';
import { ChevronRight, Shield } from 'lucide-react';

const STEPS = ['Sobre el alumno', 'Disponibilidad y zona', 'Consentimiento'];

const EXPERIENCES = ['Ninguna', 'Menos de 1 año', '1–3 años', 'Más de 3 años'];
const OBJECTIVES = ['Hobby', 'Examen oficial', 'Profesional'];
const AGES = ['3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16+'];

export default function Registration() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '', age: '7', instrument: 'Violín', experience: 'Ninguna',
    objective: 'Hobby', preferredZone: 'Mitte', availability: '', photoConsent: false,
  });
  const [studentId, setStudentId] = useState<string | null>(null);
  const { refetch } = trpc.family.me.useQuery();

  const upsert = trpc.family.upsertStudent.useMutation({
    onSuccess: (data) => { setStudentId(data.id); setStep(s => s + 1); refetch(); },
  });

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      if (step === 1) {
        upsert.mutate({ ...form, age: parseInt(form.age), studentId: studentId || undefined });
      } else {
        setStep((s) => s + 1);
      }
    }
  };

  const handleConsentSave = () => {
    if (studentId) {
      upsert.mutate({ ...form, age: parseInt(form.age), studentId, photoConsent: form.photoConsent });
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900">Alta del alumno</h1>
        <p className="text-stone-400 text-sm mt-1">Rellena los datos para encontrar el profe ideal</p>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
              i < step ? 'bg-amber-500 text-white' :
              i === step ? 'bg-amber-500 text-white ring-4 ring-amber-100' :
              'bg-stone-200 text-stone-400'
            }`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span className={`text-sm ${i === step ? 'font-medium text-stone-800' : 'text-stone-400'}`}>{s}</span>
            {i < STEPS.length - 1 && <ChevronRight className="w-4 h-4 text-stone-300" />}
          </div>
        ))}
      </div>

      <Card>
        <CardBody>
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="font-semibold text-stone-900">Datos del alumno</h2>
              <Input label="Nombre del alumno" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Lukas Meyer" />
              <div className="grid grid-cols-2 gap-4">
                <Select label="Edad" value={form.age} onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}>
                  {AGES.map((a) => <option key={a} value={a}>{a} años</option>)}
                </Select>
                <Select label="Instrumento" value={form.instrument} onChange={(e) => setForm((f) => ({ ...f, instrument: e.target.value }))}>
                  {INSTRUMENTS.map((i) => <option key={i} value={i}>{i}</option>)}
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Select label="Experiencia musical previa" value={form.experience} onChange={(e) => setForm((f) => ({ ...f, experience: e.target.value }))}>
                  {EXPERIENCES.map((e) => <option key={e} value={e}>{e}</option>)}
                </Select>
                <Select label="Objetivo" value={form.objective} onChange={(e) => setForm((f) => ({ ...f, objective: e.target.value }))}>
                  {OBJECTIVES.map((o) => <option key={o} value={o}>{o}</option>)}
                </Select>
              </div>
              <Button className="w-full" onClick={() => setStep(1)} disabled={!form.name}>
                Continuar →
              </Button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-semibold text-stone-900">Zona y disponibilidad</h2>
              <Select label="Zona preferida en Berlín" value={form.preferredZone} onChange={(e) => setForm((f) => ({ ...f, preferredZone: e.target.value }))}>
                {BERLIN_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </Select>
              <div>
                <div className="text-sm font-medium text-stone-700 mb-2">Disponibilidad horaria</div>
                <div className="flex flex-wrap gap-2">
                  {['Mañanas', 'Tardes', 'Tardes L–X', 'Fines de semana', 'L–V flexible'].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setForm((f) => ({ ...f, availability: opt }))}
                      className={`px-3 py-2 rounded-xl text-sm border font-medium transition-colors ${
                        form.availability === opt ? 'bg-amber-500 border-amber-500 text-white' : 'border-stone-200 text-stone-600 hover:border-stone-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="ghost" onClick={() => setStep(0)}>← Atrás</Button>
                <Button className="flex-1" onClick={handleNext} loading={upsert.isPending} disabled={!form.availability}>
                  Continuar →
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <h2 className="font-semibold text-stone-900">Fotos y vídeos</h2>
                  <p className="text-sm text-stone-400">Permiso de imagen del alumno</p>
                </div>
              </div>
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-sm text-stone-600 space-y-2">
                <p>Los profesores pueden grabar pequeños vídeos de clase con su móvil para seguir el progreso.</p>
                <ul className="list-disc list-inside space-y-1 text-stone-500">
                  <li>Solo uso pedagógico interno</li>
                  <li>Nunca se publican sin avisar</li>
                  <li>Puedes retirar el permiso cuando quieras</li>
                </ul>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setForm((f) => ({ ...f, photoConsent: false }))}
                  className={`flex-1 p-3 rounded-xl border text-sm font-medium transition-colors ${
                    !form.photoConsent ? 'bg-stone-100 border-stone-300 text-stone-700' : 'border-stone-200 text-stone-400'
                  }`}
                >
                  No autorizo
                </button>
                <button
                  onClick={() => setForm((f) => ({ ...f, photoConsent: true }))}
                  className={`flex-1 p-3 rounded-xl border text-sm font-medium transition-colors ${
                    form.photoConsent ? 'bg-amber-500 border-amber-500 text-white' : 'border-stone-200 text-stone-400'
                  }`}
                >
                  Autorizo
                </button>
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="ghost" onClick={() => setStep(1)}>← Atrás</Button>
                <Button className="flex-1" onClick={handleConsentSave} loading={upsert.isPending}>
                  Guardar y continuar →
                </Button>
              </div>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
