import type { Locator, Page } from '@playwright/test';

export interface ContactMessage {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export class HomePage {
  readonly roomCards: Locator;
  readonly checkinInput: Locator;
  readonly contactSection: Locator;
  readonly contactErrors: Locator;

  constructor(private readonly page: Page) {
    this.roomCards = page.locator('.room-card');
    // The date boxes have no label (BUG-WEB-08), so position is the only stable handle.
    this.checkinInput = page.locator('#booking .dateWrapper input').first();
    this.contactSection = page.locator('#contact');
    this.contactErrors = this.contactSection.locator('.alert-danger p');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await this.roomCards.first().waitFor();
  }

  /** The "Book now" link of one room. Its address contains the room ID. */
  bookLinkFor(roomid: number): Locator {
    return this.page.locator(`a[href^="/reservation/${roomid}?"]`);
  }

  /** Runs the availability search and returns the address that was called. */
  async searchAvailability(): Promise<URL> {
    const [request] = await Promise.all([
      this.page.waitForRequest((candidate) => candidate.url().includes('/ui-api/room?')),
      this.page.getByRole('button', { name: 'Check Availability' }).click(),
    ]);
    return new URL(request.url());
  }

  async sendMessage(details: ContactMessage): Promise<void> {
    await this.page.getByTestId('ContactName').fill(details.name);
    await this.page.getByTestId('ContactEmail').fill(details.email);
    await this.page.getByTestId('ContactPhone').fill(details.phone);
    await this.page.getByTestId('ContactSubject').fill(details.subject);
    await this.page.getByTestId('ContactDescription').fill(details.message);
    await this.contactSection.getByRole('button', { name: 'Submit' }).click();
  }
}
