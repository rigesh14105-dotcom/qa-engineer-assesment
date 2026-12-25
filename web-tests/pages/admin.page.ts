import type { Locator, Page } from '@playwright/test';

export interface NewRoom {
  name: string;
  type: 'Single' | 'Twin' | 'Double' | 'Family' | 'Suite';
  price: number;
  features: string[];
}

export class AdminPage {
  readonly loginHeading: Locator;
  readonly loginError: Locator;
  readonly roomsLink: Locator;
  readonly logoutButton: Locator;
  readonly menuToggle: Locator;
  readonly frontPageLink: Locator;
  readonly openMessage: Locator;

  constructor(private readonly page: Page) {
    this.loginHeading = page.getByRole('heading', { name: 'Login' });
    this.loginError = page.getByText('Invalid credentials');
    this.roomsLink = page.getByRole('link', { name: 'Rooms', exact: true });
    this.logoutButton = page.getByRole('button', { name: 'Logout' });
    this.menuToggle = page.getByRole('button', { name: 'Toggle navigation' });
    this.frontPageLink = page.getByRole('link', { name: 'Front Page' });
    this.openMessage = page.getByTestId('message');
  }

  async goto(): Promise<void> {
    await this.page.goto('/admin');
    await this.loginHeading.waitFor();
  }

  async login(username: string, password: string): Promise<void> {
    await this.page.getByLabel('Username').fill(username);
    await this.page.getByLabel('Password').fill(password);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }

  async openRooms(): Promise<void> {
    await this.roomsLink.click();
    await this.page.getByTestId('roomName').waitFor();
  }

  async openRoom(roomid: number): Promise<void> {
    await this.page.goto(`/admin/room/${roomid}`);
  }

  async openMessages(): Promise<void> {
    await this.page.getByRole('link', { name: /^Messages/ }).click();
    await this.page.waitForURL('**/admin/message');
  }

  roomRow(name: string): Locator {
    return this.page.getByTestId('roomlisting').filter({ hasText: name });
  }

  bookingRow(lastname: string): Locator {
    return this.page.locator('.detail').filter({ hasText: lastname });
  }

  messageRow(name: string): Locator {
    return this.page.locator('.messages .detail').filter({ hasText: name });
  }

  async createRoom(room: NewRoom): Promise<void> {
    await this.page.getByTestId('roomName').fill(room.name);
    await this.page.locator('#type').selectOption(room.type);
    await this.page.locator('#accessible').selectOption('true');
    await this.page.locator('#roomPrice').fill(String(room.price));
    for (const feature of room.features) {
      await this.page.getByRole('checkbox', { name: feature, exact: true }).check();
    }
    await this.page.getByRole('button', { name: 'Create' }).click();
  }
}
