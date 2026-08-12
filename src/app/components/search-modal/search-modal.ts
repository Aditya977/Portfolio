import { ChangeDetectionStrategy, Component, inject, signal, HostListener, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { SearchService } from '../../services/search.service';
import { StudyNotesService, Article } from '../../services/study-notes.service';

@Component({
  selector: 'app-search-modal',
  imports: [MatIconModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (searchService.isOpen()) {
      <div role="dialog" aria-modal="true" tabindex="-1" class="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-sm animate-fade-in" (click)="closeOnBackdrop($event)" (keydown.escape)="searchService.close()">
        
        <div class="w-full max-w-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
          
          <!-- Search Input Bar -->
          <div class="p-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-3">
            <mat-icon class="text-neutral-400 !w-6 !h-6 !text-2xl">search</mat-icon>
            <input
              #searchInput
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearchChange($event)"
              placeholder="Search study notes, system design, DSA, tags..."
              class="w-full bg-transparent text-base text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none font-medium"
            />
            <button (click)="searchService.close()" class="p-1 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer">
              <mat-icon class="!w-5 !h-5 !text-xl">close</mat-icon>
            </button>
          </div>

          <!-- Filter Category Pills -->
          <div class="px-4 py-2 border-b border-neutral-100 dark:border-neutral-800/60 bg-neutral-50/50 dark:bg-neutral-950/50 flex items-center gap-2 overflow-x-auto text-xs">
            <button
              (click)="selectedFilter.set('all')"
              [class]="selectedFilter() === 'all' ? 'bg-emerald-500 text-white font-medium' : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'"
              class="px-2.5 py-1 rounded-full cursor-pointer transition-all"
            >
              All Results
            </button>
            <button
              (click)="selectedFilter.set('Beginner')"
              [class]="selectedFilter() === 'Beginner' ? 'bg-emerald-500 text-white font-medium' : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'"
              class="px-2.5 py-1 rounded-full cursor-pointer transition-all"
            >
              Beginner
            </button>
            <button
              (click)="selectedFilter.set('Intermediate')"
              [class]="selectedFilter() === 'Intermediate' ? 'bg-amber-500 text-white font-medium' : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'"
              class="px-2.5 py-1 rounded-full cursor-pointer transition-all"
            >
              Intermediate
            </button>
            <button
              (click)="selectedFilter.set('Advanced')"
              [class]="selectedFilter() === 'Advanced' ? 'bg-rose-500 text-white font-medium' : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'"
              class="px-2.5 py-1 rounded-full cursor-pointer transition-all"
            >
              Advanced
            </button>
          </div>

          <!-- Results Scroll List -->
          <div class="p-3 overflow-y-auto space-y-2 flex-1">
            @if (filteredArticles().length > 0) {
              @for (art of filteredArticles(); track art.id) {
                <div
                  role="button"
                  tabindex="0"
                  (click)="navigateToArticle(art)"
                  (keydown.enter)="navigateToArticle(art)"
                  class="p-3.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800/80 transition-all cursor-pointer border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700/60 flex items-start gap-3 group"
                >
                  <div class="mt-0.5 p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                    <mat-icon class="!w-5 !h-5 !text-xl">article</mat-icon>
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">#0{{ art.sequenceNumber }}</span>
                      <h4 class="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {{ art.title }}
                      </h4>
                      <span [class]="getDifficultyBadgeClass(art.difficulty)" class="text-[10px] px-2 py-0.5 rounded-full font-medium ml-auto">
                        {{ art.difficulty }}
                      </span>
                    </div>
                    <p class="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-1 mt-1">
                      {{ art.description }}
                    </p>
                    <div class="flex items-center gap-2 mt-2 text-[11px] text-neutral-400">
                      <span>{{ art.readingTimeMinutes }} min read</span>
                      <span>•</span>
                      <span>{{ art.tags.join(', ') }}</span>
                    </div>
                  </div>
                </div>
              }
            } @else {
              <div class="p-12 text-center text-neutral-400">
                <mat-icon class="!w-12 !h-12 !text-5xl text-neutral-300 dark:text-neutral-700 mb-2">find_in_page</mat-icon>
                <p class="text-sm font-medium">No matching study notes found</p>
                <p class="text-xs text-neutral-500 mt-1">Try searching for "System Design", "Scalability", "Redis", or "CAP Theorem"</p>
              </div>
            }
          </div>

          <!-- Modal Footer Hint -->
          <div class="p-3 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-xs text-neutral-400 flex items-center justify-between">
            <span>Press <kbd class="px-1.5 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 border">ESC</kbd> to close</span>
            <span>{{ filteredArticles().length }} results available</span>
          </div>

        </div>

      </div>
    }
  `
})
export class SearchModalComponent {
  public searchService = inject(SearchService);
  private studyService = inject(StudyNotesService);
  private router = inject(Router);

  @ViewChild('searchInput') searchInputRef?: ElementRef<HTMLInputElement>;

  public searchQuery = '';
  public selectedFilter = signal<string>('all');
  public searchResults = signal<Article[]>([]);

  constructor() {
    this.searchResults.set(this.studyService.articles());
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
      event.preventDefault();
      this.searchService.toggle();
    }
    if (event.key === 'Escape' && this.searchService.isOpen()) {
      this.searchService.close();
    }
  }

  public closeOnBackdrop(e: MouseEvent): void {
    if ((e.target as HTMLElement).classList.contains('animate-fade-in')) {
      this.searchService.close();
    }
  }

  public onSearchChange(query: string): void {
    const q = (query || '').toLowerCase().trim();
    if (!q) {
      this.searchResults.set(this.studyService.articles());
      return;
    }

    const filtered = this.studyService.articles().filter(a =>
      a.title.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.content.toLowerCase().includes(q) ||
      a.tags.some(t => t.toLowerCase().includes(q))
    );

    this.searchResults.set(filtered);
  }

  public filteredArticles(): Article[] {
    const filter = this.selectedFilter();
    let list = this.searchResults();
    if (filter !== 'all') {
      list = list.filter(a => a.difficulty === filter);
    }
    return list;
  }

  public navigateToArticle(art: Article): void {
    this.searchService.close();
    this.router.navigate(['/study', 'system-design', 'article', art.slug]);
  }

  public getDifficultyBadgeClass(difficulty: string): string {
    switch (difficulty) {
      case 'Beginner': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
      case 'Intermediate': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20';
      case 'Advanced': return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20';
      default: return 'bg-neutral-100 text-neutral-600';
    }
  }
}
