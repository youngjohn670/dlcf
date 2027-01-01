import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const ROLES = [["media_admin", "Sermons & live"], ["library_admin", "Books & library"], ["events_admin", "Events"]];

export default function ManageAdmins({ isSuper }: { isSuper: boolean }) {
  const [list, setList] = useState<any[]>([]);
  const { toast } = useToast();
  const db = supabase as any;
  const fail = (error: any) => error && toast({ title: "Error", description: error.message, variant: "destructive" });
  const load = async () => { const { data, error } = await db.rpc("list_admin_accounts"); fail(error); setList(data ?? []); };
  useEffect(() => { load(); }, []);
  const run = async (request: PromiseLike<{ error: any }>) => { fail((await request).error); load(); };

  return (
    <div className="space-y-3 max-w-2xl">
      {!list.length && <p className="text-muted-foreground">No accounts to review.</p>}
      {list.filter((a) => !a.roles.includes("super_admin")).map((a) => (
        <div key={a.user_id} className="bg-card border border-border rounded-xl p-4 space-y-2">
          <p className="font-medium text-foreground break-all">{a.username || "No username"} ({a.email})</p>
          {!a.roles.length ? (
            <div className="flex gap-2">
              <Button size="sm" onClick={() => run(db.rpc("review_admin", { _user: a.user_id, _approve: true }))}>Approve</Button>
              <Button size="sm" variant="outline" onClick={() => run(db.rpc("review_admin", { _user: a.user_id, _approve: false }))}>Reject</Button>
            </div>
          ) : isSuper && (
            <div className="flex flex-wrap items-center gap-3 text-sm text-foreground">
              {ROLES.map(([role, label]) => (
                <label key={role} className="flex items-center gap-1">
                  <input type="checkbox" checked={a.roles.includes(role)} onChange={(e) => run(e.target.checked
                    ? db.from("user_roles").insert({ user_id: a.user_id, role })
                    : db.from("user_roles").delete().eq("user_id", a.user_id).eq("role", role))} />
                  {label}
                </label>
              ))}
              <label className="flex items-center gap-1">
                <input type="checkbox" checked={a.approver} onChange={(e) => run(e.target.checked
                  ? db.from("approvers").insert({ user_id: a.user_id })
                  : db.from("approvers").delete().eq("user_id", a.user_id))} />
                Can approve admins
              </label>
              <Button size="sm" variant="outline" onClick={async () => {
                fail((await db.from("approvers").delete().eq("user_id", a.user_id)).error);
                run(db.from("user_roles").delete().eq("user_id", a.user_id));
              }}>Remove access</Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
