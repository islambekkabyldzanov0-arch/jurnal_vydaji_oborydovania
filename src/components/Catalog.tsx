import { useState, useMemo } from 'react';
import { Equipment, Operation, EquipmentCategory, EquipmentStatus, CATEGORIES, STATUSES } from '../types';
import { getStatusColor, getConditionColor, getCategoryIcon, formatDate } from '../services';
import { Search, Filter, Plus, Eye, ArrowRightLeft, Trash2, X } from 'lucide-react';

interface CatalogProps {
  equipment: Equipment[];
  operations: Operation[];
  onViewEquipment: (id: string) => void;
  onIssueEquipment: (id: string) => void;
  onDeleteEquipment: (id: string) => void;
  onAddEquipment: () => void;
}

export default function Catalog({
  equipment,
  operations,
  onViewEquipment,
  onIssueEquipment,
  onDeleteEquipment,
  onAddEquipment,
}: CatalogProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<EquipmentCategory | ''>('');
  const [statusFilter, setStatusFilter] = useState<EquipmentStatus | ''>('');
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    return equipment.filter(eq => {
      const matchesSearch =
        !search ||
        eq.name.toLowerCase().includes(search.toLowerCase()) ||
        eq.inventoryNumber.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = !categoryFilter || eq.category === categoryFilter;
      const matchesStatus = !statusFilter || eq.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [equipment, search, categoryFilter, statusFilter]);

  const hasActiveFilters = search || categoryFilter || statusFilter;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Каталог оборудования</h2>
          <p className="text-slate-500 text-sm mt-1">
            {filtered.length} из {equipment.length} единиц
          </p>
        </div>
        <button
          onClick={onAddEquipment}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Добавить
        </button>
      </div>

      {/* Search & filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Поиск по названию или инвентарному номеру..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors ${
              showFilters || hasActiveFilters
                ? 'border-blue-300 bg-blue-50 text-blue-700'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Фильтры</span>
            {hasActiveFilters && (
              <span className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">
                {[search, categoryFilter, statusFilter].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-slate-100">
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value as EquipmentCategory | '')}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Все категории</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{getCategoryIcon(cat)} {cat}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as EquipmentStatus | '')}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Все статусы</option>
              {STATUSES.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {hasActiveFilters && (
              <button
                onClick={() => { setSearch(''); setCategoryFilter(''); setStatusFilter(''); }}
                className="flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <X className="w-3 h-3" />
                Сбросить
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <div className="text-4xl mb-3">📦</div>
          <p className="text-slate-600 font-medium">Оборудование не найдено</p>
          <p className="text-slate-400 text-sm mt-1">
            {hasActiveFilters
              ? 'Попробуйте изменить параметры поиска или сбросить фильтры'
              : 'Добавьте первую единицу оборудования в каталог'}
          </p>
          {hasActiveFilters && (
            <button
              onClick={() => { setSearch(''); setCategoryFilter(''); setStatusFilter(''); }}
              className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
            >
              Сбросить фильтры
            </button>
          )}
          {!hasActiveFilters && (
            <button
              onClick={onAddEquipment}
              className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Добавить оборудование
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map(eq => {
            const activeOp = operations.find(o => o.equipmentId === eq.id && o.actualReturnAt === null);
            return (
              <div
                key={eq.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow group"
              >
                {/* Photo/Icon area */}
                <div className="h-32 bg-gradient-to-br from-slate-100 to-slate-50 flex items-center justify-center relative">
                  {eq.photoUri ? (
                    <img src={eq.photoUri} alt={eq.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-5xl opacity-60">{getCategoryIcon(eq.category)}</span>
                  )}
                  <span className={`absolute top-3 right-3 text-xs font-medium px-2 py-1 rounded-full border ${getStatusColor(eq.status)}`}>
                    {eq.status}
                  </span>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-semibold text-slate-900 text-sm leading-tight mb-1 line-clamp-2">
                    {eq.name}
                  </h3>
                  <p className="text-xs text-slate-500 mb-2">
                    Инв. № {eq.inventoryNumber}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {getCategoryIcon(eq.category)} {eq.category}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${getConditionColor(eq.condition)}`}>
                      {eq.condition}
                    </span>
                  </div>

                  {activeOp && (
                    <div className="text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2 mb-3">
                      <span className="font-medium">Выдано:</span> {activeOp.recipient}
                      <br />
                      <span className="text-amber-600">
                        Возврат до: {formatDate(activeOp.plannedReturnAt)}
                      </span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => onViewEquipment(eq.id)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Подробнее
                    </button>
                    {eq.status === 'доступно' && (
                      <button
                        onClick={() => onIssueEquipment(eq.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        Выдать
                      </button>
                    )}
                    {eq.status !== 'выдано' && (
                      <button
                        onClick={() => {
                          if (confirm(`Удалить "${eq.name}"? Это действие необратимо.`)) {
                            onDeleteEquipment(eq.id);
                          }
                        }}
                        className="flex items-center justify-center px-3 py-2 text-xs text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
