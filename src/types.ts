// === Типы данных — аналог схемы БД ===

export type EquipmentCategory = 'ноутбук' | 'проектор' | 'инструмент' | 'измерительный прибор' | 'другое';
export type EquipmentCondition = 'исправно' | 'имеются повреждения' | 'требуется обслуживание';
export type EquipmentStatus = 'доступно' | 'выдано' | 'на обслуживании';

export interface Equipment {
  id: string;
  name: string;
  inventoryNumber: string;
  category: EquipmentCategory;
  condition: EquipmentCondition;
  status: EquipmentStatus;
  photoUri: string | null;
  createdAt: number;
}

export interface Operation {
  id: string;
  equipmentId: string;
  recipient: string;
  issuedAt: number;
  plannedReturnAt: number;
  actualReturnAt: number | null;
  comment: string;
}

// Для форм
export interface EquipmentFormData {
  name: string;
  inventoryNumber: string;
  category: EquipmentCategory;
  condition: EquipmentCondition;
  photoUri: string | null;
}

export interface IssueFormData {
  recipient: string;
  plannedReturnAt: string; // ISO date string
  comment: string;
}

// Валидация
export interface ValidationError {
  field: string;
  message: string;
}

export const CATEGORIES: EquipmentCategory[] = ['ноутбук', 'проектор', 'инструмент', 'измерительный прибор', 'другое'];
export const CONDITIONS: EquipmentCondition[] = ['исправно', 'имеются повреждения', 'требуется обслуживание'];
export const STATUSES: EquipmentStatus[] = ['доступно', 'выдано', 'на обслуживании'];
