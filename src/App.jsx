import React, { useState, useMemo } from 'react';
import { Plus, Settings, X, Calendar as CalendarIcon, Edit2, List, LayoutGrid, AlertCircle } from 'lucide-react';

const App = () => {
  // --- ESTADO INICIAL (DATOS DE EJEMPLO) ---
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Terminar informe de crisis', importance: 95, deadline: new Date(Date.now() + 43200000).toISOString().split('T')[0] },
    { id: 2, title: 'Planificar inversiones 2025', importance: 90, deadline: new Date(Date.now() + 1209600000).toISOString().split('T')[0] },
    { id: 3, title: 'Responder correos spam', importance: 10, deadline: new Date().toISOString().split('T')[0] },
    { id: 4, title: 'Organizar cables', importance: 20, deadline: new Date(Date.now() + 1814400000).toISOString().split('T')[0] },
    { id: 5, title: 'Presentación Cliente VIP', importance: 88, deadline: new Date(Date.now() + 172800000).toISOString().split('T')[0] },
    { id: 6, title: 'Investigar IA', importance: 70, deadline: new Date(Date.now() + 864000000).toISOString().split('T')[0] },
  ]);

  // --- CONFIGURACIÓN ---
  const [config, setConfig] = useState({ daysThreshold: 3, importanceThreshold: 50, urgencyMaxDays: 30 });
  
  // --- ESTADOS DE UI ---
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'matrix' o 'list'
  
  const today = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({ title: '', importance: 50, deadline: today });

  // --- FUNCIONES DE AYUDA ---
  const getDaysRemaining = (deadline) => {
    const now = new Date();
    now.setHours(0,0,0,0);
    const target = new Date(deadline);
    target.setHours(0,0,0,0);
    const diffTime = target - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getQuadrant = (task) => {
    const daysLeft = getDaysRemaining(task.deadline);
    const isUrgent = daysLeft <= config.daysThreshold;
    const isImportant = task.importance >= config.importanceThreshold;

    if (isImportant && isUrgent) return 'q1'; // Urgente e Importante
    if (isImportant && !isUrgent) return 'q2'; // No Urgente pero Importante
    if (!isImportant && isUrgent) return 'q3'; // Urgente no Importante
    return 'q4'; // Ni Urgente ni Importante
  };

  const categorizedTasks = useMemo(() => {
    const groups = { q1: [], q2: [], q3: [], q4: [] };
    tasks.forEach(task => {
      const q = getQuadrant(task);
      groups[q].push({ ...task, daysLeft: getDaysRemaining(task.deadline) });
    });
    // Ordenar por fecha
    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    });
    return groups;
  }, [tasks, config]);

  // --- MANEJADORES ---
  const handleSave = () => {
    if (!formData.title.trim()) return;
    if (editingId) {
      setTasks(tasks.map(t => t.id === editingId ? { ...t, ...formData } : t));
    } else {
      setTasks([...tasks, { ...formData, id: Date.now() }]);
    }
    closeModal();
  };

  const handleDelete = (id) => setTasks(tasks.filter(t => t.id !== id));

  const openNewModal = () => {
    setEditingId(null);
    setFormData({ title: '', importance: 50, deadline: today });
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingId(task.id);
    setFormData({ title: task.title, importance: task.importance, deadline: task.deadline });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  // --- CONSTANTES VISUALES ---
  const EMOJIS = { q1: '💣', q2: '💰', q3: '🔥', q4: '😴' };
  const LABELS = { q1: '¡ACTUAR YA!', q2: 'PLANIFICAR', q3: 'DELEGAR', q4: 'IGNORAR' };
  
  const QUADRANT_COLORS = {
    q1: { bg: 'bg-red-50', border: 'border-red-400', text: 'text-red-700', progress: 'bg-red-400' },
    q2: { bg: 'bg-blue-50', border: 'border-blue-400', text: 'text-blue-700', progress: 'bg-blue-400' },
    q3: { bg: 'bg-orange-50', border: 'border-orange-400', text: 'text-orange-700', progress: 'bg-orange-400' },
    q4: { bg: 'bg-gray-50', border: 'border-gray-400', text: 'text-gray-700', progress: 'bg-gray-400' },
  };

  // --- COMPONENTE TARJETA ---
  const TaskCard = ({ task, showEmoji = false }) => {
    const isOverdue = task.daysLeft < 0;
    const quadrant = getQuadrant(task);
    const colors = QUADRANT_COLORS[quadrant];
    // Barra de progreso inversa (mientras menos días faltan, más llena está)
    const progress = Math.max(0, Math.min(100, (1 - (task.daysLeft / config.urgencyMaxDays)) * 100));

    return (
      <div className={`group flex flex-col p-4 mb-3 bg-white border-l-4 ${colors.border} rounded-lg shadow-sm hover:shadow-md transition-all active:scale-[0.98]`}>
        {/* Título y Botones */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3 overflow-hidden">
            {showEmoji && <span className="text-xl">{EMOJIS[quadrant]}</span>}
            <h4 className="font-semibold text-slate-800 text-base truncate pr-2">{task.title}</h4>
          </div>
          <div className="flex items-center gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
            <button onClick={() => openEditModal(task)} className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-full">
              <Edit2 size={16} />
            </button>
            <button onClick={() => handleDelete(task.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full">
              <X size={16} />
            </button>
          </div>
        </div>
        
        {/* Detalles (Fecha e Importancia) */}
        <div className="flex items-center justify-between text-sm text-slate-500 mb-2">
          <div className="flex items-center gap-2">
            <CalendarIcon size={14} className="text-slate-400" />
            <span className={`font-mono ${isOverdue ? 'text-red-500 font-bold' : ''}`}>
              {isOverdue ? `Hace ${Math.abs(task.daysLeft)}d` : task.daysLeft === 0 ? 'Hoy' : `${task.daysLeft}d`}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <AlertCircle size={14} className="text-slate-400" />
            <span className={task.importance >= config.importanceThreshold ? 'text-green-600 font-medium' : ''}>
              Imp: {task.importance}%
            </span>
          </div>
        </div>

        {/* Barra de Urgencia */}
        <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1">
          <div className={`h-1.5 rounded-full ${colors.progress}`} style={{ width: `${progress}%` }}></div>
        </div>
      </div>
    );
  };

  // --- RENDER PRINCIPAL ---
  return (
    <div className="h-[100dvh] bg-slate-50 font-sans flex flex-col overflow-hidden text-slate-800">
      
      {/* Botones Flotantes Superiores */}
      <div className="absolute top-4 right-4 z-50 flex gap-2">
        <button onClick={() => setViewMode(viewMode === 'matrix' ? 'list' : 'matrix')} className="p-3 bg-white rounded-full shadow-sm border border-slate-100">
          {viewMode === 'matrix' ? <List size={24} /> : <LayoutGrid size={24} />}
        </button>
        <button onClick={() => setIsConfigOpen(!isConfigOpen)} className={`p-3 rounded-full shadow-sm border border-slate-100 ${isConfigOpen ? 'bg-slate-200' : 'bg-white'}`}>
          <Settings size={24} />
        </button>
        <button onClick={openNewModal} className="p-3 bg-slate-900 text-white rounded-full shadow-lg">
          <Plus size={24} />
        </button>
      </div>

      {/* Panel de Configuración */}
      {isConfigOpen && (
        <div className="absolute top-20 right-4 z-50 w-72 bg-white p-5 rounded-xl shadow-xl border border-slate-100 animate-in slide-in-from-top-2">
          <h3 className="text-xs font-bold text-slate-400 uppercase mb-4">Configuración</h3>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium block mb-1">Límite Urgencia: {config.daysThreshold}d</label>
              <input type="range" min="0" max="30" value={config.daysThreshold} onChange={(e) => setConfig({...config, daysThreshold: Number(e.target.value)})} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-800"/>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Límite Importancia: {config.importanceThreshold}</label>
              <input type="range" min="0" max="100" value={config.importanceThreshold} onChange={(e) => setConfig({...config, importanceThreshold: Number(e.target.value)})} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-800"/>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Barra Urgencia Max: {config.urgencyMaxDays}d</label>
              <input type="range" min="1" max="60" value={config.urgencyMaxDays} onChange={(e) => setConfig({...config, urgencyMaxDays: Number(e.target.value)})} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-800"/>
            </div>
          </div>
        </div>
      )}

      {/* Contenido Principal */}
      <main className="flex-1 relative flex flex-col w-full h-full overflow-hidden touch-pan-y">
        
        {/* VISTA MATRIZ */}
        {viewMode === 'matrix' ? (
          <div className="absolute inset-0 flex flex-col p-4 gap-4 z-10">
            {/* Fondo Inclinado */}
            <div className="absolute inset-0 pointer-events-none z-0 flex flex-col opacity-50">
               <div className="flex-1 bg-slate-50 border-b border-slate-300" style={{ transform: 'skewY(-2deg)', transformOrigin: 'right' }}></div>
               <div className="flex-1 bg-slate-100"></div>
            </div>
            
            {/* Filas Superiores (Q1 y Q2) */}
            <div className="flex-1 flex gap-4 min-h-0 z-10">
              {['q1', 'q2'].map(q => (
                <div key={q} className="flex-1 flex flex-col relative">
                  <div className="text-center mb-2 opacity-80 text-2xl select-none">{EMOJIS[q]}</div>
                  <div className="flex-1 overflow-y-auto pr-2 p-2 custom-scrollbar">{categorizedTasks[q].map(t => <TaskCard key={t.id} task={t} />)}</div>
                </div>
              ))}
            </div>
            
            {/* Separador */}
            <div className="h-px w-full bg-transparent"></div>
            
            {/* Filas Inferiores (Q3 y Q4) */}
            <div className="flex-1 flex gap-4 min-h-0 z-10">
               {['q3', 'q4'].map(q => (
                <div key={q} className="flex-1 flex flex-col relative">
                  <div className="flex-1 overflow-y-auto pr-2 p-2 custom-scrollbar">{categorizedTasks[q].map(t => <TaskCard key={t.id} task={t} />)}</div>
                  <div className="text-center mt-2 opacity-80 text-2xl select-none">{EMOJIS[q]}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* VISTA LISTA */
          <div className="h-full overflow-y-auto p-6 bg-white pb-24 custom-scrollbar">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><List className="text-slate-400"/> Tareas</h2>
            <div className="space-y-8">
              {['q1', 'q2', 'q3', 'q4'].map(q => {
                if (categorizedTasks[q].length === 0) return null;
                const colors = QUADRANT_COLORS[q];
                return (
                  <div key={q} className="animate-in fade-in slide-in-from-bottom-4">
                    <h3 className={`flex items-center gap-3 text-lg font-bold mb-3 pb-2 border-b-2 ${colors.border} sticky top-0 ${colors.bg} px-2 -mx-2 z-10 rounded-t backdrop-blur-md bg-opacity-95`}>
                      <span className="text-2xl">{EMOJIS[q]}</span> 
                      <span className={colors.text}>{LABELS[q]}</span>
                      <span className="ml-auto text-xs bg-white px-2 py-1 rounded-full text-slate-500 border">{categorizedTasks[q].length}</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {categorizedTasks[q].map(t => <div key={t.id}><TaskCard task={t} /></div>)}
                    </div>
                  </div>
                );
              })}
              {tasks.length === 0 && <p className="text-center py-12 text-slate-400">No hay tareas.</p>}
            </div>
          </div>
        )}
      </main>

      {/* Modal (Crear / Editar) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h2 className="font-bold text-slate-800 text-lg mb-6">{editingId ? 'Editar' : 'Nueva'} Tarea</h2>
            <div className="space-y-6">
              <div className="relative">
                <input autoFocus type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="block px-2.5 pb-2.5 pt-4 w-full text-base text-gray-900 bg-transparent rounded-lg border border-gray-300 peer" placeholder=" " />
                <label className="absolute text-sm text-gray-500 duration-300 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-white px-2 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 left-1">Título</label>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Límite</label>
                <input type="date" value={formData.deadline} onChange={(e) => setFormData({...formData, deadline: e.target.value})} className="w-full p-3 bg-slate-50 rounded-lg text-base border border-slate-100" />
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="flex justify-between mb-2"><label className="text-xs font-bold text-slate-400 uppercase">Importancia</label><span className="text-xs font-mono bg-white px-2 py-0.5 rounded shadow-sm">{formData.importance}%</span></div>
                <input type="range" min="0" max="100" value={formData.importance} onChange={(e) => setFormData({...formData, importance: Number(e.target.value)})} className="w-full h-4 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-800" />
              </div>
              <div className="flex gap-2">
                <button onClick={closeModal} className="flex-1 py-3 rounded-xl text-slate-500 font-medium">Cancelar</button>
                <button onClick={handleSave} disabled={!formData.title.trim()} className="flex-1 bg-slate-900 text-white font-bold py-3 rounded-xl shadow-lg">Guardar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;