import React, { useState } from 'react';
import {
  UploadCloud,
  Sparkles,
  Shield,
  Palette,
  CheckCircle2,
  Info,
  FileImage,
  Timer,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { apiClient } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp'];
const ALLOWED_EXT = ['png', 'jpg', 'jpeg', 'webp'];

const formatFileSize = (size: number) => {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

export const CustomDesignsPage: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    inspiration: '',
  });

  const { refreshCart } = useCart();
  const { isAuthenticated } = useAuth();

  const processFiles = (incoming: FileList | File[]) => {
    const valid: File[] = [];
    const rejected: string[] = [];

    Array.from(incoming).forEach((file) => {
      const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
      const allowedMime = ALLOWED_MIME.includes(file.type);
      const allowedExt = ALLOWED_EXT.includes(extension);

      if (allowedMime || allowedExt) {
        valid.push(file);
      } else {
        rejected.push(file.name);
      }
    });

    if (rejected.length) {
      setError(
        `Nieobsługiwane pliki: ${rejected.join(', ')}. Akceptujemy tylko PNG, JPG, WEBP.`,
      );
      return;
    }

    setError(null);
    setFiles((prev) => [...prev, ...valid]);
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files?.length) {
      processFiles(event.dataTransfer.files);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) processFiles(event.target.files);
  };

  const handleFormChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const removeFile = (name: string) => {
    setFiles((prev) => prev.filter((file) => file.name !== name));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticated) {
      setError('Zaloguj się, aby wysłać brief i dodać projekt do koszyka.');
      return;
    }
    if (!files.length) {
      setError('Dodaj przynajmniej jeden plik projektu.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await apiClient.customDesigns.createDesign({
        title: formData.title,
        description: `${formData.description}\n\nInspiracje: ${formData.inspiration || 'brak'}`,
        fileUrl: files[0]?.name || 'uploaded-later',
      });

      await refreshCart();
      setSuccess(true);
      setFiles([]);
      setFormData({ title: '', description: '', inspiration: '' });
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      console.error('Failed to submit custom design', err);
      setError('Nie udało się wysłać briefu. Spróbuj ponownie.');
    } finally {
      setSubmitting(false);
    }
  };

  const flowSteps = [
    {
      title: 'Opowiedz nam o przestrzeni',
      description:
        'W kilku zdaniach opisz wnętrze, styl i atmosferę, którą chcesz zbudować.',
      emoji: '🧠',
    },
    {
      title: 'Dodaj inspiracje i projekt',
      description:
        'Upuść pliki referencyjne lub gotowy projekt – dbamy o jakość do 300 DPI.',
      emoji: '🖼️',
    },
    {
      title: 'Odbierz wizualizację',
      description:
        'W ciągu 48h wracamy z wyceną, korektą kolorów i podglądem realizacji.',
      emoji: '✨',
    },
  ];

  const valueCards = [
    {
      title: 'Kontrola jakości',
      description: 'Konsultujemy projekt z grafikiem i drukarnią zanim trafi na ścianę.',
      icon: <Shield className="h-6 w-6 text-coral" />,
    },
    {
      title: 'Kolorystyka Dekorillo',
      description: 'Paleta Navy × Coral zapewnia spójność z resztą wnętrza.',
      icon: <Palette className="h-6 w-6 text-coral" />,
    },
    {
      title: 'Ekspresowy kontakt',
      description: 'Średni czas odpowiedzi na brief: 2h w dni robocze.',
      icon: <Timer className="h-6 w-6 text-coral" />,
    },
  ];

  return (
    <div className="space-y-16">
      <section className="bg-gradient-to-br from-light-gray to-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid gap-12 lg:grid-cols-2 items-center">
          <div className="space-y-6">
            <p className="uppercase text-sm font-semibold tracking-[0.2em] text-coral">
              Custom Designs Studio
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-navy leading-tight">
              Stwórz projekt szyty na miarę
              <span className="text-coral block">Twojej ściany</span>
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed">
              Zespół Dekorillo pomaga dopracować każdy detal – od proporcji po wydruk.
              Dodaj inspiracje, a my przygotujemy wizualizację oraz wycenę.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg">
                Wyślij brief
                <UploadCloud className="ml-2 h-5 w-5" />
              </Button>
              <Button variant="outline" size="lg">
                Zobacz proces
              </Button>
            </div>
          </div>

          <div className="relative bg-white rounded-3xl border shadow-lg p-8 space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-2xl bg-coral/10 flex items-center justify-center text-3xl">
                🦎
              </div>
              <div>
                <p className="text-sm uppercase tracking-widest text-gray-500">Dekorator</p>
                <p className="text-xl font-semibold text-navy">Kameleon Kurator</p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <Sparkles className="h-4 w-4 text-coral" />
                <span>100% indywidualne grafiki pod wybrany format.</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-coral" />
                <span>Kontrola jakości kolorów i papieru premium.</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="h-4 w-4 text-coral" />
                <span>Wsparcie grafika na każdym etapie.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {flowSteps.map((step) => (
            <div
              key={step.title}
              className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md transition"
            >
              <div className="text-4xl mb-4">{step.emoji}</div>
              <h3 className="text-xl font-semibold text-navy mb-2">{step.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-navy">Prześlij brief i pliki</h2>
              <p className="text-gray-600 text-sm">
                Obsługujemy formaty PNG, JPG, WEBP do 10 MB. Możesz wrzucić kilka plików jednocześnie.
              </p>
            </div>

            <Input
              label="Tytuł projektu"
              name="title"
              value={formData.title}
              onChange={handleFormChange}
              placeholder="np. Plakat retro do salonu"
              required
            />

            <div className="space-y-2">
              <label className="text-sm font-medium text-navy">Opis projektu</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                className="w-full rounded-lg border border-gray-200 focus:border-coral focus:ring-coral/20 transition min-h-[120px] p-3 text-sm"
                placeholder="Opisz klimat, kolory, teksty lub elementy obowiązkowe…"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-navy">Linki / inspiracje</label>
              <textarea
                name="inspiration"
                value={formData.inspiration}
                onChange={handleFormChange}
                className="w-full rounded-lg border border-gray-200 focus:border-coral focus:ring-coral/20 transition min-h-[80px] p-3 text-sm"
                placeholder="Pinterest, Behance, zdjęcia wnętrza… (opcjonalnie)"
              />
            </div>

            <label
              htmlFor="design-files"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`relative flex flex-col items-center justify-center text-center border-2 border-dashed rounded-2xl p-8 transition cursor-pointer ${
                isDragging ? 'border-coral bg-coral/5' : 'border-gray-300'
              }`}
            >
              <UploadCloud className="h-10 w-10 text-coral mb-3" />
              <p className="text-navy font-semibold">Przeciągnij i upuść pliki tutaj</p>
              <p className="text-sm text-gray-600">
                lub <span className="text-coral font-medium">kliknij, aby wybrać z dysku</span>
              </p>
              <p className="text-xs text-gray-500 mt-2">PNG, JPG, WEBP – max 10 MB każdy</p>
              <input
                id="design-files"
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                multiple
                className="sr-only"
                onChange={handleFileInput}
              />
            </label>

            {!!files.length && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-navy">Wybrane pliki</p>
                <div className="space-y-2">
                  {files.map((file) => (
                    <div
                      key={file.name}
                      className="flex items-center justify-between border rounded-xl p-3 text-sm"
                    >
                      <div className="flex items-center space-x-3">
                        <FileImage className="h-5 w-5 text-coral" />
                        <div>
                          <p className="font-medium text-navy">{file.name}</p>
                          <p className="text-gray-500 text-xs">{formatFileSize(file.size)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(file.name)}
                        className="text-coral text-xs font-semibold hover:underline"
                      >
                        Usuń
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-center space-x-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                <Info className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center space-x-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
                <span>Brief wysłany! Wrócimy z odpowiedzią wkrótce.</span>
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" loading={submitting} disabled={submitting}>
              Wyślij brief do Dekorillo
            </Button>
          </form>

          <div className="space-y-6">
            <div className="rounded-3xl border bg-light-gray/60 p-6 space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gray-500">
                Co otrzymujesz?
              </p>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <Sparkles className="h-5 w-5 text-coral mt-1" />
                  <div>
                    <p className="font-medium text-navy">Moodboard i korekta kolorów</p>
                    <p className="text-sm text-gray-600">Dopasowanie do palety wnętrza i podgląd w aranżacji.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Shield className="h-5 w-5 text-coral mt-1" />
                  <div>
                    <p className="font-medium text-navy">Wsparcie drukarni</p>
                    <p className="text-sm text-gray-600">Dobieramy papier, gramaturę i format pod Twoją ścianę.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Palette className="h-5 w-5 text-coral mt-1" />
                  <div>
                    <p className="font-medium text-navy">Rewizje w pakiecie</p>
                    <p className="text-sm text-gray-600">Dwie darmowe poprawki zanim projekt trafi do druku.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              {valueCards.map((card) => (
                <div key={card.title} className="rounded-2xl border p-4 bg-white flex items-start space-x-4">
                  <div className="shrink-0">{card.icon}</div>
                  <div>
                    <p className="font-semibold text-navy">{card.title}</p>
                    <p className="text-sm text-gray-600">{card.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-gradient-to-r from-navy to-coral text-white p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3">
            <p className="uppercase text-xs tracking-[0.4em] text-white/60">Gotowy, by zacząć?</p>
            <h3 className="text-2xl font-semibold">Porozmawiaj z grafikiem Dekorillo już dziś</h3>
            <p className="text-sm text-white/80">
              Średni czas realizacji wizualizacji to 2 dni robocze. Pamiętaj, że możesz przesłać dowolną liczbę inspiracji.
            </p>
          </div>
          <Button variant="outline" className="text-navy bg-white hover:bg-white/90">
            Umów konsultację video
          </Button>
        </div>
      </section>
    </div>
  );
};
