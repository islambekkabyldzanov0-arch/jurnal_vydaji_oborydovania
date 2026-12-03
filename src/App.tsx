import { useState, useEffect, useCallback } from 'react';
import { Equipment, Operation, EquipmentFormData, IssueFormData } from './types';
import { EquipmentRepository, OperationsRepository, initializeDemoData, resetDatabase } from './repository';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Catalog from './components/Catalog';
import EquipmentDetail from './components/EquipmentDetail';
import EquipmentForm from './components/EquipmentForm';
import IssueForm from './components/IssueForm';
import OperationsHistory from './components/OperationsHistory';

type Page = 'dashboard' | 'catalog' | 'add' | 'operations' | 'detail' | 'issue';

interface AppState {
  equipment: Equipment[];
  operations: Operation[];
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string | null>(null);
  const [state, setState] = useState<AppState>({ equipment: [], operations: [] });
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Инициализация
  useEffect(() => {
    initializeDemoData();
    loadData();
  }, []);

  const loadData = useCallback(() => {
    setState({
      equipment: EquipmentRepository.getAll(),
      operations: OperationsRepository.getAll(),
    });
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleResetData = () => {
    resetDatabase();
    loadData();
    setCurrentPage('dashboard');
    showToast('Данные сброшены и загружены демо-данные');
  };

  // === Equipment CRUD ===

  const handleAddEquipment = (data: EquipmentFormData) => {
    try {
      EquipmentRepository.create(data);
      loadData();
      setCurrentPage('catalog');
      showToast('Оборудование успешно добавлено');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateEquipment = (id: string, data: Partial<EquipmentFormData>) => {
    try {
      EquipmentRepository.update(id, data);
      loadData();
      showToast('Оборудование обновлено');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteEquipment = (id: string) => {
    try {
      EquipmentRepository.delete(id);
      loadData();
      showToast('Оборудование удалено');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // === Operations ===

  const handleIssueEquipment = (data: IssueFormData) => {
    if (!selectedEquipmentId) return;
    try {
      const plannedDate = new Date(data.plannedReturnAt).getTime();
      OperationsRepository.issue(selectedEquipmentId, data.recipient, plannedDate, data.comment);
      loadData();
      setCurrentPage('catalog');
      showToast('Оборудование успешно выдано');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleReturnEquipment = (operationId: string) => {
    try {
      OperationsRepository.returnEquipment(operationId);
      loadData();
      showToast('Оборудование возвращено');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // === Navigation ===

  const handleNavigate = (page: string) => {
    setCurrentPage(page as Page);
    setSelectedEquipmentId(null);
  };

  const handleViewEquipment = (id: string) => {
    setSelectedEquipmentId(id);
    setCurrentPage('detail');
  };

  const handleIssueClick = (id: string) => {
    setSelectedEquipmentId(id);
    setCurrentPage('issue');
  };

  // === Render ===

  const selectedEquipment = selectedEquipmentId
    ? state.equipment.find(e => e.id === selectedEquipmentId) || null
    : null;

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <Dashboard
            equipment={state.equipment}
            operations={state.operations}
            onNavigate={handleNavigate}
          />
        );
      case 'catalog':
        return (
          <Catalog
            equipment={state.equipment}
            operations={state.operations}
            onViewEquipment={handleViewEquipment}
            onIssueEquipment={handleIssueClick}
            onDeleteEquipment={handleDeleteEquipment}
            onAddEquipment={() => setCurrentPage('add')}
          />
        );
      case 'add':
        return (
          <EquipmentForm
            onSubmit={handleAddEquipment}
            onCancel={() => setCurrentPage('catalog')}
          />
        );
      case 'detail':
        if (!selectedEquipment) {
          setCurrentPage('catalog');
          return null;
        }
        return (
          <EquipmentDetail
            equipment={selectedEquipment}
            operations={state.operations}
            onBack={() => setCurrentPage('catalog')}
            onUpdate={handleUpdateEquipment}
            onIssue={handleIssueClick}
            onReturn={handleReturnEquipment}
          />
        );
      case 'issue':
        if (!selectedEquipment) {
          setCurrentPage('catalog');
          return null;
        }
        return (
          <IssueForm
            equipment={selectedEquipment}
            onSubmit={handleIssueEquipment}
            onCancel={() => setCurrentPage('detail')}
          />
        );
      case 'operations':
        return (
          <OperationsHistory
            equipment={state.equipment}
            operations={state.operations}
            onReturn={handleReturnEquipment}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Layout
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onResetData={handleResetData}
      >
        {renderPage()}
      </Layout>

      {/* Toast notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium transition-all animate-slide-up ${
          toast.type === 'success'
            ? 'bg-emerald-600 text-white'
            : 'bg-red-600 text-white'
        }`}>
          {toast.message}
        </div>
      )}
    </>
  );
}
