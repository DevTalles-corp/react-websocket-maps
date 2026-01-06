import { use, useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import {
  WebSocketContext,
  type SocketResponse,
} from '../context/WebSocketContext';
import Cookies from 'js-cookie';
import type { Client } from '../types';

mapboxgl.accessToken =
  'pk.eyJ1Ijoia2xlcml0aCIsImEiOiJjbWpvaWI1dGoydWVjM2NxMXl5dGJvYXk4In0.3OkcaQyQoPmayBi7uCM7Xw';

export const useSocketMap = () => {
  const { status, connectToServer, subscribeToMessages } =
    use(WebSocketContext);

  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map>(null);
  const [me, setMe] = useState<Client | null>(null);

  useEffect(() => {
    const name = Cookies.get('name');
    const color = Cookies.get('color');
    const coordsString = Cookies.get('coords');

    if (!name || !color || !coordsString) return;
    if (status !== 'offline') return;

    const coords = JSON.parse(coordsString);
    connectToServer(name, color, coords);
  }, [connectToServer, status]);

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

  const handleResponse = (response: SocketResponse) => {
    const { type, payload } = response;
    console.log({ type, payload });

    switch (type) {
      case 'WELCOME':
        setMe(payload);
        break;
    }
  };

  useEffect(() => {
    return subscribeToMessages(handleResponse);
  }, [subscribeToMessages]);

  return {
    map,
    me,
    mapContainer,
    connectToServer,
  };
};
