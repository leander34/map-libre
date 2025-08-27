import { MapLibreRef } from "@/components/map-refs/map-libre-ref";
// import { MapLibre } from "@/components/map/map-libre";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/demo/map-libre")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="h-[600px] w-[800px]">
			<MapLibreRef />
		</div>
	);
}
