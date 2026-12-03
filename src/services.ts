/**
 * Сервисный слой — бизнес-логика, валидация.
 * Отделён от UI и от репозитория для тестируемости.
 */

import type { EquipmentFormData, IssueFormData, ValidationError, Equipment, Operation } from './types';

export function validateEquipmentForm(data: EquipmentFormData, existingId?: string): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.name.trim()) {
    errors.push({ field: 'name', message: 'Название обязательно для заполнения' });
  } else if (data.name.trim().length < 3) {
    errors.push({ field: 'name', message: 'Название должно содержать минимум 3 символа' });
  }

  if (!data.inventoryNumber.trim()) {
    errors.push({ field: 'inventoryNumber', message: 'Инвентарный номер обязателен' });
  } else if (!/^[A-Za-zА-Яа-я0-9\-\/]+$/.test(data.inventoryNumber.trim())) {
    errors.push({ field: 'inventoryNumber', message: 'Инвентарный номер может содержать буквы, цифры, дефис и слэш' });
  }

  return errors;
}

export function validateIssueForm(data: IssueFormData): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.recipient.trim()) {
    errors.push({ field: 'recipient', message: 'Укажите получателя (ФИО или группу)' });
  } else if (data.recipient.trim().length < 3) {
    errors.push({ field: 'recipient', message: 'Имя получателя слишком короткое' });
  }

  if (!data.plannedReturnAt) {
    errors.push({ field: 'plannedReturnAt', message: 'Укажите плановую дату возврата' });
  } else {
    const plannedDate = new Date(data.plannedReturnAt);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (plannedDate < today) {
      errors.push({ field: 'plannedReturnAt', message: 'Дата возврата не может быть в прошлом' });
    }
  }

  return errors;
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isOverdue(operation: Operation): boolean {
  if (operation.actualReturnAt !== null) return false;
  return Date.now() > operation.plannedReturnAt;
}

export function getDaysUntilReturn(operation: Operation): number {
  const diff = operation.plannedReturnAt - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'доступно': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'выдано': return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'на обслуживании': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

export function getConditionColor(condition: string): string {
  switch (condition) {
    case 'исправно': return 'bg-emerald-50 text-emerald-700';
    case 'имеются повреждения': return 'bg-orange-50 text-orange-700';
    case 'требуется обслуживание': return 'bg-red-50 text-red-700';
    default: return 'bg-gray-50 text-gray-700';
  }
}

export function getCategoryIcon(category: string): string {
  switch (category) {
    case 'ноутбук': return '💻';
    case 'проектор': return '📽️';
    case 'инструмент': return '🔧';
    case 'измерительный прибор': return '📐';
    case 'другое': return '📦';
    default: return '📦';
  }
}

export function getStats(equipment: Equipment[], operations: Operation[]) {
  const total = equipment.length;
  const available = equipment.filter(e => e.status === 'доступно').length;
  const issued = equipment.filter(e => e.status === 'выдано').length;
  const maintenance = equipment.filter(e => e.status === 'на обслуживании').length;
  const activeOperations = operations.filter(o => o.actualReturnAt === null).length;
  const overdueOperations = operations.filter(o => o.actualReturnAt === null && Date.now() > o.plannedReturnAt).length;
  const totalReturns = operations.filter(o => o.actualReturnAt !== null).length;

  return { total, available, issued, maintenance, activeOperations, overdueOperations, totalReturns };
}
