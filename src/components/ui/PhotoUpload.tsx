'use client';

import { MAX_FOTOS, MAX_FOTO_SIZE, FOTO_TIPOS } from '@/lib/constants';
import { toast } from 'sonner';

interface PhotoUploadProps {
  fotos: string[];
  onChange: (fotos: string[]) => void;
  label?: string;
  max?: number;
  required?: boolean;
}

export function PhotoUpload({
  fotos,
  onChange,
  label = 'Fotos',
  max = MAX_FOTOS,
  required = false,
}: PhotoUploadProps) {
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;

    if (fotos.length + files.length > max) {
      toast.error(`Máximo de ${max} fotos por registro`);
      return;
    }

    Array.from(files).forEach((file) => {
      if (!FOTO_TIPOS.includes(file.type)) {
        toast.error('Formato não permitido. Use JPG, PNG ou WEBP');
        return;
      }
      if (file.size > MAX_FOTO_SIZE) {
        toast.error('Arquivo excede 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        onChange([...fotos, reader.result as string]);
      };
      reader.onerror = () => toast.error('Erro ao carregar foto. Tente novamente.');
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label} {required && '*'}
      </label>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFileChange}
        className="text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-red-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-red-600"
      />
      {fotos.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {fotos.map((foto, i) => (
            <div key={i} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={foto}
                alt={`Preview ${i + 1}`}
                className="h-20 w-full rounded-lg object-cover"
              />
              <button
                type="button"
                onClick={() => onChange(fotos.filter((_, idx) => idx !== i))}
                className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-xs text-white"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
