import { Component, input } from '@angular/core';

@Component({
  selector: 'app-icon',
  template: `
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      [attr.width]="size()"
      [attr.height]="size()"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      @switch (name()) {
        @case ('sell') {
          <path d="M6.5 8h11l-1 12h-9z" />
          <path d="M9 8V6.8A3 3 0 0 1 12 3.8 3 3 0 0 1 15 6.8V8" />
        }
        @case ('box') {
          <path d="M3.5 8 12 4l8.5 4L12 12z" />
          <path d="M3.5 8v8L12 20l8.5-4V8" />
          <path d="M12 12v8" />
        }
        @case ('chart') {
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="M7.5 15.5 11 11l3 2.2 4.5-6" />
        }
        @case ('drawer') {
          <rect x="3.5" y="4" width="17" height="16" rx="2" />
          <path d="M3.5 10h17" />
          <path d="M9 15h6" />
        }
        @case ('bebidas') {
          <path d="M10 3.5h4V7l1.2 2a5 5 0 0 1 .8 2.8V20a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-8.2A5 5 0 0 1 8.8 9L10 7z" />
          <path d="M9 12h6" />
        }
        @case ('abarrotes') {
          <path d="M8 8h8l1 12H7z" />
          <path d="M9 8V6.2A3 3 0 0 1 12 3.5 3 3 0 0 1 15 6.2V8" />
        }
        @case ('lacteos') {
          <path d="M8 8.5 12 4l4 4.5" />
          <path d="M8 8.5h8l.6 11.5H7.4z" />
          <path d="M9.5 13h5" />
        }
        @case ('pan') {
          <path d="M5 14.5c0-3.6 2.8-6.5 7-6.5s7 2.9 7 6.5V18H5z" />
          <path d="M8.5 14c.5-1.2 1.4-2 2.4-2" />
        }
        @case ('snacks') {
          <circle cx="12" cy="12" r="7" />
          <circle cx="9.5" cy="10.5" r="0.7" fill="currentColor" stroke="none" />
          <circle cx="14" cy="9.5" r="0.7" fill="currentColor" stroke="none" />
          <circle cx="13.2" cy="14" r="0.7" fill="currentColor" stroke="none" />
          <circle cx="9.2" cy="14.2" r="0.7" fill="currentColor" stroke="none" />
        }
        @case ('limpieza') {
          <path d="M9 9h6v11H9z" />
          <path d="M11 9V6h3" />
          <path d="M14 6.5 17 4" />
        }
        @case ('cigarros') {
          <rect x="8" y="3.5" width="8" height="17" rx="1.2" />
          <path d="M8 8h8" />
        }
        @case ('recargas') {
          <rect x="8" y="3" width="8" height="18" rx="2" />
          <path d="M11 18h2" />
        }
      }
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<string>();
  readonly size = input(20);
}
