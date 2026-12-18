import { useEffect } from 'react';
import Pusher from 'pusher-js';
import { useChatDispatch, type ChatMessage, type RoomId } from '../context/ChatProvider';

export interface PusherClientLike {
  subscribe: (channelName: string) => {
    bind: (eventName: string, callback: (data: ChatMessage) => void) => void;
    unbind_all: () => void;
  };
  unsubscribe: (channelName: string) => void;
  disconnect: () => void;
}

export type PusherFactory = (key: string, options: { cluster: string }) => PusherClientLike;

const defaultPusherFactory: PusherFactory = (key, options) =>
  new Pusher(key, options) as unknown as PusherClientLike;

export function useRealtimeRoom(
  roomId: RoomId,
  createClient: PusherFactory = defaultPusherFactory
) {
  const dispatch = useChatDispatch();

  useEffect(() => {
    const pusherKey = import.meta.env.VITE_PUSHER_KEY || 'demo-pusher-key';
    const pusherCluster = import.meta.env.VITE_PUSHER_CLUSTER || 'ap1';

    const client = createClient(pusherKey, { cluster: pusherCluster });
    const channelName = `room-${roomId}`;
    const channel = client.subscribe(channelName);

    channel.bind('chat-message', (data) => {
      dispatch({ type: 'APPEND_MESSAGE', payload: data });
    });

    // Mandatory teardown: prevents WebSocket leaks & duplicate bindings
    return () => {
      channel.unbind_all();
      client.unsubscribe(channelName);
      client.disconnect();
    };
  }, [roomId, dispatch, createClient]);
}
