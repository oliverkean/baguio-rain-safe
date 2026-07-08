do $$
begin
  alter publication supabase_realtime add table issue_reports;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;
