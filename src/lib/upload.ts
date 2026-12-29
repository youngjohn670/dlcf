import { supabase } from "@/integrations/supabase/client";

export const uploadFile = async (folder: string, file: File | null) => {
  if (!file) return null;
  const path = `${folder}/${crypto.randomUUID()}.${file.name.split(".").pop()}`;
  const { error } = await supabase.storage.from("media").upload(path, file);
  if (error) throw error;
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
};
