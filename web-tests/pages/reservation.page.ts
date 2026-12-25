import type { Locator, Page } from '@playwright/test';
import type { Guest } from '../support/data';

export class ReservationPage {
  readonly roomTitle: Locator;
  readonly bookingCard: Locator;
  readonly errors: Locator;
  readonly errorItems: Locator;
  readonly confirmation: Locator;

  constructor(private readonly page: Page) {
    this.roomTitle = page.getByRole('heading', { level: 1 });
    this.bookingCard = page.locator('.booking-card');
    this.errors = this.bookingCard.locator('.alert-danger');
    this.errorItems = this.errors.getByRole('listitem');
    this.confirmation = this.bookingCard.getByRole('heading', { name: 'Booking Confirmed' });
  }

  async goto(roomid: number, checkin: string, checkout: string): Promise<void> {
    await this.page.goto(`/reservation/${roomid}?checkin=${checkin}&checkout=${checkout}`);
    await this.reserveButton.waitFor();
  }

  /** Step 1: accept the dates. The page then swaps the calendar for the guest form. */
  async openGuestForm(): Promise<void> {
    await this.reserveButton.click();
    await this.field('Firstname').waitFor();
  }

  /** Step 2: fill in the guest and submit. */
  async submitGuest(guest: Guest): Promise<void> {
    await this.field('Firstname').fill(guest.firstname);
    await this.field('Lastname').fill(guest.lastname);
    await this.field('Email').fill(guest.email);
    await this.field('Phone').fill(guest.phone);
    await this.reserveButton.click();
  }

  /**
   * Clicks the empty part of one day in the visible month (0 = top-left cell). The calendar listens for raw
   * mouse events on its background, so a normal click on the day number does nothing.
   */
  async clickCalendarDay(index: number): Promise<void> {
    const day = this.bookingCard.locator('.rbc-day-bg').nth(index);
    await day.scrollIntoViewIfNeeded();
    const box = (await day.boundingBox())!;
    await this.page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.8, { delay: 80 });
  }

  field(name: 'Firstname' | 'Lastname' | 'Email' | 'Phone'): Locator {
    return this.bookingCard.getByRole('textbox', { name });
  }

  /** The amount shown on one line of the price summary, for example priceLine('Total'). */
  priceLine(label: string | RegExp): Locator {
    return this.bookingCard.locator('.justify-content-between').filter({ hasText: label }).locator('span').last();
  }

  private get reserveButton(): Locator {
    return this.bookingCard.getByRole('button', { name: 'Reserve Now' });
  }
}
