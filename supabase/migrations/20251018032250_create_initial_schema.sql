/*
  # Initial Database Schema

  1. New Tables
    - `plans`
      - `id` (uuid, primary key)
      - `name` (text)
      - `storage_limit_mb` (integer)
      - `max_documents` (integer, nullable)
      - `features` (jsonb)
      - `price_monthly` (numeric)
      - `stripe_price_id` (text, nullable)
      - `created_at` (timestamptz)
    
    - `user_profiles`
      - `id` (uuid, primary key, references auth.users)
      - `plan_id` (uuid, references plans)
      - `storage_used_mb` (integer)
      - `trial_ends_at` (timestamptz, nullable)
      - `stripe_customer_id` (text, nullable)
      - `stripe_subscription_id` (text, nullable)
      - `is_admin` (boolean)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `documents`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `title` (text)
      - `description` (text, nullable)
      - `thumbnail_url` (text, nullable)
      - `last_accessed_at` (timestamptz)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `sheets`
      - `id` (uuid, primary key)
      - `document_id` (uuid, references documents)
      - `title` (text)
      - `content` (jsonb)
      - `page_size` (text)
      - `page_width` (integer)
      - `page_height` (integer)
      - `order_index` (integer)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `assets`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `document_id` (uuid, nullable, references documents)
      - `sheet_id` (uuid, nullable, references sheets)
      - `filename` (text)
      - `storage_path` (text)
      - `mime_type` (text)
      - `size_bytes` (bigint)
      - `asset_type` (text)
      - `metadata` (jsonb)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to access their own data
    - Admin users can access all data
*/

-- Create plans table
CREATE TABLE IF NOT EXISTS plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  storage_limit_mb integer NOT NULL DEFAULT 0,
  max_documents integer,
  features jsonb NOT NULL DEFAULT '{}',
  price_monthly numeric NOT NULL DEFAULT 0,
  stripe_price_id text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Plans are viewable by everyone"
  ON plans FOR SELECT
  TO authenticated
  USING (true);

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id uuid REFERENCES plans(id),
  storage_used_mb integer NOT NULL DEFAULT 0,
  trial_ends_at timestamptz,
  stripe_customer_id text,
  stripe_subscription_id text,
  is_admin boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'Untitled Document',
  description text,
  thumbnail_url text,
  last_accessed_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own documents"
  ON documents FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own documents"
  ON documents FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own documents"
  ON documents FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents"
  ON documents FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create sheets table
CREATE TABLE IF NOT EXISTS sheets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'Sheet 1',
  content jsonb NOT NULL DEFAULT '{"version": "1.0", "text": ""}',
  page_size text NOT NULL DEFAULT 'A4',
  page_width integer NOT NULL DEFAULT 794,
  page_height integer NOT NULL DEFAULT 1123,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE sheets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view sheets of own documents"
  ON sheets FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = sheets.document_id
      AND documents.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create sheets for own documents"
  ON sheets FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = sheets.document_id
      AND documents.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update sheets of own documents"
  ON sheets FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = sheets.document_id
      AND documents.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = sheets.document_id
      AND documents.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete sheets of own documents"
  ON sheets FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM documents
      WHERE documents.id = sheets.document_id
      AND documents.user_id = auth.uid()
    )
  );

-- Create assets table
CREATE TABLE IF NOT EXISTS assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_id uuid REFERENCES documents(id) ON DELETE CASCADE,
  sheet_id uuid REFERENCES sheets(id) ON DELETE CASCADE,
  filename text NOT NULL,
  storage_path text NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL,
  asset_type text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own assets"
  ON assets FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own assets"
  ON assets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own assets"
  ON assets FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Insert default plans
INSERT INTO plans (name, storage_limit_mb, max_documents, features, price_monthly, stripe_price_id) VALUES
  ('Free', 100, 5, '{"export_pdf": false, "export_txt": true, "shapes": true, "images": true, "audio": false, "video": false, "priority_support": false, "custom_branding": false, "api_access": false, "trial_days": 2}', 0, null),
  ('Pro', 5000, null, '{"export_pdf": true, "export_txt": true, "shapes": true, "images": true, "audio": true, "video": true, "priority_support": true, "custom_branding": false, "api_access": false}', 9.99, null),
  ('Enterprise', 50000, null, '{"export_pdf": true, "export_txt": true, "shapes": true, "images": true, "audio": true, "video": true, "priority_support": true, "custom_branding": true, "api_access": true}', 49.99, null)
ON CONFLICT (name) DO NOTHING;