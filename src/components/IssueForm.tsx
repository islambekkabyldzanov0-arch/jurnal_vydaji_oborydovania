import { useState } from 'react';
import { Equipment, IssueFormData } from '../types';
import { validateIssueForm, getCategoryIcon, formatDate } from '../services';
import { ArrowLeft, ArrowRightLeft, AlertTriangle, User, Calendar, MessageSquare } from 'lucide-react';

interface IssueFormProps {
  equipment: Equipment;
  onSubmit: (data: IssueFormData) => void;
  onCancel: () => void;
}

export default function IssueForm({ equipment, onSubmit, onCancel }: IssueFormProps) {
  const [formData, setFormData] = useState<IssueFormData>({
    recipient: '',
    plannedReturnAt: '',
    comment: '',
  });
  const [errors, setErrors] = useState<{ field: string; message: string }[]>([]);

  // Минимальная дата — сегодня
  const today = new Date().toISOString().split('T')[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateIssueForm(formData);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors([]);
    onSubmit(formData);
  };

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <button
        onClick={onCancel}
        className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Назад
      </button>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-amber-50 to-orange-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <ArrowRightLeft className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Выдача оборудования</h2>
              <p className="text-sm text-slate-500">Заполните данные для оформления выдачи</p>
            </div>
          </div>
        </div>

        {/* Equipment info */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{getCategoryIcon(equipment.category)}</span>
            <div>
              <p className="font-medium text-slate-900 text-sm">{equipment.name}</p>
              <p className="text-xs text-slate-500">Инв. № {equipment.inventoryNumber} • {equipment.category}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Recipient */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5">
              <User className="w-3.5 h-3.5" />
              Получатель (ФИО / группа / кафедра) *
            </label>
            <input
              type="text"
              value={formData.recipient}
              onChange={e => setFormData(prev => ({ ...prev, recipient: e.target.value }))}
              placeholder="Например: Иванов И.И. или Кафедра ИТ"
              className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.find(e => e.field === 'recipient') ? 'border-red-300 bg-red-50/50' : 'border-slate-200'
              }`}
            />
            {errors.find(e => e.field === 'recipient') && (
              <p className="text-xs text-red-600 mt-1.5">{errors.find(e => e.field === 'recipient')!.message}</p>
            )}
          </div>

          {/* Planned return date */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Плановая дата возврата *
            </label>
            <input
              type="date"
              value={formData.plannedReturnAt}
              onChange={e => setFormData(prev => ({ ...prev, plannedReturnAt: e.target.value }))}
              min={today}
              className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.find(e => e.field === 'plannedReturnAt') ? 'border-red-300 bg-red-50/50' : 'border-slate-200'
              }`}
            />
            {errors.find(e => e.field === 'plannedReturnAt') && (
              <p className="text-xs text-red-600 mt-1.5">{errors.find(e => e.field === 'plannedReturnAt')!.message}</p>
            )}
            {formData.plannedReturnAt && (
              <p className="text-xs text-slate-500 mt-1.5">
                Срок: {Math.ceil((new Date(formData.plannedReturnAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} дн.
              </p>
            )}
          </div>

          {/* Comment */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              Комментарий (необязательно)
            </label>
            <textarea
              value={formData.comment}
              onChange={e => setFormData(prev => ({ ...prev, comment: e.target.value }))}
              placeholder="Дополнительная информация о выдаче..."
              rows={3}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Warning */}
          <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-blue-700">
              После подтверждения статус оборудования изменится на «выдано». 
              Возврат можно будет оформить на странице оборудования.
            </p>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <ArrowRightLeft className="w-4 h-4" />
              Оформить выдачу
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
