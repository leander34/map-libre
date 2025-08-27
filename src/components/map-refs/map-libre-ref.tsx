import maplibregl from "maplibre-gl";
import { useCallback, useEffect, useRef, useState } from "react";
interface Point {
	id: string;
	lat: number;
	lng: number;
	color: string;
}

export function MapLibreRef() {
	const mapContainer = useRef<HTMLDivElement | null>(null);
	const mapInstance = useRef<maplibregl.Map | null>(null);
	const [pointCount, setPointCount] = useState(5);
	const [pointRadius, setPointRadius] = useState(15);
	const [mapLoaded, setMapLoaded] = useState(false);
	const markersRef = useRef([]);
	const generateRandomPoints = useCallback((count: number): Point[] => {
		const colors = [
			"#FF6B6B",
			"#4ECDC4",
			"#45B7D1",
			"#96CEB4",
			"#FFEAA7",
			"#DDA0DD",
			"#98D8C8",
		];
		const points: Point[] = [];

		for (let i = 0; i < count; i++) {
			points.push({
				id: (i + 1).toString(),
				lat: -23.5505 + (Math.random() - 0.5) * 0.1, // São Paulo área
				lng: -46.6333 + (Math.random() - 0.5) * 0.1,
				color: colors[i % colors.length],
			});
		}
		return points;
	}, []);

	const renderPointsWithRefs = useCallback(
		(map: any, points: Point[], radius: number) => {
			if (!map || !map.isStyleLoaded()) return;

			// Remove camadas existentes se houver
			try {
				if (map.getLayer("points-text")) {
					map.removeLayer("points-text");
				}
				if (map.getLayer("points-layer")) {
					map.removeLayer("points-layer");
				}
				if (map.getSource("points")) {
					map.removeSource("points");
				}
			} catch (error) {
				// Ignora erros se as camadas não existirem
			}

			// Prepara os dados GeoJSON
			const geojsonData = {
				type: "FeatureCollection" as const,
				features: points.map((point) => ({
					type: "Feature" as const,
					geometry: {
						type: "Point" as const,
						coordinates: [point.lng, point.lat],
					},
					properties: {
						id: point.id,
						color: point.color,
					},
				})),
			};

			try {
				// Adiciona source
				map.addSource("points", {
					type: "geojson",
					data: geojsonData,
				});

				// Adiciona camada de círculos
				// map.addLayer({
				// 	id: "points-layer",
				// 	type: "circle",
				// 	source: "points",
				// 	paint: {
				// 		"circle-radius": radius,
				// 		"circle-color": ["get", "color"],
				// 		"circle-stroke-width": 2,
				// 		"circle-stroke-color": "#ffffff",
				// 	},
				// });

				// Adiciona camada de texto (números)
				// map.addLayer({
				// 	id: "points-text",
				// 	type: "symbol",
				// 	source: "points",
				// 	layout: {
				// 		"text-field": ["get", "id"],
				// 		"text-font": ["Open Sans Regular"],
				// 		"text-size": 12,
				// 		"text-anchor": "center",
				// 		"text-ignore-placement": true,
				// 	},
				// 	paint: {
				// 		"text-color": "#000000",
				// 	},
				// });

				map.current.addSource("text-points", {
					type: "geojson",
					data: {
						type: "FeatureCollection",
						features: [
							{
								type: "Feature",
								geometry: {
									type: "Point",
									coordinates: [-43.2, -22.9],
								},
								properties: {
									title: "Rio de Janeiro",
									description: "Cidade Maravilhosa",
								},
							},
							{
								type: "Feature",
								geometry: {
									type: "Point",
									coordinates: [-43.1, -22.8],
								},
								properties: {
									title: "Copacabana",
									description: "Praia famosa",
								},
							},
						],
					},
				});

				// Adicionar layer de texto
				map.current.addLayer({
					id: "text-layer",
					type: "symbol",
					source: "text-points",
					layout: {
						"text-field": ["get", "title"], // Usar propriedade 'title'
						"text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
						"text-size": 16,
						"text-offset": [0, 0],
						"text-anchor": "center",
						"text-allow-overlap": true,
					},
					paint: {
						"text-color": "#333",
						"text-halo-color": "#fff",
						"text-halo-width": 2,
					},
				});

				console.log(
					`Renderizados ${points.length} pontos com raio ${radius}px`,
				);
			} catch (error) {
				console.error("Erro ao renderizar pontos:", error);
			}
		},
		[],
	);

	const updatePoints = useCallback(() => {
		if (mapInstance.current && mapLoaded) {
			const points = generateRandomPoints(pointCount);
			renderPointsWithRefs(mapInstance.current, points, pointRadius);
		}
	}, [
		pointCount,
		pointRadius,
		generateRandomPoints,
		renderPointsWithRefs,
		mapLoaded,
	]);

	useEffect(() => {
		if (!mapContainer.current || mapInstance.current) return;

		const map = new maplibregl.Map({
			container: mapContainer.current,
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
			center: [-46.6333, -23.5505], // São Paulo
			zoom: 11,
		});

		// Armazena a instância do mapa na ref
		mapInstance.current = map;

		map.on("load", () => {
			console.log("Mapa carregado usando refs!");
			setMapLoaded(true);

			// Renderiza pontos iniciais
			const initialPoints = generateRandomPoints(pointCount);
			renderPointsWithRefs(map, initialPoints, pointRadius);
		});

		map.on("error", (e) => {
			console.error("Erro no mapa:", e);
		});

		// Cleanup
		return () => {
			if (mapInstance.current) {
				mapInstance.current.remove();
				mapInstance.current = null;
				setMapLoaded(false);
			}
		};
	}, []);

	useEffect(() => {
		updatePoints();
	}, [updatePoints]);

	const regeneratePoints = useCallback(() => {
		console.log("Regenerando pontos...");
		updatePoints();
	}, [updatePoints]);

	return (
		<div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
			<h1 style={{ marginBottom: "20px", color: "#333" }}>
				MapLibre - Versão com Refs
			</h1>

			<div
				style={{
					marginBottom: "20px",
					display: "flex",
					gap: "20px",
					alignItems: "center",
					flexWrap: "wrap",
				}}
			>
				<div>
					<label
						htmlFor="point-count"
						style={{ marginRight: "10px", fontWeight: "bold" }}
					>
						Quantidade de pontos:
					</label>
					<input
						id="point-count"
						type="range"
						min="1"
						max="40000"
						value={pointCount}
						onChange={(e) => setPointCount(Number(e.target.value))}
						style={{ marginRight: "10px" }}
					/>
					<span
						style={{
							minWidth: "20px",
							display: "inline-block",
							fontWeight: "bold",
							color: "#666",
						}}
					>
						{pointCount}
					</span>
				</div>

				<div>
					<label
						htmlFor="point-radius"
						style={{ marginRight: "10px", fontWeight: "bold" }}
					>
						Raio dos pontos:
					</label>
					<input
						id="point-radius"
						type="range"
						min="5"
						max="30"
						value={pointRadius}
						onChange={(e) => setPointRadius(Number(e.target.value))}
						style={{ marginRight: "10px" }}
					/>
					<span
						style={{
							minWidth: "30px",
							display: "inline-block",
							fontWeight: "bold",
							color: "#666",
						}}
					>
						{pointRadius}px
					</span>
				</div>

				<button
					type="button"
					onClick={regeneratePoints}
					disabled={!mapLoaded}
					style={{
						padding: "8px 16px",
						backgroundColor: mapLoaded ? "#007bff" : "#ccc",
						color: "white",
						border: "none",
						borderRadius: "4px",
						cursor: mapLoaded ? "pointer" : "not-allowed",
						fontWeight: "bold",
					}}
				>
					Gerar Novos Pontos
				</button>
			</div>

			<div
				style={{
					marginBottom: "15px",
					padding: "10px",
					backgroundColor: mapLoaded ? "#d4edda" : "#fff3cd",
					border: `1px solid ${mapLoaded ? "#c3e6cb" : "#ffeaa7"}`,
					borderRadius: "4px",
					fontSize: "14px",
				}}
			>
				<strong>Status:</strong>{" "}
				{mapLoaded ? "Mapa carregado ✓" : "Carregando mapa..."}
			</div>

			<div
				style={{
					boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
					borderRadius: "8px",
					overflow: "hidden",
				}}
			>
				<div
					ref={mapContainer}
					style={{
						width: "100%",
						height: "500px",
						borderRadius: "8px",
						overflow: "hidden",
					}}
				/>
			</div>

			<div
				style={{
					marginTop: "20px",
					padding: "15px",
					backgroundColor: "#f8f9fa",
					borderRadius: "8px",
					fontSize: "14px",
					color: "#666",
				}}
			>
				<strong>Diferenças da versão com Refs:</strong>
				<br />• Usa <code>useRef</code> para armazenar a instância do mapa
				<br />• Controle manual do estado de carregamento
				<br />• Botão para regenerar pontos manualmente
				<br />• Gerenciamento direto da instância do mapa via refs
				<br />• Mais controle granular sobre quando e como atualizar
			</div>

			<div
				style={{
					marginTop: "15px",
					padding: "15px",
					backgroundColor: "#e9ecef",
					borderRadius: "8px",
					fontSize: "14px",
					color: "#495057",
				}}
			>
				<strong>Funcionalidades:</strong>
				<br />• Ajuste dinâmico da quantidade e tamanho dos pontos
				<br />• Pontos coloridos com números identificadores
				<br />• Geração aleatória de posições na região de São Paulo
				<br />• Status visual do carregamento do mapa
				<br />• Botão para regenerar pontos com novas posições aleatórias
			</div>
		</div>
	);
}
