'use client';

import { useEffect, useRef } from 'react';
import { io, type Socket } from 'socket.io-client';
import { API_URL, tokenStore } from './api';

/** Subscribe to server lifecycle events (env:ready / env:destroyed / badge:unlocked). */
export function useSocket(handlers: Record<string, (payload: any) => void>) {
  const ref = useRef<Socket | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const token = tokenStore.get();
    if (!token) return;
    const socket = io(API_URL, { auth: { token }, transports: ['websocket'] });
    ref.current = socket;

    const events = Object.keys(handlersRef.current);
    events.forEach((ev) => socket.on(ev, (p) => handlersRef.current[ev]?.(p)));

    return () => {
      socket.disconnect();
    };
  }, []);

  return ref;
}
