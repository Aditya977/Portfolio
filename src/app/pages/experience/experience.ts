import { ChangeDetectionStrategy, Component, inject, computed, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { StudyNotesService } from '../../services/study-notes.service';

@Component({
  selector: 'app-experience',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      
      <!-- Header -->
      <div class="space-y-2 border-b border-neutral-200 dark:border-white/10 pb-8">
        <span class="text-[10px] font-mono font-bold tracking-widest uppercase text-emerald-600 dark:text-emerald-400">CAREER HISTORY // TIMELINE</span>
        <h1 class="text-4xl sm:text-5xl font-black text-neutral-900 dark:text-white tracking-tighter uppercase">
          PROFESSIONAL EXPERIENCE
        </h1>
        <p class="text-xs sm:text-sm text-neutral-600 dark:text-white/60 max-w-2xl leading-relaxed italic">
          Track record in architectural leadership, high-concurrency microservice design, and cloud transformation projects.
        </p>
      </div>

      <!-- Vertical Timeline Container -->
      <div class="relative border-l-2 border-neutral-200 dark:border-white/20 ml-4 sm:ml-8 space-y-12">
        
        @for (exp of experiences(); track exp.id) {
          <div class="relative pl-6 sm:pl-10 group">
            
            <!-- Timeline Marker Dot -->
            <div class="absolute -left-[9px] top-2 w-4 h-4 rounded bg-emerald-500 border-2 border-white dark:border-black group-hover:scale-125 transition-transform"></div>

            <div class="p-6 rounded-2xl bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 shadow-sm hover:shadow-md transition-all space-y-4">
              
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 dark:border-white/10 pb-4">
                <div>
                  <h3 class="text-lg font-black uppercase text-neutral-900 dark:text-white tracking-tight">{{ exp.role }}</h3>
                  <p class="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">{{ exp.company }} • <span class="text-neutral-400 font-normal font-mono text-[10px]">{{ exp.location }}</span></p>
                </div>
                <span class="px-3 py-1 rounded bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white text-xs font-mono font-bold uppercase self-start sm:self-auto">
                  {{ exp.duration }}
                </span>
              </div>

              <!-- Responsibilities Bullet Points -->
              <ul class="space-y-2 text-xs sm:text-sm text-neutral-700 dark:text-white/80">
                @for (resp of exp.responsibilities; track resp) {
                  <li class="flex items-start gap-2.5">
                    <span class="text-emerald-500 font-black mt-0.5">•</span>
                    <span class="leading-relaxed">{{ resp }}</span>
                  </li>
                }
              </ul>

              <!-- Technologies Used Badges -->
              <div class="pt-2 flex flex-wrap gap-1.5">
                @for (tech of exp.technologies; track tech) {
                  <span class="px-2.5 py-1 rounded bg-neutral-100 dark:bg-white/10 text-neutral-800 dark:text-white text-[10px] font-mono font-bold uppercase">
                    {{ tech }}
                  </span>
                }
              </div>

            </div>

          </div>
        }

      </div>

    </div>
  `
})
export class ExperienceComponent implements OnInit {
  private studyService = inject(StudyNotesService);
  public experiences = computed(() => this.studyService.portfolioData()?.experiences || []);

  ngOnInit(): void {
    this.studyService.getPortfolio().subscribe();
  }
}
