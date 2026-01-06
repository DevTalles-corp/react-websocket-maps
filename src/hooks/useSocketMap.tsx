import { use, useCallback, useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import {
  WebSocketContext,
  type SocketResponse,
} from '../context/WebSocketContext';
import Cookies from 'js-cookie';
import type { Client } from '../types';

mapboxgl.accessToken =
  'pk.eyJ1Ijoia2xlcml0aCIsImEiOiJjbWpvaWI1dGoydWVjM2NxMXl5dGJvYXk4In0.3OkcaQyQoPmayBi7uCM7Xw';

const clientMakers = new Map<string, mapboxgl.Marker>();

export const useSocketMap = () => {
  const { status, connectToServer, subscribeToMessages, send } =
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

  const createMaker = useCallback(
    (client: Client, draggable: boolean = false) => {
      if (!map.current) return;
      if (clientMakers.has(client.clientId)) return;

      const marker = new mapboxgl.Marker({
        color: client.color || 'gray',
        // draggable: draggable
      })
        .setLngLat([client.coords.lng, client.coords.lat])
        .setDraggable(draggable)
        .setPopup(new mapboxgl.Popup().setHTML(`<h3>${client.name}</h3>`))
        .addTo(map.current)
        .on('drag', (event) => {
          Cookies.set('coords', JSON.stringify(event.target.getLngLat()));
          send({
            type: 'CLIENT_MOVE',
            payload: {
              clientId: client.clientId,
              coords: event.target.getLngLat(),
            },
          });
        });

      clientMakers.set(client.clientId, marker);
      return marker;
    },
    [send]
  );

  const removeMarker = (clientId: string) => {
    if (!clientMakers.has(clientId)) return;
    const marker = clientMakers.get(clientId);
    if (!marker) return;
    marker.remove();
  };

  const moveMarker = (client: Client) => {
    if (!clientMakers.has(client.clientId)) return;
    const marker = clientMakers.get(client.clientId);
    if (!marker) return;

    marker.setLngLat([client.coords.lng, client.coords.lat]);
  };

  const handleResponse = useCallback(
    (response: SocketResponse) => {
      const { type, payload } = response;
      console.log({ type, payload });

      switch (type) {
        case 'WELCOME':
          setMe(payload);
          createMaker(payload, true);
          break;

        case 'CLIENT_JOINED':
          createMaker(payload);
          break;

        case 'CLIENT_MOVED':
          moveMarker(payload);

          break;

        case 'CLIENT_LEFT':
          removeMarker(payload.clientId);

          break;

        case 'CLIENTS_STATE':
          payload.forEach((client) => createMaker(client, false));
          break;
      }
    },
    [createMaker]
  );

  useEffect(() => {
    return subscribeToMessages(handleResponse);
  }, [subscribeToMessages, handleResponse]);

  return {
    map,
    me,
    mapContainer,
    connectToServer,
  };
};
