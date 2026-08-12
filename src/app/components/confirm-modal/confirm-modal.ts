import { Component, ChangeDetectionStrategy, input, output, TemplateRef } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule, NgTemplateOutlet, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isOpen()) {
      <div
        class="fixed inset-0 bg-neutral-950/75 backdrop-blur-md z-[100] flex items-center justify-center p-4 transition-all duration-200 animate-fade-in"
        (click)="onBackdropClick($event)"
        (keydown.escape)="onCancel()"
        tabindex="0"
        role="dialog"
        aria-modal="true"
      >
        <div
          class="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative overflow-hidden text-neutral-900 dark:text-neutral-100"
          (click)="$event.stopPropagation()"
          (keydown)="$event.stopPropagation()"
          tabindex="-1"
        >
          <!-- Top Accent Line -->
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r" [class]="danger() ? 'from-rose-500 via-rose-600 to-amber-500' : 'from-emerald-500 via-teal-500 to-blue-500'"></div>

          <!-- HEADER -->
          <div class="flex items-start justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3.5">
            <div class="flex items-center gap-3 w-full pr-2">
              @if (headerTemplate()) {
                <ng-container *ngTemplateOutlet="headerTemplate()!"></ng-container>
              } @else if (title()) {
                <div class="p-2.5 rounded-xl shrink-0" [class]="danger() ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'">
                  <mat-icon class="!w-6 !h-6 !text-2xl">{{ danger() ? 'delete_forever' : 'help_outline' }}</mat-icon>
                </div>
                <div>
                  <h3 class="font-extrabold text-base tracking-tight text-neutral-900 dark:text-white">
                    {{ title() }}
                  </h3>
                  @if (subtitle()) {
                    <p class="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                      {{ subtitle() }}
                    </p>
                  }
                </div>
              } @else {
                <ng-content select="[header]"></ng-content>
              }
            </div>

            <button
              type="button"
              (click)="onCancel()"
              class="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
              title="Close modal"
            >
              <mat-icon class="!w-5 !h-5 !text-xl">close</mat-icon>
            </button>
          </div>

          <!-- BODY -->
          <div class="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
            @if (bodyTemplate()) {
              <ng-container *ngTemplateOutlet="bodyTemplate()!"></ng-container>
            } @else if (message()) {
              <div class="p-3.5 rounded-xl bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2.5">
                <p class="text-xs text-neutral-800 dark:text-neutral-200 font-medium leading-relaxed">
                  {{ message() }}
                </p>
                <div class="flex items-center gap-2 text-[10px] font-mono text-amber-600 dark:text-amber-400 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
                  <mat-icon class="!w-3.5 !h-3.5 !text-sm">warning</mat-icon>
                  <span>Real-time synchronization with Firebase Firestore enabled.</span>
                </div>
              </div>
            } @else {
              <ng-content select="[body]"></ng-content>
            }
          </div>

          <!-- FOOTER -->
          <div class="flex items-center justify-end gap-2.5 pt-3.5 border-t border-neutral-200 dark:border-neutral-800">
            @if (footerTemplate()) {
              <ng-container *ngTemplateOutlet="footerTemplate()!"></ng-container>
            } @else if (confirmText() || cancelText()) {
              <button
                type="button"
                (click)="onCancel()"
                class="px-4.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-bold text-xs transition-all cursor-pointer"
              >
                {{ cancelText() || 'Cancel' }}
              </button>
              <button
                type="button"
                (click)="onConfirm()"
                class="px-5 py-2 rounded-xl text-white font-bold text-xs transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                [class]="danger() ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20' : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'"
              >
                <mat-icon class="!w-4 !h-4 !text-base">{{ danger() ? 'delete' : 'check_circle' }}</mat-icon>
                {{ confirmText() || 'Confirm' }}
              </button>
            } @else {
              <ng-content select="[footer]"></ng-content>
            }
          </div>

        </div>
      </div>
    }
  `
})
export class ConfirmModalComponent {
  public isOpen = input<boolean>(false);
  public title = input<string>('');
  public subtitle = input<string>('');
  public message = input<string>('');
  public confirmText = input<string>('');
  public cancelText = input<string>('');
  public danger = input<boolean>(true);

  // Optional TemplateRef inputs
  public headerTemplate = input<TemplateRef<unknown> | null>(null);
  public bodyTemplate = input<TemplateRef<unknown> | null>(null);
  public footerTemplate = input<TemplateRef<unknown> | null>(null);

  public confirmed = output<void>();
  public cancelled = output<void>();

  public onConfirm(): void {
    this.confirmed.emit();
  }

  public onCancel(): void {
    this.cancelled.emit();
  }

  public onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }
}
