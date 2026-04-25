const optional = (key: string): string | undefined => {
  const value = process.env[key];
  if (!value || value.trim().length === 0) {
    return undefined;
  }
  return value;
};

const required = (key: string): string => {
  const value = optional(key);
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const env = {
  appUrl: optional("NEXT_PUBLIC_APP_URL"),
  adminBasicAuthUser: optional("ADMIN_BASIC_AUTH_USER"),
  adminBasicAuthPassword: optional("ADMIN_BASIC_AUTH_PASSWORD"),
  supabaseUrl: optional("SUPABASE_URL"),
  supabaseServiceRoleKey: optional("SUPABASE_SERVICE_ROLE_KEY"),
  cronSecret: optional("CRON_SECRET"),
  googleServiceAccountEmail: optional("GOOGLE_SERVICE_ACCOUNT_EMAIL"),
  googleServiceAccountPrivateKey: optional("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY"),
  googleDriveFolderId: optional("GOOGLE_DRIVE_FOLDER_ID"),
  googleSheetsId: optional("GOOGLE_SHEETS_ID"),
  mistralApiKey: optional("MISTRAL_API_KEY"),
  mistralModel: optional("MISTRAL_MODEL"),
  googleAiStudioApiKey: optional("GOOGLE_AI_STUDIO_API_KEY"),
  googleAiStudioModel: optional("GOOGLE_AI_STUDIO_MODEL"),
  huggingFaceApiKey: optional("HUGGING_FACE_API_KEY"),
  huggingFaceImageModel: optional("HUGGING_FACE_IMAGE_MODEL"),
};

export const hasSupabaseConfig = (): boolean =>
  Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);

export const hasAdminAuthConfig = (): boolean =>
  Boolean(env.adminBasicAuthUser && env.adminBasicAuthPassword);

export const getSupabaseConfig = () => ({
  url: required("SUPABASE_URL"),
  serviceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY"),
});

export const getCronSecret = (): string => required("CRON_SECRET");
