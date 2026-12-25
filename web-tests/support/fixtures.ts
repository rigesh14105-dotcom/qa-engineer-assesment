import { test as base, expect } from '@playwright/test';
import { AdminPage } from '../pages/admin.page';
import { HomePage } from '../pages/home.page';
import { ReservationPage } from '../pages/reservation.page';
import { unique } from './data';
import { PlatformApi, type Room } from './platform-api';

interface Fixtures {
  home: HomePage;
  reservation: ReservationPage;
  adminPage: AdminPage;
  /** Logged-in HTTP client for setup and clean-up. */
  platform: PlatformApi;
  /**
   * A room that belongs to this test only and is deleted afterwards. Tests on a shared public site
   * would otherwise collide with other visitors, and with the other browsers, over the same dates.
   */
  room: Room;
}

export const test = base.extend<Fixtures>({
  home: async ({ page }, use) => use(new HomePage(page)),
  reservation: async ({ page }, use) => use(new ReservationPage(page)),
  adminPage: async ({ page }, use) => use(new AdminPage(page)),

  platform: async ({ playwright, baseURL }, use) => {
    // Own context, so that the admin cookie never leaks into the browser under test.
    const context = await playwright.request.newContext({ baseURL });
    const platform = new PlatformApi(context);
    await platform.login();
    await use(platform);
    await context.dispose();
  },

  room: async ({ platform }, use) => {
    const room = await platform.createRoom(unique('QA'));
    await use(room);
    await platform.deleteRoomByName(room.roomName);
  },
});

export { expect };
