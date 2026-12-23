"use client";

import { Client, IMessage, StompSubscription } from "@stomp/stompjs";
import { getAccessToken } from "./client";

const DEFAULT_WS_BASE = "http://localhost:8080/ws";

export function resolveStompBrokerUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_WS_URL?.replace(/\/+$/, "") || DEFAULT_WS_BASE;
  // Use raw WebSocket endpoint (/ws/raw) which does not require SockJS
  const raw = configured.endsWith("/raw") ? configured : `${configured}/raw`;
  if (raw.startsWith("https://")) return raw.replace(/^https:\/\//, "wss://");
  if (raw.startsWith("http://")) return raw.replace(/^http:\/\//, "ws://");
  return raw;
}

let sharedClient: Client | null = null;

export function getStompClient(): Client | null {
  if (typeof window === "undefined") return null;
  const token = getAccessToken();
  if (!token) return null;

  if (!sharedClient) {
    sharedClient = new Client({
      brokerURL: resolveStompBrokerUrl(),
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      beforeConnect: () => {
        const latestToken = getAccessToken();
        if (latestToken && sharedClient) {
          sharedClient.connectHeaders = {
            Authorization: `Bearer ${latestToken}`,
          };
        }
      },
    });
  }

  if (!sharedClient.active) {
    sharedClient.activate();
  }
  return sharedClient;
}

export function subscribeTopic(
  destination: string,
  onMessage: (message: IMessage) => void
): () => void {
  const client = getStompClient();
  if (!client) return () => {};

  let sub: StompSubscription | null = null;
  let disposed = false;

  const doSubscribe = () => {
    if (disposed || !client.connected) return;
    sub = client.subscribe(destination, onMessage);
  };

  if (client.connected) {
    doSubscribe();
  } else {
    const prevOnConnect = client.onConnect;
    client.onConnect = (frame) => {
      prevOnConnect?.(frame);
      doSubscribe();
    };
  }

  return () => {
    disposed = true;
    try {
      sub?.unsubscribe();
    } catch {
      // ignore unsubscribe errors during unmount
    }
  };
}

export function publishStomp(destination: string, body: unknown): boolean {
  const client = getStompClient();
  if (!client || !client.connected) return false;
  client.publish({
    destination,
    body: JSON.stringify(body),
  });
  return true;
}

export function disconnectStomp() {
  if (sharedClient) {
    void sharedClient.deactivate();
    sharedClient = null;
  }
}
