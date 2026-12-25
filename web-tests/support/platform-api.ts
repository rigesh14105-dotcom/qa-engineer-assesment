import { expect, type APIRequestContext } from '@playwright/test';
import { admin } from './env';
import type { Guest } from './data';

export interface Room {
  roomid: number;
  roomName: string;
  roomPrice: number;
}

/** Sets up and removes test data over HTTP, using the same endpoints as the web page. */
export class PlatformApi {
  private token = '';

  constructor(private readonly request: APIRequestContext) {}

  async login(): Promise<void> {
    const res = await this.request.post('/ui-api/auth/login', { data: admin });
    expect(res.ok(), `setup: admin login returned ${res.status()}`).toBe(true);
    this.token = (await res.json()).token;
  }

  async rooms(): Promise<Room[]> {
    return (await (await this.request.get('/ui-api/room')).json()).rooms;
  }

  async createRoom(roomName: string, roomPrice = 120): Promise<Room> {
    const res = await this.request.post('/ui-api/room', {
      headers: this.headers(),
      data: {
        roomName,
        roomPrice,
        type: 'Double',
        accessible: true,
        description: 'Created by an automated test',
        image: '/images/room2.jpg',
        features: ['WiFi'],
      },
    });
    expect(res.ok(), `setup: create room returned ${res.status()}`).toBe(true);
    const room = (await this.rooms()).find((candidate) => candidate.roomName === roomName);
    expect(room, 'setup: new room is in the room list').toBeTruthy();
    return room!;
  }

  async deleteRoomByName(roomName: string): Promise<void> {
    const room = (await this.rooms()).find((candidate) => candidate.roomName === roomName);
    if (room) await this.request.delete(`/ui-api/room/${room.roomid}`, { headers: this.headers() });
  }

  async book(roomid: number, guest: Guest, checkin: string, checkout: string): Promise<void> {
    const res = await this.request.post('/ui-api/booking', {
      data: { roomid, ...guest, depositpaid: false, bookingdates: { checkin, checkout } },
    });
    expect(res.ok(), `setup: create booking returned ${res.status()}`).toBe(true);
  }

  private headers() {
    return { Cookie: `token=${this.token}` };
  }
}
