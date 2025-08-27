import maplibregl from "maplibre-gl";
import { useCallback, useEffect, useRef } from "react";
interface Point {
	id: number;
	lat: number;
	lng: number;
	color: string;
}

export function MapLibreRef() {
	const mapContainer = useRef<HTMLDivElement | null>(null);
	const map = useRef<maplibregl.Map | null>(null);

	useEffect(() => {
		if (!mapContainer.current || map.current) return;

		// PASSO 1: Importar MapLibre (normalmente via npm install maplibre-gl)
		// PASSO 2: Criar instância do mapa
		map.current = new maplibregl.Map({
			// CONTAINER: Elemento DOM onde o mapa será renderizado
			container: mapContainer.current,

			// STYLE: Define TODA a aparência do mapa (estradas, água, buildings, etc.)
			// Este JSON contém todas as regras de renderização
			style: {
				version: 8, // Versão da especificação Mapbox Style
				sources: {
					// SOURCES: De onde vêm os dados geográficos
					"raster-tiles": {
						type: "raster",
						tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
						tileSize: 256,
						attribution: "© OpenStreetMap contributors",
					},
				},
				layers: [
					// LAYERS: Como os dados são renderizados
					{
						id: "background",
						type: "background",
						paint: {
							"background-color": "#e6f3ff", // Cor de fundo
						},
					},
					{
						id: "simple-tiles",
						type: "raster",
						source: "raster-tiles",
						minzoom: 0,
						maxzoom: 22,
					},
				],
			},

			// CAMERA: Posição inicial da câmera
			center: [-46.6333, -23.5505], // [longitude, latitude] - São Paulo
			zoom: 10, // Nível de zoom (0 = mundo inteiro, 20+ = muito próximo)
			pitch: 0, // Inclinação (0-60 graus)
			bearing: 0, // Rotação (0-360 graus)
		});

		// EVENTOS: O mapa emite eventos para interação
		map.current.on("load", () => {
			console.log("✅ Mapa carregado com sucesso!");
		});

		map.current.on("click", (e) => {
			console.log(`📍 Clique em: ${e.lngLat.lng}, ${e.lngLat.lat}`);
		});

		map.current.on("move", () => {
			const center = map.current?.getCenter();
			const zoom = map.current?.getZoom();
			console.log(
				`🎯 Centro: ${center?.lng.toFixed(4)}, ${center?.lat.toFixed(4)}, Zoom: ${zoom?.toFixed(2)}`,
			);
		});

		// CLEANUP: Importante para evitar memory leaks
		return () => {
			if (map.current) {
				map.current.remove();
				map.current = null;
			}
		};
	}, []);

	return (
		<div
			ref={mapContainer}
			className="w-full h-96 border-2 border-gray-300 rounded-lg"
			style={{ minHeight: "400px" }}
		/>
	);
}
