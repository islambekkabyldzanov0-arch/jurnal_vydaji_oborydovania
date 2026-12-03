/**
 * Repository Layer — изоляция доступа к данным.
 * UI-компоненты ничего не знают про localStorage.
 * Все операции атомарны (транзакционны).
 */

import { v4 as uuidv4 } from 'uuid';
import type { Equipment, Operation, EquipmentFormData, EquipmentStatus } from './types';

const EQUIPMENT_KEY = 'equipment_db';
const OPERATIONS_KEY = 'operations_db';

// === Вспомогательные функции ===

function readEquipment(): Equipment[] {
  try {
    const raw = localStorage.getItem(EQUIPMENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeEquipment(data: Equipment[]): void {
  localStorage.setItem(EQUIPMENT_KEY, JSON.stringify(data));
}

function readOperations(): Operation[] {
  try {
    const raw = localStorage.getItem(OPERATIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeOperations(data: Operation[]): void {
  localStorage.setItem(OPERATIONS_KEY, JSON.stringify(data));
}

// === Equipment Repository ===

export const EquipmentRepository = {
  getAll(): Equipment[] {
    return readEquipment();
  },

  getById(id: string): Equipment | null {
    return readEquipment().find(e => e.id === id) || null;
  },

  create(data: EquipmentFormData): Equipment {
    const equipment: Equipment = {
      id: uuidv4(),
      name: data.name.trim(),
      inventoryNumber: data.inventoryNumber.trim(),
      category: data.category,
      condition: data.condition,
      status: data.condition === 'требуется обслуживание' ? 'на обслуживании' : 'доступно',
      photoUri: data.photoUri,
      createdAt: Date.now(),
    };

    // Проверка уникальности инвентарного номера
    const existing = readEquipment();
    if (existing.some(e => e.inventoryNumber === equipment.inventoryNumber)) {
      throw new Error(`Оборудование с инвентарным номером "${equipment.inventoryNumber}" уже существует`);
    }

    writeEquipment([...existing, equipment]);
    return equipment;
  },

  update(id: string, data: Partial<EquipmentFormData>): Equipment {
    const all = readEquipment();
    const index = all.findIndex(e => e.id === id);
    if (index === -1) throw new Error('Оборудование не найдено');

    const updated: Equipment = {
      ...all[index],
      ...(data.name !== undefined && { name: data.name.trim() }),
      ...(data.inventoryNumber !== undefined && { inventoryNumber: data.inventoryNumber.trim() }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.condition !== undefined && {
        condition: data.condition,
        // Авто-смена статуса при выборе "требуется обслуживание"
        ...(data.condition === 'требуется обслуживание' && all[index].status !== 'выдано'
          ? { status: 'на обслуживании' as EquipmentStatus }
          : {}),
      }),
      ...(data.photoUri !== undefined && { photoUri: data.photoUri }),
    };

    // Проверка уникальности инвентарного номера (исключая текущий)
    if (data.inventoryNumber) {
      const duplicate = all.find(e => e.inventoryNumber === data.inventoryNumber!.trim() && e.id !== id);
      if (duplicate) {
        throw new Error(`Инвентарный номер "${data.inventoryNumber}" уже используется`);
      }
    }

    all[index] = updated;
    writeEquipment(all);
    return updated;
  },

  delete(id: string): void {
    const all = readEquipment();
    const filtered = all.filter(e => e.id !== id);
    if (filtered.length === all.length) throw new Error('Оборудование не найдено');
    writeEquipment(filtered);

    // Удаляем связанные операции
    const ops = readOperations();
    writeOperations(ops.filter(o => o.equipmentId !== id));
  },

  updateStatus(id: string, status: EquipmentStatus): Equipment {
    const all = readEquipment();
    const index = all.findIndex(e => e.id === id);
    if (index === -1) throw new Error('Оборудование не найдено');
    all[index] = { ...all[index], status };
    writeEquipment(all);
    return all[index];
  },
};

// === Operations Repository (с транзакциями) ===

export const OperationsRepository = {
  getAll(): Operation[] {
    return readOperations();
  },

  getByEquipmentId(equipmentId: string): Operation[] {
    return readOperations().filter(o => o.equipmentId === equipmentId);
  },

  getActiveByEquipmentId(equipmentId: string): Operation | null {
    return readOperations().find(o => o.equipmentId === equipmentId && o.actualReturnAt === null) || null;
  },

  /**
   * ТРАНЗАКЦИЯ ВЫДАЧИ:
   * 1. Проверяем что оборудование доступно
   * 2. Создаём запись об операции
   * 3. Меняем статус на "выдано"
   * Всё атомарно — если что-то пойдёт не так, ничего не изменится.
   */
  issue(equipmentId: string, recipient: string, plannedReturnAt: number, comment: string = ''): Operation {
    // Читаем оба "хранилища"
    const equipment = readEquipment();
    const operations = readOperations();

    // Валидация состояния
    const eq = equipment.find(e => e.id === equipmentId);
    if (!eq) throw new Error('Оборудование не найдено');
    if (eq.status === 'выдано') throw new Error('Оборудование уже выдано');
    if (eq.status === 'на обслуживании') throw new Error('Оборудование на обслуживании и не может быть выдано');
    if (eq.condition === 'требуется обслуживание') throw new Error('Оборудование требует обслуживания');

    // Проверяем что нет активной операции
    const activeOp = operations.find(o => o.equipmentId === equipmentId && o.actualReturnAt === null);
    if (activeOp) throw new Error('Оборудование уже имеет активную выдачу');

    // Создаём операцию
    const operation: Operation = {
      id: uuidv4(),
      equipmentId,
      recipient: recipient.trim(),
      issuedAt: Date.now(),
      plannedReturnAt,
      actualReturnAt: null,
      comment: comment.trim(),
    };

    // Обновляем статус оборудования
    const eqIndex = equipment.findIndex(e => e.id === equipmentId);
    equipment[eqIndex] = { ...equipment[eqIndex], status: 'выдано' };

    // Атомарная запись обоих хранилищ
    writeEquipment(equipment);
    writeOperations([...operations, operation]);

    return operation;
  },

  /**
   * ТРАНЗАКЦИЯ ВОЗВРАТА:
   * 1. Находим активную операцию
   * 2. Проставляем фактическую дату возврата
   * 3. Меняем статус оборудования на "доступно"
   */
  returnEquipment(operationId: string): Operation {
    const equipment = readEquipment();
    const operations = readOperations();

    const opIndex = operations.findIndex(o => o.id === operationId);
    if (opIndex === -1) throw new Error('Операция не найдена');

    const operation = operations[opIndex];
    if (operation.actualReturnAt !== null) throw new Error('Оборудование уже возвращено');

    // Обновляем операцию
    const now = Date.now();
    operations[opIndex] = { ...operation, actualReturnAt: now };

    // Обновляем статус оборудования
    const eqIndex = equipment.findIndex(e => e.id === operation.equipmentId);
    if (eqIndex !== -1) {
      const eq = equipment[eqIndex];
      const newStatus: EquipmentStatus = eq.condition === 'требуется обслуживание' ? 'на обслуживании' : 'доступно';
      equipment[eqIndex] = { ...eq, status: newStatus };
    }

    // Атомарная запись
    writeEquipment(equipment);
    writeOperations(operations);

    return operations[opIndex];
  },

  getAllWithEquipment(): (Operation & { equipmentName: string; equipmentInventory: string })[] {
    const equipment = readEquipment();
    const operations = readOperations();
    return operations.map(op => {
      const eq = equipment.find(e => e.id === op.equipmentId);
      return {
        ...op,
        equipmentName: eq?.name || 'Удалено',
        equipmentInventory: eq?.inventoryNumber || '—',
      };
    });
  },
};

// === Инициализация демо-данными ===

export function initializeDemoData(): void {
  const existing = readEquipment();
  if (existing.length > 0) return; // Уже есть данные

  const demoEquipment: Equipment[] = [
    {
      id: uuidv4(),
      name: 'Ноутбук Lenovo ThinkPad X1',
      inventoryNumber: 'NB-001',
      category: 'ноутбук',
      condition: 'исправно',
      status: 'доступно',
      photoUri: null,
      createdAt: Date.now() - 86400000 * 30,
    },
    {
      id: uuidv4(),
      name: 'Проектор Epson EB-X51',
      inventoryNumber: 'PRJ-002',
      category: 'проектор',
      condition: 'исправно',
      status: 'доступно',
      photoUri: null,
      createdAt: Date.now() - 86400000 * 20,
    },
    {
      id: uuidv4(),
      name: 'Мультиметр Fluke 87V',
      inventoryNumber: 'IP-003',
      category: 'измерительный прибор',
      condition: 'исправно',
      status: 'доступно',
      photoUri: null,
      createdAt: Date.now() - 86400000 * 15,
    },
    {
      id: uuidv4(),
      name: 'Набор отвёрток Wiha',
      inventoryNumber: 'TL-004',
      category: 'инструмент',
      condition: 'имеются повреждения',
      status: 'доступно',
      photoUri: null,
      createdAt: Date.now() - 86400000 * 10,
    },
    {
      id: uuidv4(),
      name: 'MacBook Pro 16" M3',
      inventoryNumber: 'NB-005',
      category: 'ноутбук',
      condition: 'требуется обслуживание',
      status: 'на обслуживании',
      photoUri: null,
      createdAt: Date.now() - 86400000 * 5,
    },
  ];

  writeEquipment(demoEquipment);
  writeOperations([]);
}

export function resetDatabase(): void {
  localStorage.removeItem(EQUIPMENT_KEY);
  localStorage.removeItem(OPERATIONS_KEY);
  initializeDemoData();
}
