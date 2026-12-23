"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ChargingStationDto, TelemetryVehicleDto } from "@/lib/api/types";

interface LiveFleetMapProps {
  vehicles: TelemetryVehicleDto[];
  stations: ChargingStationDto[];
  selectedId: string;
  trails?: Record<string, Array<[number, number]>>;
  onSelectVehicle: (id: string) => void;
}

export default function LiveFleetMap({
  vehicles,
  stations,
  selectedId,
  trails = {},
  onSelectVehicle,
}: LiveFleetMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const vehicleLayerRef = useRef<L.LayerGroup | null>(null);
  const stationLayerRef = useRef<L.LayerGroup | null>(null);
  const trailLayerRef = useRef<L.LayerGroup | null>(null);
  const hasFitRef = useRef(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [10.7951, 106.7218],
      zoom: 12,
      scrollWheelZoom: true,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);
    trailLayerRef.current = L.layerGroup().addTo(map);
    vehicleLayerRef.current = L.layerGroup().addTo(map);
    stationLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      trailLayerRef.current = null;
      vehicleLayerRef.current = null;
      stationLayerRef.current = null;
      hasFitRef.current = false;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const tLayer = trailLayerRef.current;
    const vLayer = vehicleLayerRef.current;
    const sLayer = stationLayerRef.current;
    if (!map || !tLayer || !vLayer || !sLayer) return;

    tLayer.clearLayers();
    vLayer.clearLayers();
    sLayer.clearLayers();

    const bounds: L.LatLngExpression[] = [];

    for (const [id, points] of Object.entries(trails)) {
      if (!points || points.length < 2) continue;
      const isSelected = id === selectedId;
      L.polyline(points, {
        color: isSelected ? "#be123c" : "#1464f4",
        weight: isSelected ? 4 : 2,
        opacity: isSelected ? 0.85 : 0.45,
        dashArray: isSelected ? "8 6" : "4 6",
      }).addTo(tLayer);
    }

    for (const s of stations) {
      if (!s.coordinates || s.coordinates.length < 2) continue;
      const latlng: L.LatLngExpression = [s.coordinates[0], s.coordinates[1]];
      bounds.push(latlng);
      L.circleMarker(latlng, {
        radius: 8,
        fillColor: "#10b981",
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.92,
      })
        .bindPopup(
          `<div style="font-size:12px;line-height:1.4">
            <strong>⚡ ${s.name}</strong><br/>
            <span>${s.address || ""}</span><br/>
            <span>${s.portsAvailable || `${s.availablePorts ?? 0}/${s.totalPorts ?? 0}`} • ${s.power || `${s.powerKw ?? 0} kW`}</span>
          </div>`
        )
        .addTo(sLayer);
    }

    for (const v of vehicles) {
      if (!v.coordinates || v.coordinates.length < 2) continue;
      const latlng: L.LatLngExpression = [v.coordinates[0], v.coordinates[1]];
      bounds.push(latlng);
      const isSelected = v.id === selectedId;
      const marker = L.circleMarker(latlng, {
        radius: isSelected ? 11 : 8,
        fillColor: isSelected ? "#be123c" : "#1464f4",
        color: "#ffffff",
        weight: isSelected ? 3 : 2,
        opacity: 1,
        fillOpacity: 0.95,
      })
        .bindPopup(
          `<div style="font-size:12px;line-height:1.4">
            <strong>🚗 ${v.name}</strong><br/>
            <span>${v.plateNumber || v.id}</span><br/>
            <span>Pin: <b>${v.battery || `${v.batteryPercent ?? 0}%`}</b> • ${v.speed || `${v.speedKmh ?? 0} km/h`}</span><br/>
            <span>${v.status || "—"}</span>
          </div>`
        )
        .on("click", () => onSelectVehicle(v.id))
        .addTo(vLayer);

      if (isSelected) {
        marker.openPopup();
      }
    }

    if (!hasFitRef.current && bounds.length > 0) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [40, 40], maxZoom: 13 });
      hasFitRef.current = true;
    }
  }, [vehicles, stations, selectedId, trails, onSelectVehicle]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const found = vehicles.find((v) => v.id === selectedId);
    if (found?.coordinates?.length === 2) {
      map.panTo([found.coordinates[0], found.coordinates[1]], { animate: true, duration: 0.4 });
    }
  }, [selectedId, vehicles]);

  return <div ref={containerRef} className="w-full h-full z-0" aria-label="Interactive Fleet GPS Map" />;
}
