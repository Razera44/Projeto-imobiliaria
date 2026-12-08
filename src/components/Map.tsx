import { useEffect, useRef } from "react";
import L from "leaflet";
import type { FeatureCollection } from "geojson";
import "leaflet/dist/leaflet.css";
import boundaries from "../domain/municipios.json";
import type { Property } from "../domain/model";
const palette = ["#e9e3d8", "#dcd1c1", "#e2dacd", "#f1eae0"];
export default function PropertyMap({ items }: { items: Property[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || !items.length) return;
    const map = L.map(ref.current, {
      scrollWheelZoom: false,
      zoomAnimation: false,
      fadeAnimation: false,
      markerZoomAnimation: false,
      inertia: false,
      minZoom: 7,
      maxZoom: 13,
      maxBounds: [
        [-24.55, -47.4],
        [-22.7, -44.35],
      ],
      maxBoundsViscosity: 1,
    });
    map.setView([-23.55, -46.65], 10);
    map.attributionControl.addAttribution(
      'Limites municipais: <a href="https://github.com/tbrugz/geodata-br">IBGE / geodata-br</a>',
    );
    const geo = L.geoJSON(boundaries as FeatureCollection, {
      style: (f) => ({
        color: "#9c8e7e",
        weight: 1,
        fillColor: palette[String(f?.properties?.name).length % palette.length],
        fillOpacity: 1,
      }),
      interactive: false,
    }).addTo(map);
    geo.eachLayer((layer) => {
      if (
        layer instanceof L.Polygon &&
        [
          "São Paulo",
          "Barueri",
          "Ubatuba",
          "Guarulhos",
          "Santos",
          "São José dos Campos",
          "Mogi das Cruzes",
          "Taubaté",
          "Ilhabela",
        ].includes(layer.feature?.properties.name)
      ) {
        const f = layer.feature;
        const label = document.createElement("span");
        label.textContent = f?.properties?.name;
        layer.bindTooltip(label, {
          permanent: true,
          direction: "center",
          className: "town-name",
        });
      }
    });
    const groupBy = (key: "district" | "city") => {
      const groups = new Map<string, Property[]>();
      for (const property of items) {
        const name = property.location[key];
        const group = groups.get(name) ?? [];
        group.push(property);
        groups.set(name, group);
      }
      return groups;
    };
    const districts = groupBy("district");
    const cities = groupBy("city");
    const markers = L.layerGroup().addTo(map);
    const popupMarker = (name: string, group: Property[]) => {
      const center: L.LatLngTuple = [
        group.reduce((lat, item) => lat + item.location.lat, 0) / group.length,
        group.reduce((lng, item) => lng + item.location.lng, 0) / group.length,
      ];
      const box = document.createElement("div");
      box.className = "map-popup";
      const title = document.createElement("strong");
      title.textContent = name;
      box.append(title);
      for (const item of group) {
        const link = document.createElement("a");
        link.href = "/imoveis/" + item.slug;
        link.textContent = item.title;
        box.append(link);
      }
      const marker = L.marker(center, {
        title: name,
        icon: L.divIcon({
          className: "map-pin",
          html: String(group.length),
          iconSize: [30, 30],
        }),
      })
        .addTo(markers)
        .bindPopup(box, { autoPan: false });
      marker.getElement()?.setAttribute("aria-label", "Ver imóveis em " + name);
      return marker;
    };
    const fitOverview = () => {
      markers.clearLayers();
      const bounds = L.latLngBounds(
        items.map(({ location }) => [location.lat, location.lng]),
      );
      map.fitBounds(bounds.pad(0.24), {
        maxZoom: 11,
        padding: [32, 32],
        animate: false,
      });
      const clusters: { point: L.Point; names: string[]; items: Property[] }[] =
        [];
      for (const [name, group] of districts.size > 1 ? cities : districts) {
        const { lat, lng } = group[0].location;
        const point = map.latLngToContainerPoint([lat, lng]);
        const near = clusters.find(
          (cluster) => cluster.point.distanceTo(point) < 44,
        );
        if (near) {
          near.names.push(name);
          near.items.push(...group);
        } else {
          clusters.push({ point, names: [name], items: [...group] });
        }
      }
      for (const cluster of clusters) {
        popupMarker(cluster.names.join(" / "), cluster.items);
      }
    };
    const picker = document.createElement("select");
    if (districts.size > 1) {
      picker.className = "map-selector";
      picker.setAttribute("aria-label", "Explorar bairro no mapa");
      picker.add(new Option("Visão regional", ""));
      for (const name of districts.keys()) picker.add(new Option(name, name));
      const control = new L.Control({ position: "topright" });
      control.onAdd = () => {
        L.DomEvent.disableClickPropagation(picker);
        return picker;
      };
      control.addTo(map);
      picker.onchange = () => {
        const group = districts.get(picker.value);
        if (!group) {
          fitOverview();
          return;
        }
        markers.clearLayers();
        const marker = popupMarker(picker.value, group);
        map.setView(marker.getLatLng(), 12, { animate: false });
        marker.openPopup();
      };
    }
    fitOverview();
    return () => {
      picker.onchange = null;
      map.stop();
      map.remove();
    };
  }, [items]);
  return (
    <div
      className="map"
      role="region"
      aria-label="Mapa regional de localizações aproximadas"
      ref={ref}
    />
  );
}
