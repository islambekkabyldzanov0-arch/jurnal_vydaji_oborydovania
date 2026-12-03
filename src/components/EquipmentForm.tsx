import { useState } from 'react';
import { EquipmentFormData, EquipmentCategory, EquipmentCondition, CATEGORIES, CONDITIONS } from '../types';
import { validateEquipmentForm, getCategoryIcon } from '../services';
import { ArrowLeft, Save, Camera, X } from 'lucide-react';

interface EquipmentFormProps {
  onSubmit: (data: EquipmentFormData) => void;
  onCancel: () => void;
  initialData?: EquipmentFormData;
  title?: string;
}

export default function EquipmentForm({ onSubmit, onCancel, initialData, title = 'Новое оборудование' }: EquipmentFormProps) {
  const [formData, setFormData] = useState<EquipmentFormData>(
    initialData || {
      name: '',
      inventoryNumber: '',
      category: 'другое',
      condition: 'исправно',
      photoUri: null,
    }
  );
  const [errors, setErrors] = useState<{ field: string; message: string }[]>([]);
  const [photoPreview, setPhotoPreview] = useState<string | null>(initialData?.photoUri || null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateEquipmentForm(formData);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors([]);
    onSubmit(formData);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Пожалуйста, выберите файл изображения');
      return;
    }

    // Ограничение размера 5MB
    if (file.size > 5 * 1024 * 1024) {
      alert('Размер файла не должен превышать 5 МБ');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setPhotoPreview(result);
      setFormData(prev => ({ ...prev, photoUri: result }));
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhotoPreview(null);
    setFormData(prev => ({ ...prev, photoUri: null }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <button
        onClick={onCancel}
        className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Назад
      </button>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-indigo-50">
          <h2 className="text-xl font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500 mt-1">Заполните информацию об оборудовании</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Photo upload */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Фотография</label>
            {photoPreview ? (
              <div className="relative w-full h-48 rounded-lg overflow-hidden border border-slate-200">
                <img src={photoPreview} alt="Превью" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={removePhoto}
                  className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-white rounded-full shadow-sm transition-colors"
                >
                  <X className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-200 rounded-lg cursor-pointer hover:border-blue-300 hover:bg-blue-50/50 transition-colors">
                <Camera className="w-8 h-8 text-slate-400 mb-2" />
                <span className="text-sm text-slate-500">Нажмите для выбора фото</span>
                <span className="text-xs text-slate-400 mt-1">PNG, JPG до 5 МБ</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Название оборудования *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Например: Ноутбук Lenovo ThinkPad X1"
              className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.find(e => e.field === 'name') ? 'border-red-300 bg-red-50/50' : 'border-slate-200'
              }`}
            />
            {errors.find(e => e.field === 'name') && (
              <p className="text-xs text-red-600 mt-1.5">{errors.find(e => e.field === 'name')!.message}</p>
            )}
          </div>

          {/* Inventory number */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Инвентарный номер *
            </label>
            <input
              type="text"
              value={formData.inventoryNumber}
              onChange={e => setFormData(prev => ({ ...prev, inventoryNumber: e.target.value }))}
              placeholder="Например: NB-001"
              className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.find(e => e.field === 'inventoryNumber') ? 'border-red-300 bg-red-50/50' : 'border-slate-200'
              }`}
            />
            {errors.find(e => e.field === 'inventoryNumber') && (
              <p className="text-xs text-red-600 mt-1.5">{errors.find(e => e.field === 'inventoryNumber')!.message}</p>
            )}
          </div>

          {/* Category & Condition */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Категория</label>
              <select
                value={formData.category}
                onChange={e => setFormData(prev => ({ ...prev, category: e.target.value as EquipmentCategory }))}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>
                    {getCategoryIcon(cat)} {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Состояние</label>
              <select
                value={formData.condition}
                onChange={e => setFormData(prev => ({ ...prev, condition: e.target.value as EquipmentCondition }))}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CONDITIONS.map(cond => (
                  <option key={cond} value={cond}>{cond}</option>
                ))}
              </select>
              {formData.condition === 'требуется обслуживание' && (
                <p className="text-xs text-amber-600 mt-1.5 flex items-center gap-1">
                  ⚠️ Статус автоматически станет «на обслуживании»
                </p>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <Save className="w-4 h-4" />
              Сохранить
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium transition-colors"
            >
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
