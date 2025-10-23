/*
  # Add automatic user profile creation trigger

  1. Changes
    - Create a function to automatically create user profiles when users sign up
    - Create a trigger on auth.users to call this function
    - Assign the Free plan by default to new users
  
  2. Security
    - Function runs with security definer privileges
    - Automatically creates profile for new authenticated users
*/

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  free_plan_id uuid;
BEGIN
  -- Get the Free plan ID
  SELECT id INTO free_plan_id
  FROM public.plans
  WHERE name = 'Free'
  LIMIT 1;

  -- Create user profile with Free plan and trial
  INSERT INTO public.user_profiles (
    id,
    plan_id,
    storage_used_mb,
    trial_ends_at,
    is_admin
  )
  VALUES (
    NEW.id,
    free_plan_id,
    0,
    NOW() + INTERVAL '2 days',
    false
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger for new user signups
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
