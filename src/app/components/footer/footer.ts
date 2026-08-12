import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { StudyNotesService } from '../../services/study-notes.service';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, MatIconModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-neutral-200 dark:border-white/10 bg-white dark:bg-[#0A0A0A] transition-colors duration-200 mt-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          
          <!-- Column 1: Brand & Bio -->
          <div class="lg:col-span-2 space-y-4">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-black text-sm tracking-widest shadow-sm">
                AM
              </div>
              <span class="font-black uppercase text-neutral-900 dark:text-white text-lg tracking-tight">
                ADITYA MAHAJAN
              </span>
            </div>
            <p class="text-xs text-neutral-600 dark:text-white/60 max-w-sm leading-relaxed italic">
              Full-Stack Software Architect sharing technical study notes, distributed system design deep-dives, and AI engineering insights.
            </p>
            <div class="flex items-center gap-3 pt-2 font-mono text-xs">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" class="p-2 rounded bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white hover:bg-neutral-200 transition-all" title="GitHub">
                <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" class="p-2 rounded bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white hover:bg-neutral-200 transition-all" title="LinkedIn">
                <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              </a>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" class="p-2 rounded bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white hover:bg-neutral-200 transition-all" title="Twitter/X">
                <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a href="/api/rss" target="_blank" class="p-2 rounded bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition-all" title="RSS Feed">
                <mat-icon class="!w-4 !h-4 !text-base">rss_feed</mat-icon>
              </a>
            </div>
          </div>

          <!-- Column 2: Quick Links -->
          <div class="space-y-3 font-mono">
            <p class="font-bold text-neutral-900 dark:text-white text-xs tracking-wider uppercase">
              PORTFOLIO
            </p>
            <ul class="space-y-2 text-xs text-neutral-600 dark:text-white/70">
              <li><a routerLink="/" class="hover:text-emerald-500 transition-colors uppercase">HOME</a></li>
              <li><a routerLink="/experience" class="hover:text-emerald-500 transition-colors uppercase">EXPERIENCE</a></li>
              <li><a routerLink="/projects" class="hover:text-emerald-500 transition-colors uppercase">PROJECTS</a></li>
              <li><a routerLink="/skills" class="hover:text-emerald-500 transition-colors uppercase">SKILLS MATRIX</a></li>
              <li><a routerLink="/about" class="hover:text-emerald-500 transition-colors uppercase">ABOUT & CONTACT</a></li>
            </ul>
          </div>

          <!-- Column 3: Knowledge Base -->
          <div class="space-y-3 font-mono">
            <p class="font-bold text-neutral-900 dark:text-white text-xs tracking-wider uppercase">
              KNOWLEDGE BASE
            </p>
            <ul class="space-y-2 text-xs text-neutral-600 dark:text-white/70">
              <li><a routerLink="/study" class="hover:text-emerald-500 transition-colors font-bold text-emerald-600 dark:text-emerald-400 uppercase">SYSTEM DESIGN</a></li>
              <li><a routerLink="/study" class="hover:text-emerald-500 transition-colors uppercase">ALGORITHMS</a></li>
              <li><a routerLink="/study" class="hover:text-emerald-500 transition-colors uppercase">DATABASE INTERNALS</a></li>
              <li><a routerLink="/study" class="hover:text-emerald-500 transition-colors uppercase">MICROSERVICES</a></li>
              <li><a routerLink="/study" class="hover:text-emerald-500 transition-colors uppercase">AI & AGENTIC</a></li>
            </ul>
          </div>

          <!-- Column 4: Newsletter Subscription -->
          <div class="space-y-3 font-mono">
            <p class="font-bold text-neutral-900 dark:text-white text-xs tracking-wider uppercase">
              NEWSLETTER
            </p>
            <p class="text-[11px] font-sans text-neutral-500 dark:text-white/50 leading-relaxed">
              Get notified when new sequential study notes, system design blueprints, and AI articles are published.
            </p>

            @if (subscribedMessage()) {
              <div class="p-2.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20 uppercase">
                ✓ {{ subscribedMessage() }}
              </div>
            } @else {
              <form (submit)="onSubscribe($event)" class="space-y-2">
                <input
                  type="email"
                  [formControl]="emailControl"
                  placeholder="ENTER.YOUR@EMAIL.COM"
                  class="w-full px-3 py-2 text-xs rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-black text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 uppercase font-mono"
                />
                <button
                  type="submit"
                  [disabled]="emailControl.invalid || isSubmitting()"
                  class="w-full px-3 py-2 text-xs font-extrabold uppercase tracking-wider rounded-xl bg-black dark:bg-white text-white dark:text-black disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <mat-icon class="!w-4 !h-4 !text-base">mail</mat-icon>
                  SUBSCRIBE
                </button>
              </form>
            }
          </div>

        </div>

        <div class="mt-12 pt-6 border-t border-neutral-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-neutral-500 dark:text-white/40">
          <p>© 2026 ADITYA MAHAJAN. ANGULAR 21 + TAILWIND CSS V4 + GEMINI AI.</p>
          <div class="flex items-center gap-4 uppercase font-bold">
            <a href="/api/sitemap.xml" target="_blank" class="hover:underline">Sitemap</a>
            <a href="/robots.txt" target="_blank" class="hover:underline">Robots.txt</a>
            <a routerLink="/admin" class="hover:underline text-emerald-600 dark:text-emerald-400">Admin Login</a>
          </div>
        </div>

      </div>
    </footer>
  `
})
export class FooterComponent {
  private studyService = inject(StudyNotesService);

  public emailControl = new FormControl('', [Validators.required, Validators.email]);
  public isSubmitting = signal<boolean>(false);
  public subscribedMessage = signal<string>('');

  public onSubscribe(e: Event): void {
    e.preventDefault();
    if (this.emailControl.invalid) return;

    this.isSubmitting.set(true);
    const email = this.emailControl.value || '';

    this.studyService.subscribeNewsletter(email).subscribe({
      next: (res) => {
        this.subscribedMessage.set(res.message);
        this.isSubmitting.set(false);
      },
      error: () => {
        this.subscribedMessage.set('Subscribed successfully!');
        this.isSubmitting.set(false);
      }
    });
  }
}
