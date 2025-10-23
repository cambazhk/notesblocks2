'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardHeader } from '@/components/DashboardHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { User, CreditCard, HardDrive, Zap, ArrowUpCircle, ArrowDownCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '@/lib/supabase/client';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function AccountPage() {
  const { user, profile, loading: authLoading, isTrialActive } = useAuth();
  const router = useRouter();
  const [plans, setPlans] = useState<any[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/sign-in');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('plans')
        .select('*')
        .order('price_monthly');

      if (error) throw error;
      setPlans(data || []);
    } catch (error) {
      console.error('Error fetching plans:', error);
    }
  };

  const handleChangePlan = async (newPlanId: string) => {
    if (!user) return;

    try {
      setLoadingPlans(true);
      const { error } = await supabase
        .from('user_profiles')
        .update({ plan_id: newPlanId })
        .eq('id', user.id);

      if (error) throw error;

      toast.success('Plan updated successfully');
      window.location.reload();
    } catch (error) {
      console.error('Error updating plan:', error);
      toast.error('Failed to update plan');
    } finally {
      setLoadingPlans(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!user) return;

    try {
      setLoadingPlans(true);
      const freePlan = plans.find((p) => p.name === 'Free');
      if (!freePlan) throw new Error('Free plan not found');

      const { error } = await supabase
        .from('user_profiles')
        .update({
          plan_id: freePlan.id,
          stripe_subscription_id: null,
          stripe_customer_id: null,
        })
        .eq('id', user.id);

      if (error) throw error;

      toast.success('Subscription cancelled');
      window.location.reload();
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      toast.error('Failed to cancel subscription');
    } finally {
      setLoadingPlans(false);
    }
  };

  const storagePercent = profile?.plan
    ? ((profile.storage_used_mb || 0) / profile.plan.storage_limit_mb) * 100
    : 0;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950">
        <DashboardHeader />
        <div className="container mx-auto p-6">
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <DashboardHeader />
      <div className="container max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6 text-white">Account Settings</h1>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile
              </CardTitle>
              <CardDescription>Your account information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-slate-400">Email</p>
                <p className="font-medium">{user?.email}</p>
              </div>
              <div>
                <p className="text-sm text-slate-400">Account Created</p>
                <p className="font-medium">
                  {profile?.created_at &&
                    formatDistanceToNow(new Date(profile.created_at), { addSuffix: true })}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Subscription Plan
              </CardTitle>
              <CardDescription>Manage your subscription and billing</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Current Plan</p>
                  <p className="font-medium text-lg">{profile?.plan?.name || 'Free'}</p>
                </div>
                <Badge variant="secondary" className="text-base px-4 py-2">
                  ${(profile?.plan?.price_monthly || 0) / 100}/mo
                </Badge>
              </div>

              {isTrialActive && profile?.trial_ends_at && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="h-4 w-4 text-blue-600" />
                    <p className="font-medium text-blue-900">Trial Active</p>
                  </div>
                  <p className="text-sm text-blue-700">
                    Your trial ends{' '}
                    {formatDistanceToNow(new Date(profile.trial_ends_at), { addSuffix: true })}
                  </p>
                </div>
              )}

              <Separator />

              <div>
                <h4 className="font-medium mb-2">Plan Features</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  {profile?.plan?.features?.export_pdf && (
                    <li className="flex items-center gap-2">✓ PDF Export</li>
                  )}
                  {profile?.plan?.features?.export_txt && (
                    <li className="flex items-center gap-2">✓ Text Export</li>
                  )}
                  {profile?.plan?.features?.shapes && (
                    <li className="flex items-center gap-2">✓ Shapes & Drawing Tools</li>
                  )}
                  {profile?.plan?.features?.images && (
                    <li className="flex items-center gap-2">✓ Image Upload</li>
                  )}
                  {profile?.plan?.features?.audio && (
                    <li className="flex items-center gap-2">✓ Audio Support</li>
                  )}
                  {profile?.plan?.features?.video && (
                    <li className="flex items-center gap-2">✓ Video Support</li>
                  )}
                </ul>
              </div>

              <Separator />

              <div className="space-y-3">
                <h4 className="font-medium">Manage Subscription</h4>
                <div className="grid gap-2">
                  {plans.map((plan) => {
                    const isCurrentPlan = plan.id === profile?.plan_id;
                    const isUpgrade = (plan.price_monthly || 0) > (profile?.plan?.price_monthly || 0);
                    const isDowngrade = (plan.price_monthly || 0) < (profile?.plan?.price_monthly || 0);

                    return (
                      <div
                        key={plan.id}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          isCurrentPlan
                            ? 'border-primary bg-primary/5'
                            : 'border-slate-200 hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold">{plan.name}</p>
                            <p className="text-sm text-slate-600">
                              ${(plan.price_monthly || 0) / 100}/month
                            </p>
                          </div>
                          {isCurrentPlan ? (
                            <Badge>Current Plan</Badge>
                          ) : (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  disabled={loadingPlans}
                                  variant={isUpgrade ? 'default' : 'outline'}
                                  className={isUpgrade ? 'bg-primary hover:bg-primary/90 text-white' : ''}
                                >
                                  {isUpgrade && <ArrowUpCircle className="h-4 w-4 mr-1" />}
                                  {isDowngrade && <ArrowDownCircle className="h-4 w-4 mr-1" />}
                                  {isUpgrade ? 'Upgrade' : 'Switch'}
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    {isUpgrade ? 'Upgrade' : 'Downgrade'} to {plan.name}?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {isUpgrade
                                      ? `You will be charged $${(plan.price_monthly || 0) / 100}/month starting from your next billing cycle.`
                                      : `Your plan will be changed to ${plan.name}. Some features may be restricted.`}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleChangePlan(plan.id)}>
                                    Confirm
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {profile?.plan?.name !== 'Free' && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="w-full"
                        disabled={loadingPlans}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Cancel Subscription
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Cancel Subscription?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Your subscription will be cancelled and you will be downgraded to the Free plan.
                          You will lose access to premium features.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleCancelSubscription}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Yes, Cancel
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HardDrive className="h-5 w-5" />
                Storage Usage
              </CardTitle>
              <CardDescription>Track your storage consumption</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <p className="text-sm text-slate-400">Used Storage</p>
                  <p className="text-sm font-medium">
                    {profile?.storage_used_mb?.toFixed(2) || 0} MB of{' '}
                    {profile?.plan?.storage_limit_mb || 500} MB
                  </p>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-slate-900 h-2 rounded-full transition-all"
                    style={{ width: `${Math.min(storagePercent, 100)}%` }}
                  />
                </div>
              </div>

              {storagePercent > 80 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-900">
                    You&apos;re running low on storage. Consider upgrading your plan.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
