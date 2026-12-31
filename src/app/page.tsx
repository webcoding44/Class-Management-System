import Dashboard from "@/components/Dashboard";
import { getClasses } from "@/lib/classes";

export const dynamic = "force-dynamic";

export default async function Page() {
  const classes = await getClasses();
  return <Dashboard initial={classes} />;
}
