import { AdvertisementsTable } from "@/features/advertisements/components/advertisements-table";

export const metadata = { title: "Advertisements" };

export default function AdvertisementsPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Advertisements</h1>
        <p className="text-muted-foreground">
          Banner, sidebar, and popup ad inventory with scheduling and telemetry.
        </p>
      </div>
      <AdvertisementsTable />
    </div>
  );
}
