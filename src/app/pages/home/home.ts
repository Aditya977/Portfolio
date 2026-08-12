import { ChangeDetectionStrategy, Component, inject, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { StudyNotesService } from '../../services/study-notes.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-16 pb-16">
      
      <!-- HERO SECTION -->
      <section class="relative pt-8 lg:pt-16 overflow-hidden">
        
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <!-- Left Text Content -->
            <div class="lg:col-span-8 space-y-6 text-left">
              
              <div class="flex gap-2 flex-wrap items-center">
                <span class="px-2.5 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-mono font-bold border border-blue-500/20 rounded uppercase">
                  {{ profile()?.title || 'Staff Software Architect' }}
                </span>
                <span class="px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold border border-emerald-500/20 rounded uppercase flex items-center gap-1.5">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  System Design & Portfolio
                </span>
              </div>

              <h1 class="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter leading-[0.95] text-neutral-900 dark:text-white uppercase">
                {{ profile()?.name || 'ADITYA MAHAJAN' }} <br/>
                <span class="text-neutral-400 dark:text-white/30 font-black">SYSTEMS & AI.</span>
              </h1>

              <p class="text-neutral-600 dark:text-white/60 max-w-2xl text-base leading-relaxed italic border-l-2 border-neutral-300 dark:border-white/10 pl-4">
                {{ profile()?.bio || 'Architecting high-throughput microservices, cloud infrastructure, and autonomous agentic AI platforms. Publishing structured study notes on System Design, Data Structures, and Database Internals.' }}
              </p>

              <!-- Action Buttons -->
              <div class="flex flex-wrap items-center gap-4 pt-2">
                <a
                  routerLink="/study"
                  class="px-6 py-3.5 rounded-xl bg-black dark:bg-white text-white dark:text-black font-extrabold text-xs uppercase tracking-wider shadow-lg hover:opacity-90 hover:scale-[1.02] transition-all flex items-center gap-2"
                >
                  <mat-icon class="!w-4 !h-4 !text-base">auto_stories</mat-icon>
                  Browse Knowledge Base
                </a>

                <a
                  [href]="profile()?.resumeUrl || '/resume.pdf'"
                  target="_blank"
                  class="px-5 py-3.5 rounded-xl border border-neutral-300 dark:border-white/10 bg-white/5 text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-white/10 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <mat-icon class="!w-4 !h-4 !text-base">file_download</mat-icon>
                  Download Resume
                </a>
              </div>

              <!-- Social Links -->
              <div class="flex items-center gap-4 pt-4 border-t border-neutral-200 dark:border-white/10 text-xs font-mono font-bold uppercase text-neutral-500 dark:text-white/40">
                <span>// CONNECT:</span>
                @if (profile()?.social?.github) {
                  <a [href]="profile()?.social?.github" target="_blank" class="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">
                    GitHub
                  </a>
                  <span>•</span>
                }
                @if (profile()?.social?.linkedin) {
                  <a [href]="profile()?.social?.linkedin" target="_blank" class="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">
                    LinkedIn
                  </a>
                  <span>•</span>
                }
                @if (profile()?.social?.twitter) {
                  <a [href]="profile()?.social?.twitter" target="_blank" class="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">
                    Twitter/X
                  </a>
                  <span>•</span>
                }
                <a [href]="'mailto:' + (profile()?.social?.email || 'adityamahajan750@gmail.com')" class="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">
                  Email
                </a>
              </div>

            </div>

            <!-- Right Avatar Card -->
            <div class="lg:col-span-4 relative">
              <div class="relative mx-auto max-w-sm p-3 rounded-2xl bg-white dark:bg-[#0F0F0F] shadow-2xl border border-neutral-200 dark:border-white/10">
                <img
                  [src]="profile()?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800'"
                  [alt]="profile()?.name || 'Profile Photo'"
                  class="w-full h-80 object-cover rounded-xl grayscale hover:grayscale-0 transition-all duration-300"
                  referrerpolicy="no-referrer"
                />

                <!-- Floating Card -->
                <div class="mt-3 p-3 rounded-xl bg-neutral-100 dark:bg-white/5 border border-neutral-200 dark:border-white/5 flex items-center justify-between">
                  <div>
                    <p class="text-xs font-black uppercase tracking-tight text-neutral-900 dark:text-white">{{ profile()?.name || 'Aditya Mahajan' }}</p>
                    <p class="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase">{{ profile()?.location || 'San Francisco, CA' }}</p>
                  </div>
                  <div class="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded text-[10px] font-mono font-bold">
                    3+ YRS
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- METRICS & KEY STATS BAR (Configurable from Admin) -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-6 rounded-2xl bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 shadow-sm">
          @for (m of metrics(); track $index) {
            <div class="space-y-1 text-center md:text-left border-r border-neutral-200/60 dark:border-white/10 last:border-0 pr-4">
              <span class="text-3xl font-black text-neutral-900 dark:text-white font-mono">{{ m.value }}</span>
              <p class="text-[10px] uppercase font-bold tracking-wider text-neutral-500 dark:text-white/40">{{ m.label }}</p>
            </div>
          }
        </div>
      </section>

      <!-- RECENT ARTICLES SECTION -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div class="flex items-center justify-between border-b border-neutral-200 dark:border-white/10 pb-4">
          <div>
            <h3 class="text-[10px] uppercase tracking-widest text-neutral-500 dark:text-white/40 font-bold mb-1">ARTICLES & NOTES</h3>
            <h2 class="text-3xl font-black text-neutral-900 dark:text-white tracking-tighter uppercase">
              RECENT
            </h2>
          </div>
          <a routerLink="/study" class="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 hover:underline">
            View All Articles →
          </a>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (art of recentArticles(); track art.id) {
            <a
              [routerLink]="['/study', 'system-design', 'article', art.slug]"
              class="group p-5 rounded-2xl bg-white dark:bg-[#0F0F0F] border border-neutral-200 dark:border-white/10 hover:border-emerald-500/50 transition-all shadow-sm flex flex-col justify-between"
            >
              <div class="space-y-3">
                <div class="flex items-center justify-between text-xs font-mono">
                  <span class="font-bold text-emerald-600 dark:text-emerald-400">
                    #0{{ art.sequenceNumber }}
                  </span>
                  <span class="px-2 py-0.5 rounded bg-neutral-100 dark:bg-white/5 text-neutral-600 dark:text-white/60 text-[10px] uppercase font-bold">
                    {{ art.difficulty }}
                  </span>
                </div>

                <h3 class="text-lg font-black text-neutral-900 dark:text-white uppercase group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
                  {{ art.title }}
                </h3>

                <p class="text-xs text-neutral-500 dark:text-white/60 line-clamp-2 leading-relaxed italic">
                  {{ art.description }}
                </p>
              </div>

              <div class="mt-4 pt-3 border-t border-neutral-100 dark:border-white/5 flex items-center justify-between text-xs font-mono text-neutral-400">
                <span>{{ art.readingTimeMinutes }} MIN READ</span>
                <span class="text-emerald-600 dark:text-emerald-400 font-bold uppercase group-hover:translate-x-1 transition-transform">Read →</span>
              </div>
            </a>
          }
        </div>
      </section>

    </div>
  `
})
export class HomeComponent implements OnInit {
  public studyService = inject(StudyNotesService);

  public profile = computed(() => this.studyService.portfolioData()?.profile || null);

  public metrics = computed(() => {
    const data = this.studyService.portfolioData();
    if (data?.metrics && data.metrics.length > 0) {
      return data.metrics;
    }
    return [
      { value: '10+', label: 'System Notes' },
      { value: '250K', label: 'Peak QPS Architected' },
      { value: '15+', label: 'Open Source Repos' },
      { value: '99.99%', label: 'SLA Target Uptime' }
    ];
  });

  public recentArticles = computed(() => {
    return this.studyService.articles().filter(a => a.isPublished).slice(0, 6);
  });

  ngOnInit(): void {
    this.studyService.getPortfolio().subscribe();
    this.studyService.getArticles().subscribe();
  }
}
