import { ChangeDetectionStrategy, Component, inject, signal, computed, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { StudyNotesService } from '../../services/study-notes.service';

@Component({
  selector: 'app-skills',
  imports: [MatIconModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-neutral-200 dark:border-white/10 pb-8">
        <div class="space-y-2">
          <span class="text-[10px] font-mono font-bold tracking-widest uppercase text-emerald-600 dark:text-emerald-400">TECHNICAL COMPETENCIES // MATRIX</span>
          <h1 class="text-4xl sm:text-5xl font-black text-neutral-900 dark:text-white tracking-tighter uppercase">
            SKILLS & EXPERTISE MATRIX
          </h1>
          <p class="text-xs sm:text-sm text-neutral-600 dark:text-white/60 max-w-2xl leading-relaxed italic">
            Categorization of programming languages, backend frameworks, cloud databases, DevOps tooling, and AI integration technologies.
          </p>
        </div>

        <!-- Filter Input -->
        <div class="relative w-full md:w-72">
          <mat-icon class="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 !w-4 !h-4 !text-base">search</mat-icon>
          <input
            type="text"
            [ngModel]="searchQuery()"
            (ngModelChange)="searchQuery.set($event)"
            placeholder="FILTER SKILLS (JAVA, REDIS)..."
            class="w-full pl-8 pr-3 py-2 text-xs font-mono uppercase rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#0F0F0F] text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      </div>

      <!-- Skills Categories Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        @for (cat of filteredCategories(); track cat.name) {
          <div class="p-6 rounded-2xl bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 shadow-sm space-y-6">
            
            <div class="flex items-center gap-3 border-b border-neutral-100 dark:border-white/10 pb-4">
              <div class="w-10 h-10 rounded-xl bg-black dark:bg-white/10 text-white flex items-center justify-center font-black">
                <mat-icon class="!w-5 !h-5 !text-xl">code</mat-icon>
              </div>
              <div>
                <h3 class="text-lg font-black uppercase text-neutral-900 dark:text-white tracking-tight">{{ cat.name }}</h3>
                <span class="text-[10px] font-mono text-neutral-400">{{ cat.skills.length }} SKILLS LISTED</span>
              </div>
            </div>

            <div class="space-y-4">
              @for (sk of cat.skills; track sk.name) {
                <div class="space-y-1.5">
                  <div class="flex items-center justify-between text-xs font-bold uppercase">
                    <span class="text-neutral-800 dark:text-white/90 flex items-center gap-1.5">
                      <mat-icon class="!w-4 !h-4 !text-base text-emerald-500">{{ sk.icon || 'check_circle' }}</mat-icon>
                      {{ sk.name }}
                    </span>
                    <div class="flex items-center gap-2">
                      <span class="text-neutral-400 text-[10px] font-mono font-normal">{{ sk.experience }}</span>
                      <span class="text-emerald-600 dark:text-emerald-400 font-mono">{{ sk.level }}%</span>
                    </div>
                  </div>

                  <!-- Progress Bar -->
                  <div class="w-full h-1.5 rounded-full bg-neutral-100 dark:bg-white/10 overflow-hidden">
                    <div
                      class="h-full rounded-full bg-emerald-500 transition-all duration-500"
                      [style.width.%]="sk.level"
                    ></div>
                  </div>
                </div>
              }
            </div>

          </div>
        }
      </div>

    </div>
  `
})
export class SkillsComponent implements OnInit {
  private studyService = inject(StudyNotesService);

  public searchQuery = signal<string>('');
  public skillCategories = computed(() => this.studyService.portfolioData()?.skillCategories || []);

  public filteredCategories = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const cats = this.skillCategories();
    if (!q) return cats;

    return cats.map(cat => ({
      ...cat,
      skills: cat.skills.filter(s => s.name.toLowerCase().includes(q))
    })).filter(cat => cat.skills.length > 0);
  });

  ngOnInit(): void {
    this.studyService.getPortfolio().subscribe();
  }
}
