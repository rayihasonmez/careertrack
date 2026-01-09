import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://xfnmfsdkruicnaiihjew.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhmbm1mc2RrcnVpY25haWloamV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc4ODcyNjksImV4cCI6MjA4MzQ2MzI2OX0.l5fSMPa53z6uhrF8-PHwTcc3oppCE2_QoM-QyTe0f1o";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
