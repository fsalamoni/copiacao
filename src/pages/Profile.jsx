import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/FirebaseAuthContext';
import { useOrganizations } from '@/hooks/useFirestore';
import { useFlag } from '@/lib/FeatureFlagsContext';
import { FEATURE_FLAGS } from '@/constants/featureFlags';
import { createOrganization, joinOrganization, updateProfile as updateUserProfile } from '@/services/functionsService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  User,
  Building2,
  Plus,
  LogIn,
  Loader2,
  LogOut,
  CheckCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { logger } from '@/utils/logger';
import { formatPersonName } from '@/utils/nameUtils';

export default function Profile() {
  const navigate = useNavigate();
  const { user, userProfile, signOut, isLoadingAuth } = useAuth();
  const { organizations, isLoading: orgsLoading } = useOrganizations();
  const customEntitiesOn = useFlag(FEATURE_FLAGS.CUSTOM_ENTITIES.key);

  // Profile edit state
  const [platformName, setPlatformName] = useState(userProfile?.platform_name || '');
  const [userFunction, setUserFunction] = useState(userProfile?.function || '');
  const [notificationEmail, setNotificationEmail] = useState(userProfile?.notification_email || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Create organization dialog
  const [createOrgOpen, setCreateOrgOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgDesc, setNewOrgDesc] = useState('');
  const [isCreatingOrg, setIsCreatingOrg] = useState(false);

  // Join organization dialog
  const [joinOrgOpen, setJoinOrgOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [isJoiningOrg, setIsJoiningOrg] = useState(false);

  // Update local state when userProfile changes
  React.useEffect(() => {
    if (userProfile) {
      setPlatformName(userProfile.platform_name || '');
      setUserFunction(userProfile.function || '');
      setNotificationEmail(userProfile.notification_email || '');
    }
  }, [userProfile]);

  // Redirect if not authenticated
  React.useEffect(() => {
    if (!isLoadingAuth && !user) {
      navigate('/Landing');
    }
  }, [isLoadingAuth, user, navigate]);

  const handleSaveProfile = async () => {
    try {
      setIsSavingProfile(true);

      await updateUserProfile({
        platform_name: formatPersonName(platformName),
        function: userFunction,
        notification_email: notificationEmail,
      });

      toast.success('Perfil atualizado com sucesso!');
    } catch (error) {
      logger.error('Error updating profile:', error);
      toast.error('Erro ao atualizar perfil: ' + error.message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleCreateOrganization = async () => {
    if (!newOrgName.trim()) {
      toast.error('Nome da organização é obrigatório');
      return;
    }

    try {
      setIsCreatingOrg(true);

      const { organizationId } = await createOrganization(
        { name: newOrgName, description: newOrgDesc, startMinimal: customEntitiesOn },
        user.uid
      );

      toast.success(`Organização "${newOrgName}" criada com sucesso!`);
      setCreateOrgOpen(false);
      setNewOrgName('');
      setNewOrgDesc('');

      // Refresh organizations list (the hook will auto-refresh)
      if (organizationId) {
        navigate(`/Organization?id=${organizationId}`);
      } else {
        navigate('/Organization');
      }
    } catch (error) {
      logger.error('Error creating organization:', error);
      toast.error('Erro ao criar organização: ' + error.message);
    } finally {
      setIsCreatingOrg(false);
    }
  };

  const handleJoinOrganization = async () => {
    if (!inviteCode.trim()) {
      toast.error('Código de convite é obrigatório');
      return;
    }

    try {
      setIsJoiningOrg(true);
      const cleanCode = inviteCode.trim().toUpperCase();
      const result = await joinOrganization(cleanCode);
      const orgId = result?.orgId;
      const orgName = result?.message?.match(/organização (.*) com sucesso/)?.[1] || 'organização';

      toast.success(`Você ingressou em ${orgName} com sucesso!`, {
        duration: 5000,
        description: 'Você será redirecionado em instantes.'
      });

      setJoinOrgOpen(false);
      setInviteCode('');

      // Navigate to organization page after a short delay so they see the message
      if (orgId) {
        setTimeout(() => {
          navigate(`/Organization?id=${orgId}`);
        }, 1500);
      }
    } catch (error) {
      logger.error('Error joining organization:', error);
      toast.error(error.message);
    } finally {
      setIsJoiningOrg(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/Landing');
    } catch (error) {
      logger.error('Error signing out:', error);
      toast.error('Erro ao fazer logout');
    }
  };

  if (isLoadingAuth || orgsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Perfil</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              Gerencie suas informações e organizações
            </p>
          </div>
          <Button variant="outline" onClick={handleSignOut} className="gap-2">
            <LogOut className="w-4 h-4" />
            Sair
          </Button>
        </div>

        {/* Profile Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Informações Pessoais
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="bg-slate-100 dark:bg-slate-800"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Email gerenciado pelo Google
                </p>
              </div>

              <div>
                <Label htmlFor="full_name">Nome Completo</Label>
                  <Input
                    id="full_name"
                    value={formatPersonName(userProfile?.full_name || '')}
                    disabled
                    className="bg-slate-100 dark:bg-slate-800"
                  />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="platform_name">Nome de Exibição</Label>
                <Input
                  id="platform_name"
                  value={platformName}
                  onChange={(e) => setPlatformName(e.target.value)}
                  placeholder="Como você quer ser chamado"
           …