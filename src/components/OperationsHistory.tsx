import { useState, useMemo } from 'react';
import { Equipment, Operation } from '../types';
import { formatDateTime, formatDate, isOverdue, getDaysUntilReturn, getCategoryIcon } from '../services';
import { Search, RotateCcw, Clock, User, AlertTriangle, CheckCircle, Filter, X, Calendar } from 'lucide-react';

interface OperationsHistoryProps {
  equipment: Equipment[];
  operations: Operation[];
  onReturn: (operationId: string) => void;
}

type FilterType = 'all' | 'active' | 'overdue' | 'returned';

export default function OperationsHistory({ equipment, operations, onReturn }: OperationsHistoryProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const enrichedOps = useMemo(() => {
    return operations
      .map(op => {
        const eq = equipment.find(e => e.id === op.equipmentId);
        return {
          ...op,
          equipmentName: eq?.name || 'Удалено',
          equipmentCategory: eq?.category || 'другое',
          equipmentInventory: eq?.inventoryNumber || '—',
          isOverdue: isOverdue(op),
          daysLeft: getDaysUntilReturn(op),
        };
      })
      .sort((a, b) => {
        // Сначала просроченные, потом активные, потом возвращённые
        if (a.actualReturnAt === null && b.actualReturnAt !== null) return -1;
        if (a.actualReturnAt !== null && b.actualReturnAt === null) return 1;
        if (a.isOverdue && !b.isOverdue) return -1;
        if (!a.isOverdue && b.isOverdue) return 1;
        return b.issuedAt - a.issuedAt;
      });
  }, [equipment, operations]);

  const filtered = useMemo(() => {
    return enrichedOps.filter(op => {
      const matchesSearch =
        !search ||
        op.equipmentName.toLowerCase().includes(search.toLowerCase()) ||
        op.recipient.toLowerCase().includes(search.toLowerCase()) ||
        op.equipmentInventory.toLowerCase().includes(search.toLowerCase());

      let matchesFilter = true;
      switch (filter) {
        case 'active': matchesFilter = op.actualReturnAt === null && !op.isOverdue; break;
        case 'overdue': matchesFilter = op.isOverdue; break;
        case 'returned': matchesFilter = op.actualReturnAt !== null; break;
        default: break;
      }

      return matchesSearch && matchesFilter;
    });
  }, [enrichedOps, search, filter]);

  const counts = {
    all: enrichedOps.length,
    active: enrichedOps.filter(o => o.actualReturnAt === null && !o.isOverdue).length,
    overdue: enrichedOps.filter(o => o.isOverdue).length,
    returned: enrichedOps.filter(o => o.actualReturnAt !== null).length,
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">История операций</h2>
        <p className="text-slate-500 text-sm mt-1">Выдачи и возвраты оборудования</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Поиск по оборудованию или получателю..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          {([
            { id: 'all', label: 'Все', icon: Filter },
            { id: 'active', label: 'Активные', icon: Clock },
            { id: 'overdue', label: 'Просрочено', icon: AlertTriangle },
            { id: 'returned', label: 'Возвращено', icon: CheckCircle },
          ] as const).map(item => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                filter === item.id
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <item.icon className="w-3 h-3" />
              {item.label}
              <span className="ml-1 opacity-60">({counts[item.id]})</span>
            </button>
          ))}
          {search && (
            <button
              onClick={() => setSearch('')}
              className="flex items-center gap-1 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded-full transition-colors"
            >
              <X className="w-3 h-3" />
              Сбросить поиск
            </button>
          )}
        </div>
      </div>

      {/* Operations list */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <div className="text-4xl mb-3">📋</div>
          <p className="text-slate-600 font-medium">Операции не найдены</p>
          <p className="text-slate-400 text-sm mt-1">
            {search || filter !== 'all'
              ? 'Попробуйте изменить параметры поиска'
              : 'Выдайте оборудование из каталога'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(op => (
            <div
              key={op.id}
              className={`bg-white rounded-xl border overflow-hidden transition-shadow hover:shadow-sm ${
                op.isOverdue ? 'border-red-200' : 'border-slate-200'
              }`}
            >
              <div className="p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-0.5">{getCategoryIcon(op.equipmentCategory)}</span>
                    <div>
                      <h4 className="font-semibold text-slate-900 text-sm">{op.equipmentName}</h4>
                      <p className="text-xs text-slate-500">Инв. № {op.equipmentInventory}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-slate-600">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {op.recipient}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Выдано: {formatDateTime(op.issuedAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mt-1 text-xs text-slate-500">
                        <Calendar className="w-3 h-3" />
                        Возврат до: {formatDate(op.plannedReturnAt)}
                      </div>
                      {op.comment && (
                        <p className="text-xs text-slate-500 mt-1.5 italic">«{op.comment}»</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 sm:ml-4">
                    {op.actualReturnAt === null ? (
                      <>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          op.isOverdue
                            ? 'bg-red-100 text-red-700'
                            : op.daysLeft <= 1
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {op.isOverdue
                            ? `Просрочено на ${Math.abs(op.daysLeft)} дн.`
                            : op.daysLeft <= 0
                            ? 'Сегодня'
                            : `Осталось ${op.daysLeft} дн.`}
                        </span>
                        <button
                          onClick={() => onReturn(op.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Вернуть
                        </button>
                      </>
                    ) : (
                      <div className="text-right">
                        <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                          Возвращено
                        </span>
                        <p className="text-xs text-slate-500 mt-1">
                          {formatDateTime(op.actualReturnAt)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


