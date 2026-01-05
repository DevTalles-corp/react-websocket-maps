import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';

mapboxgl.accessToken =
  'pk.eyJ1Ijoia2xlcml0aCIsImEiOiJjbWpvaWI1dGoydWVjM2NxMXl5dGJvYXk4In0.3OkcaQyQoPmayBi7uCM7Xw';

export const useSocketMap = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map>(null);

  useEffect(() => {
    if (!mapContainer.current) return;
    if (map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current, // container ID
      style: 'mapbox://styles/mapbox/streets-v12', // style URL
      center: [-122.467895, 37.800126], // starting position [lng, lat]
      zoom: 14.5, // starting zoom
      attributionControl: false,
    });
  }, []);

  return {
    map,
    mapContainer,
  };
};
