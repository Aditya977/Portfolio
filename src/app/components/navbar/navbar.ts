import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ThemeService } from '../../services/theme.service';
import { SearchService } from '../../services/search.service';
import { StudyNotesService } from '../../services/study-notes.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="sticky top-0 z-40 w-full border-b border-neutral-200 dark:border-white/10 bg-white/90 dark:bg-black/80 backdrop-blur-md transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        <!-- Logo / Brand -->
        <a routerLink="/" class="flex items-center gap-3 group focus:outline-none">
          <div class="w-8 h-8 bg-black dark:bg-white text-white dark:text-black rounded-md flex items-center justify-center font-black text-xs shadow-md group-hover:scale-105 transition-transform">
            AM
          </div>
          <div class="flex items-center gap-2">
            <span class="font-extrabold text-base tracking-tight uppercase text-neutral-900 dark:text-white">
              Aditya Mahajan
            </span>
          </div>
        </a>

        <!-- Desktop Navigation Links -->
        <nav class="hidden lg:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-white/60">
          <a routerLink="/" routerLinkActive="text-neutral-900 dark:text-white border-b-2 border-neutral-900 dark:border-white pb-1" [routerLinkActiveOptions]="{exact: true}" class="hover:text-neutral-900 dark:hover:text-white transition-colors">
            Home
          </a>
          <a routerLink="/experience" routerLinkActive="text-neutral-900 dark:text-white border-b-2 border-neutral-900 dark:border-white pb-1" class="hover:text-neutral-900 dark:hover:text-white transition-colors">
            Experience
          </a>
          <a routerLink="/projects" routerLinkActive="text-neutral-900 dark:text-white border-b-2 border-neutral-900 dark:border-white pb-1" class="hover:text-neutral-900 dark:hover:text-white transition-colors">
            Projects
          </a>
          <a routerLink="/skills" routerLinkActive="text-neutral-900 dark:text-white border-b-2 border-neutral-900 dark:border-white pb-1" class="hover:text-neutral-900 dark:hover:text-white transition-colors">
            Skills
          </a>
          <a routerLink="/study" routerLinkActive="text-emerald-600 dark:text-emerald-400 font-extrabold border-b-2 border-emerald-500 pb-1" class="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1">
            <mat-icon class="text-xs !w-4 !h-4 !text-base">auto_stories</mat-icon>
            Knowledge
          </a>
          <a routerLink="/about" routerLinkActive="text-neutral-900 dark:text-white border-b-2 border-neutral-900 dark:border-white pb-1" class="hover:text-neutral-900 dark:hover:text-white transition-colors">
            About
          </a>
        </nav>

        <!-- Right Controls -->
        <div class="flex items-center gap-3">

          <!-- Search Trigger Button -->
          <button (click)="searchService.open()" class="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-100 dark:bg-white/5 text-xs text-neutral-600 dark:text-white/60 hover:text-neutral-900 dark:hover:text-white transition-all cursor-pointer">
            <mat-icon class="!w-4 !h-4 !text-base">search</mat-icon>
            <span class="hidden sm:inline font-mono">⌘K</span>
          </button>

          <!-- Theme Toggle Button -->
          <button (click)="themeService.toggleTheme()" class="p-2 rounded-lg text-neutral-700 dark:text-white/80 hover:bg-neutral-100 dark:hover:bg-white/10 transition-all cursor-pointer border border-neutral-200 dark:border-white/10" [attr.aria-label]="'Toggle Theme'">
            @if (themeService.theme() === 'dark') {
              <mat-icon class="!w-5 !h-5 !text-lg text-amber-400">light_mode</mat-icon>
            } @else {
              <mat-icon class="!w-5 !h-5 !text-lg text-indigo-600">dark_mode</mat-icon>
            }
          </button>

          <!-- Admin Link -->
          <a routerLink="/admin" class="p-2 rounded-lg text-neutral-400 hover:text-emerald-500 transition-all" title="Admin Portal">
            <mat-icon class="!w-5 !h-5 !text-lg">admin_panel_settings</mat-icon>
          </a>

          <!-- Mobile Toggle -->
          <button (click)="toggleMobileMenu()" class="lg:hidden p-2 rounded-lg text-neutral-700 dark:text-white/80 hover:bg-neutral-100 dark:hover:bg-white/10">
            <mat-icon class="!w-5 !h-5 !text-lg">{{ mobileOpen() ? 'close' : 'menu' }}</mat-icon>
          </button>
        </div>
      </div>

      <!-- Mobile Dropdown -->
      @if (mobileOpen()) {
        <div class="lg:hidden border-b border-neutral-200 dark:border-white/10 bg-white dark:bg-[#0F0F0F] px-4 py-4 flex flex-col gap-2 text-xs font-bold uppercase tracking-wider">
          <a routerLink="/" (click)="closeMobileMenu()" class="p-2 rounded hover:bg-neutral-100 dark:hover:bg-white/5">Home</a>
          <a routerLink="/experience" (click)="closeMobileMenu()" class="p-2 rounded hover:bg-neutral-100 dark:hover:bg-white/5">Experience</a>
          <a routerLink="/projects" (click)="closeMobileMenu()" class="p-2 rounded hover:bg-neutral-100 dark:hover:bg-white/5">Projects</a>
          <a routerLink="/skills" (click)="closeMobileMenu()" class="p-2 rounded hover:bg-neutral-100 dark:hover:bg-white/5">Skills</a>
          <a routerLink="/study" (click)="closeMobileMenu()" class="p-2 rounded bg-emerald-500/10 text-emerald-400">Knowledge</a>
          <a routerLink="/about" (click)="closeMobileMenu()" class="p-2 rounded hover:bg-neutral-100 dark:hover:bg-white/5">About</a>
        </div>
      }
    </header>
  `
})
export class NavbarComponent {
  public themeService = inject(ThemeService);
  public searchService = inject(SearchService);
  public studyService = inject(StudyNotesService);

  public mobileOpen = signal<boolean>(false);

  public toggleMobileMenu(): void {
    this.mobileOpen.update(v => !v);
  }

  public closeMobileMenu(): void {
    this.mobileOpen.set(false);
  }
}
