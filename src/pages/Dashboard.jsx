import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/FirebaseAuthContext';
import { useOrganizations, useProcesses, useExpedientes } from '@/hooks/useFirestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  Clock,
  AlertCircle,
  Users,
  Loader2,
  PlusCircle,
  Building2,
  ArrowRight
} from 'lucide-react';
import { statusConfig, DEFAULT_STATUS_CONFIG } from '@/config/processStatus';
import { isValid } from 'date-fns';
import { parseLocalDate } from '@/lib/dateUtils';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

const DEFAULT_COLOR = DEFAULT_STATUS_CONFIG.color;

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, isLoadingAuth, isAuthenticated } = useAuth();
  const { organizations, isLoading: orgsLoading } = useOrganizations();

  // Redirect to landing if not authenticated
  React.useEffect(() => {
    if (!isLoadingAuth && !isAuthenticated) {
      navigate('/Landing');
    }
  }, [isLoadingAuth, isAuthenticated, navigate]);

  // Loading State
  if (isLoadingAuth || orgsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-slate-600 font-medium">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  // Empty State (No Organizations)
  if (organizations.length === 0) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center bg-slate-50 text-center">
        <Card className="max-w-md w-full p-8 shadow-lg border-slate-200">
          <div className="mx-auto w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
            <Building2 className="w-10 h-10 text-indigo-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Bem-vindo(a)!</h2>
          <p className="text-slate-600 mb-8 leading-relaxed">
            Você ainda não está vinculado(a) a nenhum órgão. Comece criando um novo ou solicite um convite.
          </p>
          <Button
            onClick={() => navigate('/Profile')}
            className="w-full h-12 gap-2 bg-indigo-600 hover:bg-indigo-700 shadow-md"
          >
            <PlusCircle className="w-5 h-5" />
            Configurar meu Perfil
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header */}
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Meu Início
          </h1>
          <p className="text-slate-500 font-medium text-lg">
            Resumo das suas atividades e responsabilidades em cada órgão.
          </p>
        </div>

        {/* Organizations List */}
        <div className="space-y-12">
          {organizations.map((org) => (
            <UserOrganDashboard key={org.id} organization={org} user={user} />
          ))}
        </div>
      </div>
    </div>
  );
}

function UserOrganDashboard({ organization, user }) {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const { processes, isLoading } = useProcesses(organization.id);
  const { expedientes } = useExpedientes(organization.id);
  // "Meus" derivados da lista completa já carregada em tempo real (mesmo filtro
  // responsible_user_id e mesma ordenação updated_at desc dos hooks useMy*).
  // Evita 2 listeners redundantes por órgão, sem alterar o resultado exibido.
  const myProcesses = useMemo(
    () => processes.filter(p => p.responsible_user_id === user?.uid),
    [processes, user?.uid]
  );
  const myExpedientes = useMemo(
    () => expedientes.filter(e => e.responsible_user_id === user?.uid),
    [expedientes, user?.uid]
  );

  // Normalize function name
  const userFunc = (organization.userFunction || '').toLowerCase();
  const isAssessor = userFunc.includes('assessor') || userFunc.includes('assessoria');
  const isSecretaria = userFunc.includes('secretaria') || userFunc.includes('apoio');
  const isDecisor = userFunc.includes('decisor') || userFunc.includes('decisória') || userFunc.includes('promotor') || userFunc.includes('procurador');

  // Available years for filter
  const years = useMemo(() => {
    const yearsSet = new Set([currentYear]);
    processes.forEach(p => {
      const date = parseLocalDate(p.entry_date);
      const year = isValid(date) ? date.getFullYear() : null;
      if (year && !isNaN(year)) yearsSet.add(year);
    });
    return Array.from(yearsSet).sort((a, b) => b - a);
  }, [processes, currentYear]);

  // Filter processes by year (for Total, Status Chart, etc.)
  const filteredProcesses = useMemo(() => {
    return processes.filter(p => {
      const date = parseLocalDate(p.entry_date);
      if (!isValid(date)) return false;
      return date.getFullYear() === selectedYear;
    });
  }, [processes, selectedYear]);

  const filteredExpedientes = useMemo(() => {
    return expedientes.filter(e => {
      const date = parseLocalDate(e.entry_date);
      if (!isValid(date)) return false;
      return date.getFullYear() === selectedYear;
    });
  }, [expedientes, selectedYear]);

  const myProcessesInYear = useMemo(() => {
    return myProcesses.filter(p => {
      const date = parseLocalDate(p.entry_date);
      if (!isValid(date)) return false;
      return date.getFullYear() === selectedYear;
    }).length;
  }, [myProcesses, selectedYear]);

  const myExpedientesInYear = useMemo(() => {
    return myExpedientes.filter(e => {
      const date = parseLocalDate(e.entry_date);
      if (!isValid(date)) return false;
      return date.getFullYear() === selectedYear;
    }).length;
  }, [myExpedientes, selectedYear]);

  // Role-based KPI Logic
  const kpis = useMemo(() => {
    const total = filteredProcesses.length;
    // Urgent + Pending only (per requirement)
    const urgent = filteredProcesses.filter(p => p.urgency_request && p.status === 'Pendente').length;

    let mineCount = 0;
    let mineLabel = "Meus Processos";
    let mineSubtext = "Focado em você";

    if (isDecisor) {
      mineCount = filteredProcesses.filter(p => p.status === 'Em revisão').length;
      mineLabel = "Para Revisão";
      mineSubtext = "Aguardando seu despacho";
    } else {
      // Assessoria and others use responsible identity
      mineCount = filteredProcesses.filter(p => p.responsible_user_id === user?.uid).length;
      mineLabel = "Sob minha responsabilidade";
    }

    return { total, urgent, mineCount, mineLabel, mineSubtext };
  }, [filteredProcesses, isDecisor, user?.uid]);

  // Status distribution (filtered by year)
  const statusData = useMemo(() => {
    const counts = filteredProcesses.reduce((acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts).map(([status, count]) => ({
      name: status,
      value: count,
      color: statusConfig[status]?.color || DEFAULT_COLOR
    }));
  }, [filteredProcesses]);

  // Activity logic
  const activity = useMemo(() => {
    const safeDateParse = (d) => {
      if (!d) return 0;
      if (d.seconds) return d.seconds * 1000;
      const date = parseLocalDate(d);
      const ts = date.getTime();
      return isNaN(ts) ? 0 : ts;
    };

    if (isDecisor) {
      // Recent revisions/returns
      return [...processes]
        .filter(p => p.review_submission_date || p.review_return_date)
        .sort((a, b) => {
          const date…