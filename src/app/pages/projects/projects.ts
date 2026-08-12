import { ChangeDetectionStrategy, Component, inject, signal, computed, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { StudyNotesService } from '../../services/study-notes.service';

@Component({
  selector: 'app-projects',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-neutral-200 dark:border-white/10 pb-8">
        <div class="space-y-2">
          <span class="text-[10px] font-mono font-bold tracking-widest uppercase text-emerald-600 dark:text-emerald-400">SOFTWARE PORTFOLIO // CODE</span>
          <h1 class="text-4xl sm:text-5xl font-black text-neutral-900 dark:text-white tracking-tighter uppercase">
            FEATURED ENGINEERING PROJECTS
          </h1>
          <p class="text-xs sm:text-sm text-neutral-600 dark:text-white/60 max-w-2xl leading-relaxed italic">
            Production-ready full-stack applications, microservice infrastructure, and distributed data systems.
          </p>
        </div>

        <!-- Filter Categories -->
        <div class="flex items-center gap-2 overflow-x-auto text-xs font-mono font-bold uppercase">
          <button
            (click)="selectedCategory.set('All')"
            [class]="selectedCategory() === 'All' ? 'bg-black dark:bg-white text-white dark:text-black font-extrabold' : 'bg-neutral-100 dark:bg-white/10 text-neutral-600 dark:text-white hover:bg-neutral-200'"
            class="px-3 py-2 rounded cursor-pointer transition-all uppercase"
          >
            ALL
          </button>
          <button
            (click)="selectedCategory.set('Full Stack')"
            [class]="selectedCategory() === 'Full Stack' ? 'bg-black dark:bg-white text-white dark:text-black font-extrabold' : 'bg-neutral-100 dark:bg-white/10 text-neutral-600 dark:text-white hover:bg-neutral-200'"
            class="px-3 py-2 rounded cursor-pointer transition-all uppercase"
          >
            FULL STACK
          </button>
          <button
            (click)="selectedCategory.set('Infrastructure')"
            [class]="selectedCategory() === 'Infrastructure' ? 'bg-black dark:bg-white text-white dark:text-black font-extrabold' : 'bg-neutral-100 dark:bg-white/10 text-neutral-600 dark:text-white hover:bg-neutral-200'"
            class="px-3 py-2 rounded cursor-pointer transition-all uppercase"
          >
            INFRASTRUCTURE
          </button>
        </div>
      </div>

      <!-- Projects Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        @for (proj of filteredProjects(); track proj.id) {
          <div class="group rounded-2xl bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            
            <!-- Project Image -->
            <div class="relative h-56 overflow-hidden bg-neutral-100 dark:bg-neutral-900 border-b border-neutral-200 dark:border-white/10">
              <img
                [src]="proj.image"
                [alt]="proj.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                referrerpolicy="no-referrer"
              />
              <div class="absolute top-3 left-3 px-2.5 py-1 rounded bg-black text-white text-[10px] font-mono font-bold tracking-wider uppercase border border-white/20">
                {{ proj.category }}
              </div>
            </div>

            <!-- Content -->
            <div class="p-6 space-y-4 flex-1 flex flex-col justify-between">
              
              <div class="space-y-2">
                <h3 class="text-xl font-black uppercase text-neutral-900 dark:text-white tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {{ proj.title }}
                </h3>
                <p class="text-xs sm:text-sm text-neutral-600 dark:text-white/70 leading-relaxed">
                  {{ proj.description }}
                </p>

                @if (proj.architectureDetails) {
                  <div class="p-3 rounded-xl bg-neutral-50 dark:bg-black border border-neutral-200 dark:border-white/10 text-xs text-neutral-600 dark:text-white/60 font-mono">
                    <strong class="text-emerald-600 dark:text-emerald-400">ARCHITECTURE INSIGHT:</strong> {{ proj.architectureDetails }}
                  </div>
                }
              </div>

              <!-- Tech Badges & Action Buttons -->
              <div class="space-y-4 pt-2">
                <div class="flex flex-wrap gap-1.5">
                  @for (tech of proj.technologies; track tech) {
                    <span class="px-2 py-0.5 rounded bg-neutral-100 dark:bg-white/10 text-neutral-800 dark:text-white text-[10px] font-mono font-bold uppercase">
                      {{ tech }}
                    </span>
                  }
                </div>

                @if (proj.githubUrl) {
                  <div class="pt-2 border-t border-neutral-100 dark:border-white/10 font-mono">
                    <a
                      [href]="proj.githubUrl"
                      target="_blank"
                      class="w-full py-2.5 rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-900 dark:text-white text-xs font-bold uppercase tracking-wider text-center transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <mat-icon class="!w-4 !h-4 !text-base text-emerald-500">code</mat-icon> GitHub Repository
                    </a>
                  </div>
                }
              </div>

            </div>

          </div>
        }
      </div>

    </div>
  `
})
export class ProjectsComponent implements OnInit {
  private studyService = inject(StudyNotesService);

  public selectedCategory = signal<string>('All');
  public projects = computed(() => this.studyService.portfolioData()?.projects || []);

  public filteredProjects = computed(() => {
    const cat = this.selectedCategory();
    const projs = this.projects();
    if (cat === 'All') return projs;
    return projs.filter(p => p.category === cat);
  });

  ngOnInit(): void {
    this.studyService.getPortfolio().subscribe();
  }
}
