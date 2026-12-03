import { useState } from 'react';
import { Equipment, Operation, EquipmentFormData, CATEGORIES, CONDITIONS, EquipmentCategory, EquipmentCondition } from '../types';
import { getStatusColor, getConditionColor, getCategoryIcon, formatDate, formatDateTime, isOverdue, getDaysUntilReturn, validateEquipmentForm } from '../services';
import { ArrowLeft, Edit2, Save, X, ArrowRightLeft, RotateCcw, Clock, User, Calendar } from 'lucide-react';

interface EquipmentDetailProps {
  equipment: Equipment;
  operations: Operation[];
  onBack: () => void;
  onUpdate: (id: string, data: Partial<EquipmentFormData>) => void;
  onIssue: (id: string) => void;
  onReturn: (operationId: string) => void;
}

export default function EquipmentDetail({
  equipment,
  operations,
  onBack,
  onUpdate,
  onIssue,
  onReturn,
}: EquipmentDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<EquipmentFormData>({
    name: equipment.name,
    inventoryNumber: equipment.inventoryNumber,
    category: equipment.category,
    condition: equipment.condition,
    photoUri: equipment.photoUri,
  });
  const [errors, setErrors] = useState<{ field: string; message: string }[]>([]);

  const eqOperations = operations
    .filter(o => o.equipmentId === equipment.id)
    .sort((a, b) => b.issuedAt - a.issuedAt);

  const activeOp = eqOperations.find(o => o.actualReturnAt === null);

  const handleSave = () => {
    const validationErrors = validateEquipmentForm(formData, equipment.id);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }
    onUpdate(equipment.id, formData);
    setIsEditing(false);
    setErrors([]);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Пожалуйста, выберите изображение');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setFormData(prev => ({ ...prev, photoUri: ev.target?.result as string }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Назад к каталогу
      </button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-5">
          {/* Photo & header */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="h-48 bg-gradient-to-br from-slate-100 to-slate-50 flex items-center justify-center relative">
              {formData.photoUri || equipment.photoUri ? (
                <img
                  src={formData.photoUri || equipment.photoUri || ''}
                  alt={equipment.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-6xl opacity-50">{getCategoryIcon(equipment.category)}</span>
              )}
              <span className={`absolute top-4 right-4 text-sm font-medium px-3 py-1.5 rounded-full border ${getStatusColor(equipment.status)}`}>
                {equipment.status}
              </span>
            </div>

            <div className="p-5">
              {!isEditing ? (
                <>
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">{equipment.name}</h2>
                      <p className="text-slate-500 text-sm mt-1">Инв. № {equipment.inventoryNumber}</p>
                    </div>
                    {equipment.status !== 'выдано' && (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                        Редактировать
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 mt-4">
                    <span className="text-sm px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                      {getCategoryIcon(equipment.category)} {equipment.category}
                    </span>
                    <span className={`text-sm px-3 py-1 rounded-full ${getConditionColor(equipment.condition)}`}>
                      {equipment.condition}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-4">
                    Добавлено: {formatDate(equipment.createdAt)}
                  </p>
                </>
              ) : (
                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-900">Редактирование</h3>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Название *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.find(e => e.field === 'name') ? 'border-red-300' : 'border-slate-200'
                      }`}
                    />
                    {errors.find(e => e.field === 'name') && (
                      <p className="text-xs text-red-600 mt-1">{errors.find(e => e.field === 'name')!.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Инвентарный номер *</label>
                    <input
                      type="text"
                      value={formData.inventoryNumber}
                      onChange={e => setFormData(prev => ({ ...prev, inventoryNumber: e.target.value }))}
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.find(e => e.field === 'inventoryNumber') ? 'border-red-300' : 'border-slate-200'
                      }`}
                    />
                    {errors.find(e => e.field === 'inventoryNumber') && (
                      <p className="text-xs text-red-600 mt-1">{errors.find(e => e.field === 'inventoryNumber')!.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Категория</label>
                      <select
                        value={formData.category}
                        onChange={e => setFormData(prev => ({ ...prev, category: e.target.value as EquipmentCategory }))}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Состояние</label>
                      <select
                        value={formData.condition}
                        onChange={e => setFormData(prev => ({ ...prev, condition: e.target.value as EquipmentCondition }))}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {CONDITIONS.map(cond => (
                          <option key={cond} value={cond}>{cond}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Фотография</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="w-full text-sm text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSave}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      Сохранить
                    </button>
                    <button
                      onClick={() => { setIsEditing(false); setErrors([]); setFormData({
                        name: equipment.name,
                        inventoryNumber: equipment.inventoryNumber,
                        category: equipment.category,
                        condition: equipment.condition,
                        photoUri: equipment.photoUri,
                      }); }}
                      className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Отмена
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Operations history */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">История операций</h3>
            </div>
            {eqOperations.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                Операций пока не было
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {eqOperations.map(op => (
                  <div key={op.id} className="px-5 py-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-sm font-medium text-slate-900">{op.recipient}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-500">
                          <Calendar className="w-3 h-3" />
                          Выдано: {formatDateTime(op.issuedAt)}
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                          <Clock className="w-3 h-3" />
                          Плановый возврат: {formatDate(op.plannedReturnAt)}
                        </div>
                        {op.actualReturnAt && (
                          <div className="flex items-center gap-2 mt-1 text-xs text-emerald-600">
                            <RotateCcw className="w-3 h-3" />
                            Возвращено: {formatDateTime(op.actualReturnAt)}
                          </div>
                        )}
                        {op.comment && (
                          <p className="text-xs text-slate-500 mt-2 italic">«{op.comment}»</p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {op.actualReturnAt === null ? (
                          <>
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                              isOverdue(op) ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                            }`}>
                              {isOverdue(op) ? 'Просрочено' : `Осталось ${getDaysUntilReturn(op)} дн.`}
                            </span>
                            <button
                              onClick={() => onReturn(op.id)}
                              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Вернуть
                            </button>
                          </>
                        ) : (
                          <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                            Возвращено
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Action card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-900 mb-3">Действия</h3>
            {equipment.status === 'доступно' ? (
              <button
                onClick={() => onIssue(equipment.id)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
              >
                <ArrowRightLeft className="w-4 h-4" />
                Выдать оборудование
              </button>
            ) : equipment.status === 'выдано' ? (
              <div className="text-center py-3">
                <p className="text-sm text-amber-700 font-medium">Оборудование выдано</p>
                {activeOp && (
                  <p className="text-xs text-slate-500 mt-1">
                    {activeOp.recipient}, до {formatDate(activeOp.plannedReturnAt)}
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-3">
                <p className="text-sm text-red-700 font-medium">На обслуживании</p>
                <p className="text-xs text-slate-500 mt-1">Выдача невозможна</p>
              </div>
            )}
          </div>

          {/* Quick info */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <h3 className="font-semibold text-slate-900">Информация</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Категория</span>
                <span className="text-slate-900 font-medium">{equipment.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Состояние</span>
                <span className={`px-2 py-0.5 rounded-full text-xs ${getConditionColor(equipment.condition)}`}>
                  {equipment.condition}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Статус</span>
                <span className={`px-2 py-0.5 rounded-full text-xs border ${getStatusColor(equipment.status)}`}>
                  {equipment.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Всего операций</span>
                <span className="text-slate-900 font-medium">{eqOperations.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
