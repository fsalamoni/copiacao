import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Building2,
  ArrowRight,
  CheckCircle2,
  Shield,
  Zap,
  Users,
  BarChart3,
  Clock,
} from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'Gestão Inteligente',
    description: 'Acompanhe o fluxo completo dos processos com indicadores visuais e automações.',
  },
  {
    icon: Shield,
    title: 'Segurança Total',
    description: 'Dados protegidos com criptografia de ponta e controle de acesso granular.',
  },
  {
    icon: Users,
    title: 'Colaboração em Equipe',
    description: 'Trabalhe em conjunto com sua equipe de forma organizada e eficiente.',
  },
  {
    icon: BarChart3,
    title: 'Análises Detalhadas',
    description: 'Dashboards com métricas em tempo real para tomada de decisão.',
  },
  {
    icon: Clock,
    title: 'Controle de Prazos',
    description: 'Nunca perca um prazo com alertas e acompanhamento automatizado.',
  },
  {
    icon: CheckCircle2,
    title: 'Status em Tempo Real',
    description: 'Visualize o status de cada processo com cores e indicadores claros.',
  },
];

export default function Landing() {
  const { signInWithGoogle, user } = useAuth();

  if (user) {
    window.location.href = '/Dashboard';
    return null;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">Consultas CAO</span>
            </div>
            <Button onClick={signInWithGoogle} size="sm">
              Entrar
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              Plataforma de Gestão Jurídica
            </div>
            <h1 className="text-display text-slate-900 mb-6">
              Gerencie seus processos com{' '}
              <span className="text-primary">eficiência e clareza</span>
            </h1>
            <p className="text-body-large text-slate-600 mb-8">
              Uma plataforma completa para acompanhar, organizar e otimizar o fluxo de trabalho 
              da sua equipe jurídica. Simples, intuitiva e poderosa.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button onClick={signInWithGoogle} size="lg" className="w-full sm:w-auto">
                Começar agora
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto" asChild>
                <Link to="/Help">Saiba mais</Link>
              </Button>
            </div>
          </div>

          {/* Hero visual */}
          <div className="mt-16 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10 pointer-events-none" />
            <div className="relative rounded-2xl overflow-hidden shadow-large border border-slate-200">
              <div className="bg-slate-100 h-96 flex items-center justify-center">
                <div className="text-center">
                  <BarChart3 className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-500">Dashboard Preview</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-heading-1 text-slate-900 mb-4">
              Tudo que você precisa em um só lugar
            </h2>
            <p className="text-body-large text-slate-600 max-w-2xl mx-auto">
              Funcionalidades pensadas para simplificar seu trabalho e aumentar a produtividade da equipe.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="border-slate-200 hover:shadow-medium transition-smooth">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-heading-3 text-slate-900 mb-2">{feature.title}</h3>
                    <p className="text-body text-slate-600">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Card className="gradient-primary border-0 overflow-hidden">
            <CardContent className="p-12 text-center">
              <h2 className="text-heading-1 text-white mb-4">
                Pronto para transformar sua gestão?
              </h2>
              <p className="text-body-large text-white/90 mb-8 max-w-2xl mx-auto">
                Junte-se a equipes que já estão usando o Consultas CAO para otimizar seus processos.
              </p>
              <Button
                onClick={signInWithGoogle}
                size="lg"
                variant="secondary"
                className="bg-white text-primary hover:bg-white/90"
              >
                Começar gratuitamente
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-semibold text-slate-900">Consultas CAO</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-slate-600">
              <Link to="/Terms" className="hover:text-slate-900 transition-smooth">
                Termos de Uso
              </Link>
              <Link to="/Help" className="hover:text-slate-900 transition-smooth">
                Ajuda
              </Link>
            </div>
            <p className="text-sm text-slate-500">
              © 2025 Consultas CAO. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}