import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink, RouterOutlet, ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { StudyNotesService, Subcategory, Article } from '../../services/study-notes.service';

@Component({
  selector: 'app-study-notes',
  imports: [RouterLink, RouterOutlet, MatIconModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      <!-- Top Overview Bar & Reading Progress Banner -->
      <div class="p-6 rounded-2xl bg-black dark:bg-[#0F0F0F] text-white border border-neutral-200 dark:border-white/10 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        
        <div class="space-y-2">
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-wider">
              Knowledge Base
            </span>
            <span class="text-xs font-mono text-neutral-400">// ARTICLES & ARCHITECTURE</span>
          </div>
          <h1 class="text-3xl sm:text-4xl font-black uppercase tracking-tighter">
            SYSTEM DESIGN & ARCHITECTURE ARTICLES
          </h1>
          <p class="text-xs sm:text-sm text-neutral-300 max-w-xl leading-relaxed italic">
            Structured technical content — from fundamental client-server basics to high-throughput rate limiters, database internals, and distributed Saga transactions.
          </p>
        </div>

        <!-- Progress Widget Box -->
        <div class="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3 min-w-[280px]">
          <div class="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
            <span class="text-neutral-300">CURRICULUM PROGRESS</span>
            <span class="text-emerald-400 font-mono">{{ studyService.progress()?.percentage || 0 }}%</span>
          </div>

          <!-- Progress Bar -->
          <div class="w-full h-2 rounded-full bg-neutral-800 overflow-hidden">
            <div
              class="h-full rounded-full bg-emerald-500 transition-all duration-500"
              [style.width.%]="studyService.progress()?.percentage || 0"
            ></div>
          </div>

          <div class="flex items-center justify-between text-[10px] text-neutral-400 font-mono">
            <span>{{ studyService.progress()?.completedCount || 0 }} COMPLETED</span>
            <span>{{ studyService.progress()?.remainingCount || 10 }} REMAINING</span>
          </div>

          <!-- Resume Learning Button -->
          <button
            (click)="resumeLearning()"
            class="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <mat-icon class="!w-4 !h-4 !text-base">play_arrow</mat-icon>
            Resume Curriculum
          </button>
        </div>

      </div>

      <!-- Main Hub Grid Layout (Sidebar + Article View Outlet) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        <!-- SIDEBAR NAVIGATION TREE (Col 4) -->
        <aside class="lg:col-span-4 space-y-4 bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 rounded-2xl p-4 shadow-sm sticky top-20">
          
          <!-- Sidebar Search Input -->
          <div class="relative">
            <mat-icon class="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 !w-4 !h-4 !text-base">search</mat-icon>
            <input
              type="text"
              [(ngModel)]="sidebarFilter"
              placeholder="FILTER TOPICS..."
              class="w-full pl-8 pr-3 py-2 text-xs font-mono uppercase rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-black text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <!-- Category Tree Accordion -->
          <div class="space-y-4 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
            @for (cat of studyService.categories(); track cat.id) {
              <div class="space-y-2">
                
                <!-- Category Title Header -->
                <div class="flex items-center justify-between px-2 py-1.5 text-xs font-black text-neutral-900 dark:text-white uppercase tracking-wider border-b border-neutral-200 dark:border-white/10">
                  <span class="flex items-center gap-2">
                    <mat-icon class="text-emerald-500 !w-4 !h-4 !text-base">{{ cat.icon }}</mat-icon>
                    {{ cat.name }}
                  </span>
                  <span class="text-[10px] text-neutral-400 font-mono">~3 HRS</span>
                </div>

                <!-- Subcategories & Articles Tree -->
                <div class="pl-1 space-y-3">
                  @for (sub of getSubcategoriesForCategory(cat.id); track sub.id) {
                    <div class="space-y-1">
                      
                      <!-- Subcategory Header -->
                      <div class="px-2 py-1 text-[10px] font-bold text-neutral-400 dark:text-white/40 uppercase tracking-widest flex items-center justify-between">
                        <span>▼ {{ sub.name }}</span>
                        <span class="font-mono">({{ getArticlesForSubcategory(sub.id).length }})</span>
                      </div>

                      <!-- Article List Items -->
                      <div class="space-y-0.5 pl-1">
                        @for (art of getArticlesForSubcategory(sub.id); track art.id) {
                          <a
                            [routerLink]="['/study', 'system-design', 'article', art.slug]"
                            routerLinkActive="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-extrabold border-l-2 border-emerald-500"
                            class="group flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold text-neutral-700 dark:text-white/80 hover:bg-neutral-100 dark:hover:bg-white/5 transition-all"
                          >
                            <div class="flex items-center gap-2 truncate pr-2">
                              
                              <!-- Completion Checkmark -->
                              @if (isCompleted(art.id)) {
                                <span class="w-4 h-4 rounded bg-emerald-500/20 text-emerald-500 flex items-center justify-center text-[10px] font-bold shrink-0">
                                  ✓
                                </span>
                              } @else {
                                <span class="w-4 h-4 rounded border border-neutral-300 dark:border-white/20 text-neutral-400 text-[10px] font-mono flex items-center justify-center shrink-0">
                                  {{ art.sequenceNumber }}
                                </span>
                              }

                              <span class="truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors uppercase">
                                {{ cleanTitle(art.title) }}
                              </span>
                            </div>

                            <span class="text-[10px] text-neutral-400 font-mono shrink-0">
                              {{ art.readingTimeMinutes }}M
                            </span>
                          </a>
                        }
                      </div>

                    </div>
                  }
                </div>

              </div>
            }
          </div>

        </aside>

        <!-- MAIN ARTICLE CONTENT OUTLET (Col 8) -->
        <main class="lg:col-span-8 min-h-[600px] bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 shadow-sm">
          <router-outlet></router-outlet>
        </main>

      </div>

    </div>
  `
})
export class StudyNotesComponent implements OnInit {
  public studyService = inject(StudyNotesService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  public sidebarFilter = '';

  ngOnInit(): void {
    // If user accesses /study directly without article slug, redirect to first article automatically
    const currentChild = this.route.snapshot.firstChild;
    if (!currentChild) {
      this.studyService.getArticles({ categoryId: 'cat-sys-design', status: 'published' }).subscribe(arts => {
        if (arts.length > 0) {
          this.router.navigate(['/study', 'system-design', 'article', arts[0].slug], { replaceUrl: true });
        }
      });
    }
  }

  public getSubcategoriesForCategory(catId: string): Subcategory[] {
    return this.studyService.subcategories().filter(s => s.categoryId === catId);
  }

  public getArticlesForSubcategory(subId: string): Article[] {
    let list = this.studyService.articles().filter(a => a.subcategoryId === subId && a.isPublished);
    if (this.sidebarFilter.trim()) {
      const q = this.sidebarFilter.toLowerCase();
      list = list.filter(a => a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q));
    }
    return list.sort((a, b) => a.sequenceNumber - b.sequenceNumber);
  }

  public cleanTitle(title: string): string {
    return title ? title.replace(/^0?\d+\.\s*/, '') : '';
  }

  public isCompleted(articleId: string): boolean {
    const prog = this.studyService.progress();
    return prog ? prog.completedArticleIds.includes(articleId) : false;
  }

  public resumeLearning(): void {
    const prog = this.studyService.progress();
    let targetArticle: Article | undefined;

    if (prog?.lastReadArticleId) {
      targetArticle = this.studyService.articles().find(a => a.id === prog.lastReadArticleId);
    }

    if (!targetArticle) {
      // Find first uncompleted article
      const completed = prog?.completedArticleIds || [];
      targetArticle = this.studyService.articles().find(a => !completed.includes(a.id) && a.isPublished);
    }

    if (!targetArticle && this.studyService.articles().length > 0) {
      targetArticle = this.studyService.articles()[0];
    }

    if (targetArticle) {
      this.router.navigate(['/study', 'system-design', 'article', targetArticle.slug]);
    }
  }
}
