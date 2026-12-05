import { useAuth } from "../lib/auth";
import { Icon } from "../components/Icon";

export function PortalTopbar({ trail = "Academic Pavilion · Institution administration", role = "Website administrator", sub }: { trail?: string; role?: string; sub?: string }) {
  const { user } = useAuth();
  const name = sub ? user?.name ?? "Institution representative" : role;
  const line2 = sub ?? user?.institution ?? "Ìmọ University";
  const initials = (user?.name ?? "IS").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="studio-top">
      <span>{trail}</span>
      <div className="studio-user"><Icon name="bell" size={16} /><div><strong>{name}</strong><small>{line2}</small></div><span className="avatar-s">{initials}</span></div>
    </div>
  );
}

export const StudioTopbar = () => <PortalTopbar />;
