import React, { useRef, useEffect, useState } from "react";

// SIMULAÇÃO: Em projeto real, você instalaria:
// npm install maplibre-gl @deck.gl/mapbox @deck.gl/layers @deck.gl/core

// DADOS DE EXEMPLO: Simulando diferentes tipos de dados
const SAMPLE_DATA = [
	// Pontos simples
	{ id: 1, position: [-46.6333, -23.5505], value: 100, type: "store" },
	{ id: 2, position: [-46.65, -23.56], value: 250, type: "warehouse" },
	{ id: 3, position: [-46.62, -23.54], value: 180, type: "store" },
	{ id: 4, position: [-46.64, -23.53], value: 320, type: "warehouse" },
	{ id: 5, position: [-46.61, -23.57], value: 90, type: "store" },
];

const DeckGLIntegration = () => {
	const mapContainer = useRef(null);
	const map = useRef(null);
	const deckOverlay = useRef(null);
	const [mapLoaded, setMapLoaded] = useState(false);
	const [selectedLayer, setSelectedLayer] = useState("scatterplot");

	useEffect(() => {
		if (!mapContainer.current) return;

		// PASSO 1: Criar MapLibre (base)
		map.current = new maplibregl.Map({
			container: mapContainer.current,
			style: {
				version: 8,
				sources: {
					osm: {
						type: "raster",
						tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
						tileSize: 256,
					},
				},
				layers: [
					{
						id: "osm-layer",
						type: "raster",
						source: "osm",
					},
				],
			},
			center: [-46.6333, -23.5505],
			zoom: 12,
		});

		// PASSO 2: Criar Deck.GL Overlay
		// MapboxOverlay = ponte entre MapLibre e Deck.GL
		deckOverlay.current = new MapboxOverlay({
			// INTERLEAVED: Permite layers do Deck.GL entre layers do MapLibre
			interleaved: true,

			// PICKING: Sistema de detecção de cliques/hover
			pickingRadius: 10, // Raio em pixels para detectar objetos

			// EVENTS: Configuração de eventos
			onHover: (info, event) => {
				if (info.object) {
					console.log("🖱️ Hover:", info.object);
					mapContainer.current.style.cursor = "pointer";
				} else {
					mapContainer.current.style.cursor = "grab";
				}
			},

			onClick: (info, event) => {
				if (info.object) {
					console.log("🎯 Click:", info.object);
					alert(`Objeto: ${info.object.type}\\nValor: ${info.object.value}`);
				}
			},
		});

		// PASSO 3: Adicionar overlay ao mapa
		map.current.addControl(deckOverlay.current);

		map.current.on("load", () => {
			setMapLoaded(true);
			console.log("✅ MapLibre + Deck.GL carregados!");
		});

		return () => {
			if (map.current) {
				map.current.remove();
			}
		};
	}, []);

	// PASSO 4: Criar Layers do Deck.GL
	useEffect(() => {
		if (!mapLoaded || !deckOverlay.current) return;

		// LAYER FACTORY: Diferentes tipos de visualização
		const createLayers = () => {
			switch (selectedLayer) {
				case "scatterplot":
					return [
						new ScatterplotLayer({
							id: "scatter",
							data: SAMPLE_DATA,
							pickable: true,
							opacity: 0.8,
							stroked: true,
							filled: true,
							radiusScale: 6,
							radiusMinPixels: 10,
							radiusMaxPixels: 100,
							lineWidthMinPixels: 2,

							// ACCESSORS: Funções que extraem dados de cada objeto
							getPosition: (d) => d.position,
							getRadius: (d) => Math.sqrt(d.value), // Tamanho baseado no valor
							getFillColor: (d) =>
								d.type === "store" ? [255, 140, 0] : [70, 130, 180],
							getLineColor: [255, 255, 255],
						}),
					];

				case "text":
					return [
						// Pontos de fundo
						new ScatterplotLayer({
							id: "background-dots",
							data: SAMPLE_DATA,
							pickable: false,
							getPosition: (d) => d.position,
							getRadius: 15,
							getFillColor: [0, 0, 0, 100],
							stroked: false,
						}),
						// Texto sobre os pontos
						new TextLayer({
							id: "text-labels",
							data: SAMPLE_DATA,
							pickable: true,
							getPosition: (d) => d.position,
							getText: (d) => d.value.toString(),
							getSize: 12,
							getAngle: 0,
							getTextAnchor: "middle",
							getAlignmentBaseline: "center",
							getColor: [255, 255, 255],
						}),
					];

				case "heatmap":
					return [
						new HeatmapLayer({
							id: "heatmap",
							data: SAMPLE_DATA,
							getPosition: (d) => d.position,
							getWeight: (d) => d.value,
							radiusPixels: 50,
							intensity: 1,
							threshold: 0.03,
							colorRange: [
								[255, 255, 204],
								[255, 237, 160],
								[254, 217, 118],
								[254, 178, 76],
								[253, 141, 60],
								[252, 78, 42],
								[227, 26, 28],
								[189, 0, 38],
							],
						}),
					];

				default:
					return [];
			}
		};

		// APLICAR LAYERS
		const layers = createLayers();
		deckOverlay.current.setProps({ layers });
	}, [mapLoaded, selectedLayer]);

	return (
		<div className="w-full h-screen">
			{/* CONTROLES */}
			<div className="absolute top-4 left-4 bg-white p-4 rounded-lg shadow-lg z-10 max-w-sm">
				<h3 className="font-bold text-lg mb-3">🎛️ Controles Deck.GL</h3>

				<div className="mb-4">
					<label className="block text-sm font-medium mb-2">
						Tipo de Layer:
					</label>
					<select
						value={selectedLayer}
						onChange={(e) => setSelectedLayer(e.target.value)}
						className="w-full p-2 border rounded"
					>
						<option value="scatterplot">ScatterplotLayer (Pontos)</option>
						<option value="text">TextLayer (Números)</option>
						<option value="heatmap">HeatmapLayer (Calor)</option>
					</select>
				</div>

				<div className="text-xs bg-gray-50 p-2 rounded">
					<strong>Como funciona:</strong>
					<br />• MapLibre = Base do mapa
					<br />• Deck.GL = Layers de dados
					<br />• Overlay = Ponte entre os dois
				</div>
			</div>

			{/* MAPA */}
			<div ref={mapContainer} className="w-full h-full" />

			{/* STATUS */}
			<div className="absolute bottom-4 left-4 bg-black bg-opacity-75 text-white p-3 rounded-lg z-10">
				<div className="text-sm">
					Status: {mapLoaded ? "✅ Carregado" : "⏳ Carregando..."}
					<br />
					Layer Ativo: <span className="font-mono">{selectedLayer}</span>
					<br />
					Objetos: {SAMPLE_DATA.length}
				</div>
			</div>
		</div>
	);
};

// SIMULAÇÃO DOS IMPORTS (em projeto real, estes vêm das bibliotecas)
class MapboxOverlay {
	constructor(props) {
		console.log("🔗 MapboxOverlay criado com props:", props);
	}
	setProps(props) {
		console.log("🔄 Layers atualizados:", props.layers?.length || 0, "layers");
	}
}

class ScatterplotLayer {
	constructor(props) {
		console.log("🔴 ScatterplotLayer criado:", props.id);
	}
}

class TextLayer {
	constructor(props) {
		console.log("📝 TextLayer criado:", props.id);
	}
}

class HeatmapLayer {
	constructor(props) {
		console.log("🔥 HeatmapLayer criado:", props.id);
	}
}

// Mock do maplibregl para demonstração
const maplibregl = {
	Map: class {
		constructor(options) {
			console.log("🗺️ MapLibre Map criado com center:", options.center);
			this.eventHandlers = {};
			// Simular carregamento
			setTimeout(() => {
				if (this.eventHandlers.load) {
					this.eventHandlers.load.forEach((handler) => handler());
				}
			}, 1000);
		}
		on(event, handler) {
			if (!this.eventHandlers[event]) {
				this.eventHandlers[event] = [];
			}
			this.eventHandlers[event].push(handler);
		}
		addControl(control) {
			console.log("🎛️ Controle adicionado ao mapa");
		}
		remove() {
			console.log("🧹 Mapa removido");
		}
	},
};

export default DeckGLIntegration;
