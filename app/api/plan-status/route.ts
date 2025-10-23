import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data: profile, error } = await supabase
      .from('user_profiles')
      .select(`
        *,
        plan:plans(*)
      `)
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;

    const isTrialActive = profile?.trial_ends_at
      ? new Date(profile.trial_ends_at) > new Date()
      : false;

    return NextResponse.json({
      plan: profile?.plan,
      storageUsed: profile?.storage_used_mb || 0,
      storageLimit: profile?.plan?.storage_limit_mb || 500,
      isTrialActive,
      trialEndsAt: profile?.trial_ends_at,
    });
  } catch (error) {
    console.error('Plan status error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch plan status' },
      { status: 500 }
    );
  }
}
