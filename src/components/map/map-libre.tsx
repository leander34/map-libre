import { Map as MapContainer } from "react-map-gl/maplibre";

export function MapLibre() {
	return (
		<MapContainer
			mapStyle="https://demotiles.maplibre.org/style.json"
			initialViewState={{
				latitude: 37.7749,
				longitude: -122.4194,
				zoom: 13,
			}}
		/>
	);
}
