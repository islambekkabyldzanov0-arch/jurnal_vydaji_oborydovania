import { Equipment, Operation } from '../types';
import { getStats, formatDate, isOverdue, getDaysUntilReturn } from '../services';
import { Package, CheckCircle, AlertTriangle, Wrench, Clock, AlertOctagon, ArrowRight } from 'lucide-react';

interface DashboardProps {
  equipment: Equipment[];
  operations: Operation[];
  onNavigate: (page: string) => void;
}

export default function Dashboard({ equipment, operations, onNavigate }: DashboardProps) {
  const stats = getStats(equipment, operations);
  const activeOps = operations
    .filter(o => o.actualReturnAt === null)
    .sort((a, b) => a.plannedReturnAt - b.plannedReturnAt);

  const overdueOps = activeOps.filter(isOverdue);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Обзор</h2>
          <p className="text-slate-500 text-sm mt-1">Сводка по оборудованию и операциям</p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard icon={Package} label="Всего" value={stats.total} color="blue" />
        <StatCard icon={CheckCircle} label="Доступно" value={stats.available} color="emerald" />
        <StatCard icon={ArrowRight} label="Выдано" value={stats.issued} color="amber" />
        <StatCard icon={Wrench} label="Обслуживание" value={stats.maintenance} color="red" />
        <StatCard icon={Clock} label="Активные" value={stats.activeOperations} color="indigo" />
        <StatCard icon={AlertOctagon} label="Просрочено" value={stats.overdueOperations} color="rose" />
      </div>

      {/* Active operations */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Overdue */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-red-50/50">
            <h3 className="font-semibold text-red-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Просроченный возврат ({overdueOps.length})
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {overdueOps.length === 0 ? (
              <div className="px-5 py-8 text-center text-slate-400 text-sm">
                Нет просроченных возвратов ✓
              </div>
            ) : (
              overdueOps.slice(0, 5).map(op => {
                const eq = equipment.find(e => e.id === op.equipmentId);
                const days = Math.abs(getDaysUntilReturn(op));
                return (
                  <div key={op.id} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{eq?.name || 'Удалено'}</p>
                      <p className="text-xs text-slate-500">{op.recipient}</p>
                    </div>
                    <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">
                      {days} дн. назад
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Upcoming returns */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-blue-50/50">
            <h3 className="font-semibold text-blue-800 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Ближайшие возвраты
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {activeOps.filter(o => !isOverdue(o)).length === 0 ? (
              <div className="px-5 py-8 text-center text-slate-400 text-sm">
                Нет активных выдач
              </div>
            ) : (
              activeOps.filter(o => !isOverdue(o)).slice(0, 5).map(op => {
                const eq = equipment.find(e => e.id === op.equipmentId);
                const days = getDaysUntilReturn(op);
                return (
                  <div key={op.id} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{eq?.name || 'Удалено'}</p>
                      <p className="text-xs text-slate-500">{op.recipient}</p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      days <= 1 ? 'text-amber-700 bg-amber-50' : 'text-slate-600 bg-slate-100'
                    }`}>
                      {days <= 0 ? 'Сегодня' : `${days} дн.`}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-6 text-white">
        <h3 className="text-lg font-semibold mb-2">Быстрые действия</h3>
        <div className="flex flex-wrap gap-3 mt-4">
          <button
            onClick={() => onNavigate('catalog')}
            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-2 rounded-lg text-sm font-medium transition-all"
          >
            Открыть каталог
          </button>
          <button
            onClick={() => onNavigate('add')}
            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-2 rounded-lg text-sm font-medium transition-all"
          >
            Добавить оборудование
          </button>
          <button
            onClick={() => onNavigate('operations')}
            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-2 rounded-lg text-sm font-medium transition-all"
          >
            История операций
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: number; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    red: 'bg-red-50 text-red-600 border-red-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
  };

  return (
    <div className={`rounded-xl border p-4 ${colors[color]}`}>
      <Icon className="w-5 h-5 mb-2 opacity-80" />
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs opacity-75 mt-0.5">{label}</p>
    </div>
  );
}
