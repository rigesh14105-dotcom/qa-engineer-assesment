import { test, expect } from '../support/fixtures';
import { buildGuest, daysFromNow, unique } from '../support/data';
import { admin } from '../support/env';

test('Admin cannot log in with a wrong password', async ({ adminPage }) => {
  await adminPage.goto();
  await adminPage.login(admin.username, 'wrong-password');
  await expect(adminPage.loginError).toBeVisible();
  await expect(adminPage.roomsLink).toBeHidden();
});

test('Admin logs in, sees a new booking and its message, and logs out', async ({ page, adminPage, platform, room }) => {
  const guest = buildGuest();
  const [checkin, checkout] = [daysFromNow(40), daysFromNow(42)];
  await platform.book(room.roomid, guest, checkin, checkout);

  await adminPage.goto();
  await adminPage.login(admin.username, admin.password);
  await expect(adminPage.roomsLink).toBeVisible();

  await test.step('the booking message has arrived', async () => {
    await adminPage.openMessages();
    await adminPage.messageRow(guest.lastname).getByText('You have a new booking!').click();
    await expect(adminPage.openMessage).toContainText(guest.email);
    await expect(adminPage.openMessage).toContainText(checkin);
  });

  await test.step('the booking is listed under its room', async () => {
    await adminPage.openRoom(room.roomid);
    const row = adminPage.bookingRow(guest.lastname);
    await expect(row).toContainText(checkin);
    await expect(row).toContainText(checkout);
  });

  await test.step('after logout, admin pages ask for a login again', async () => {
    await adminPage.logoutButton.click();
    await page.waitForURL((url) => url.pathname === '/');
    await page.goto('/admin/rooms');
    await expect(adminPage.loginHeading).toBeVisible();
  });
});

test('Admin creates a room and guests can open and price it', async ({ adminPage, platform, reservation }) => {
  const name = unique('QA');
  try {
    await adminPage.goto();
    await adminPage.login(admin.username, admin.password);
    await adminPage.openRooms();
    await adminPage.createRoom({ name, type: 'Family', price: 275, features: ['WiFi', 'Views'] });
    await expect(adminPage.roomRow(name)).toContainText('WiFi, Views');

    const created = (await platform.rooms()).find((room) => room.roomName === name)!;
    await reservation.goto(created.roomid, daysFromNow(50), daysFromNow(51));
    await expect(reservation.roomTitle).toHaveText('Family Room');
    await expect(reservation.priceLine('nights')).toHaveText('£275');
  } finally {
    await platform.deleteRoomByName(name);
  }
});
